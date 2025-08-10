/**
 * CryptShield - Content Script
 * Main content script that handles form detection and password encryption/decryption
 */

class CryptShieldContentScript {
  constructor() {
    this.cryptoUtils = new CryptoUtils();
    this.formDetector = new FormDetector();
    this.detectedForms = [];
    this.isEnabled = true;
    this.masterPassphrase = null;
    this.formObserver = null;
    
    this.init();
  }

  /**
   * Initialize the content script
   */
  async init() {
    try {
      // Check if extension is enabled
      const settings = await this.getStorageData('cryptshield_settings');
      this.isEnabled = settings?.enabled !== false;
      
      if (!this.isEnabled) {
        return;
      }

      // Detect existing forms
      this.detectForms();
      
      // Start monitoring for new forms
      this.startFormMonitoring();
      
      // Listen for messages from popup/background
      this.setupMessageListener();
      
      console.log('CryptShield: Content script initialized');
    } catch (error) {
      console.error('CryptShield: Failed to initialize content script:', error);
    }
  }

  /**
   * Get data from Chrome storage
   * @param {string} key - Storage key
   * @returns {Promise<any>} - Stored data
   */
  async getStorageData(key) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        resolve(result[key]);
      });
    });
  }

  /**
   * Set data in Chrome storage
   * @param {string} key - Storage key
   * @param {any} data - Data to store
   */
  async setStorageData(key, data) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: data }, resolve);
    });
  }

  /**
   * Detect authentication forms on the current page
   */
  detectForms() {
    this.detectedForms = this.formDetector.detectAuthenticationForms();
    
    if (this.detectedForms.length > 0) {
      console.log(`CryptShield: Detected ${this.detectedForms.length} authentication form(s)`);
      this.attachFormHandlers();
    }
  }

  /**
   * Start monitoring for dynamically added forms
   */
  startFormMonitoring() {
    this.formObserver = this.formDetector.startFormMonitoring((newForms) => {
      console.log(`CryptShield: Detected ${newForms.length} new authentication form(s)`);
      this.detectedForms.push(...newForms);
      this.attachFormHandlers();
    });
  }

  /**
   * Attach event handlers to detected forms
   */
  attachFormHandlers() {
    this.detectedForms.forEach((formData) => {
      if (formData.handlerAttached) return;
      
      const form = formData.formElement;
      
      if (formData.isSignupForm) {
        this.attachSignupHandler(formData);
      } else if (formData.isLoginForm) {
        this.attachLoginHandler(formData);
      }
      
      formData.handlerAttached = true;
    });
  }

  /**
   * Attach handler for signup forms
   * @param {Object} formData - Form analysis data
   */
  attachSignupHandler(formData) {
    const form = formData.formElement;
    const passwordField = this.formDetector.getPrimaryPasswordField(formData);
    
    if (!passwordField) return;

    // Add visual indicator
    this.addCryptShieldIndicator(passwordField, 'signup');
    
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      await this.handleSignupSubmission(formData, event);
    });
  }

  /**
   * Attach handler for login forms
   * @param {Object} formData - Form analysis data
   */
  attachLoginHandler(formData) {
    const form = formData.formElement;
    const passwordField = this.formDetector.getPrimaryPasswordField(formData);
    
    if (!passwordField) return;

    // Add visual indicator
    this.addCryptShieldIndicator(passwordField, 'login');
    
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      await this.handleLoginSubmission(formData, event);
    });
  }

  /**
   * Handle signup form submission
   * @param {Object} formData - Form analysis data
   * @param {Event} event - Submit event
   */
  async handleSignupSubmission(formData, event) {
    try {
      const passwordField = this.formDetector.getPrimaryPasswordField(formData);
      const password = passwordField.value;
      
      if (!password) {
        this.showNotification('Please enter a password', 'warning');
        return;
      }

      // Get master passphrase
      const passphrase = await this.getMasterPassphrase();
      if (!passphrase) {
        this.showNotification('Master passphrase required for encryption', 'error');
        return;
      }

      // Encrypt the password
      const encryptedData = await this.cryptoUtils.encryptPassword(password, passphrase);
      
      // Console logging for verification
      console.log('=== CryptShield Signup Encryption ===');
      console.log('Original Password:', password);
      console.log('Master Passphrase:', passphrase);
      console.log('Encrypted Data:', encryptedData);
      console.log('Encrypted Password (JSON):', JSON.stringify(encryptedData));
      console.log('Form URL:', window.location.href);
      console.log('Timestamp:', new Date().toISOString());
      console.log('=======================================');
      
      // Replace password field value with encrypted data
      passwordField.value = JSON.stringify(encryptedData);
      
      // Handle confirm password field if it exists
      const confirmField = this.formDetector.getConfirmPasswordField(formData);
      if (confirmField) {
        confirmField.value = JSON.stringify(encryptedData);
      }
      
      // Send encryption info to popup for verification
      this.sendEncryptionInfoToPopup({
        type: 'signup',
        originalPassword: password,
        encryptedData: encryptedData,
        url: window.location.href,
        timestamp: new Date().toISOString()
      });
      
      this.showNotification('Password encrypted successfully', 'success');
      
      // Submit the form with encrypted password
      setTimeout(() => {
        formData.formElement.submit();
      }, 500);
      
    } catch (error) {
      console.error('CryptShield: Signup encryption failed:', error);
      this.showNotification('Failed to encrypt password', 'error');
    }
  }

  /**
   * Handle login form submission
   * @param {Object} formData - Form analysis data
   * @param {Event} event - Submit event
   */
  async handleLoginSubmission(formData, event) {
    try {
      const passwordField = this.formDetector.getPrimaryPasswordField(formData);
      const enteredPassword = passwordField.value;
      
      if (!enteredPassword) {
        this.showNotification('Please enter a password', 'warning');
        return;
      }

      // Console logging for login verification
      console.log('=== CryptShield Login Processing ===');
      console.log('Entered Password:', enteredPassword);
      console.log('Form URL:', window.location.href);
      console.log('Timestamp:', new Date().toISOString());
      console.log('=====================================');

      // For login, we need to intercept the server response to get the encrypted password
      // For now, we'll proceed with normal form submission and handle decryption via background script
      this.showNotification('Processing login...', 'info');
      
      // Store the entered password temporarily for comparison
      await this.setStorageData('temp_login_password', {
        password: enteredPassword,
        timestamp: Date.now(),
        url: window.location.href
      });
      
      // Send login info to popup for verification
      this.sendEncryptionInfoToPopup({
        type: 'login',
        originalPassword: enteredPassword,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        note: 'Login password captured - awaiting server response for decryption'
      });
      
      // Submit the form normally
      formData.formElement.submit();
      
    } catch (error) {
      console.error('CryptShield: Login processing failed:', error);
      this.showNotification('Failed to process login', 'error');
    }
  }

  /**
   * Get master passphrase from storage or prompt user
   * @returns {Promise<string|null>} - Master passphrase
   */
  async getMasterPassphrase() {
    // Try to get from memory first
    if (this.masterPassphrase) {
      return this.masterPassphrase;
    }

    // Try to get from temporary storage
    const tempData = await this.getStorageData('temp_passphrase');
    if (tempData && (Date.now() - tempData.timestamp) < 300000) { // 5 minutes
      this.masterPassphrase = tempData.passphrase;
      return this.masterPassphrase;
    }

    // Request passphrase from popup
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({
        action: 'requestPassphrase',
        source: 'content_script'
      }, (response) => {
        if (response && response.passphrase) {
          this.masterPassphrase = response.passphrase;
          resolve(response.passphrase);
        } else {
          resolve(null);
        }
      });
    });
  }

  /**
   * Add visual indicator to password fields
   * @param {HTMLInputElement} field - Password field
   * @param {string} type - Type of form (login/signup)
   */
  addCryptShieldIndicator(field, type) {
    // Remove existing indicator
    const existingIndicator = field.parentNode.querySelector('.cryptshield-indicator');
    if (existingIndicator) {
      existingIndicator.remove();
    }

    const indicator = document.createElement('div');
    indicator.className = 'cryptshield-indicator';
    indicator.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4CAF50" stroke-width="2">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
        <circle cx="12" cy="16" r="1"></circle>
        <path d="m7 11V7a5 5 0 0 1 10 0v4"></path>
      </svg>
      <span>CryptShield ${type === 'signup' ? 'Encryption' : 'Decryption'} Active</span>
    `;
    
    indicator.style.cssText = `
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 12px;
      color: #4CAF50;
      margin-top: 2px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;

    // Insert after the password field
    field.parentNode.insertBefore(indicator, field.nextSibling);
  }

  /**
   * Show notification to user
   * @param {string} message - Notification message
   * @param {string} type - Notification type (success, error, warning, info)
   */
  showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.cryptshield-notification');
    existingNotifications.forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = 'cryptshield-notification';
    notification.textContent = message;
    
    const colors = {
      success: '#4CAF50',
      error: '#f44336',
      warning: '#ff9800',
      info: '#2196F3'
    };
    
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${colors[type]};
      color: white;
      padding: 12px 16px;
      border-radius: 4px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      max-width: 300px;
      word-wrap: break-word;
    `;

    document.body.appendChild(notification);

    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 3000);
  }

  /**
   * Setup message listener for communication with popup/background
   */
  setupMessageListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      switch (message.action) {
        case 'getFormsInfo':
          sendResponse({
            formsDetected: this.detectedForms.length,
            forms: this.detectedForms.map(f => ({
              type: f.formType,
              confidence: f.confidence,
              url: window.location.href
            }))
          });
          break;
          
        case 'setPassphrase':
          this.masterPassphrase = message.passphrase;
          // Store temporarily
          this.setStorageData('temp_passphrase', {
            passphrase: message.passphrase,
            timestamp: Date.now()
          });
          sendResponse({ success: true });
          break;
          
        case 'toggleExtension':
          this.isEnabled = message.enabled;
          if (!this.isEnabled && this.formObserver) {
            this.formObserver.disconnect();
          } else if (this.isEnabled && !this.formObserver) {
            this.startFormMonitoring();
          }
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ error: 'Unknown action' });
      }
    });
  }

  /**
   * Send encryption information to popup for verification
   * @param {Object} encryptionInfo - Information about the encryption
   */
  sendEncryptionInfoToPopup(encryptionInfo) {
    try {
      // Send message to background script which can forward to popup
      chrome.runtime.sendMessage({
        action: 'encryptionPerformed',
        data: encryptionInfo
      }, (response) => {
        if (chrome.runtime.lastError) {
          console.log('CryptShield: Could not send to popup (popup might be closed)');
        } else {
          console.log('CryptShield: Encryption info sent to popup successfully');
        }
      });
    } catch (error) {
      console.error('CryptShield: Failed to send encryption info to popup:', error);
    }
  }
}

// Initialize the content script when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new CryptShieldContentScript();
  });
} else {
  new CryptShieldContentScript();
}
