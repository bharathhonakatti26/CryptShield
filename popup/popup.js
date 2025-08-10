/**
 * CryptShield - Popup Script
 * Handles popup UI interactions and communication with background/content scripts
 */

class CryptShieldPopup {
  constructor() {
    this.settings = {
      enabled: true,
      autoEncrypt: true,
      showNotifications: true
    };
    
    this.currentTab = null;
    this.formsInfo = null;
    
    this.init();
  }

  /**
   * Initialize popup
   */
  async init() {
    try {
      // Get current tab
      this.currentTab = await this.getCurrentTab();
      
      // Load settings
      await this.loadSettings();
      
      // Update UI
      this.updateUI();
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Setup message listener for encryption info
      this.setupEncryptionListener();
      
      // Get forms info from current tab
      await this.getFormsInfo();
      
      console.log('CryptShield: Popup initialized');
    } catch (error) {
      console.error('CryptShield: Failed to initialize popup:', error);
      this.showModal('Error', 'Failed to initialize CryptShield popup.');
    }
  }

  /**
   * Get current active tab
   * @returns {Promise<Object>} - Current tab object
   */
  async getCurrentTab() {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        resolve(tabs[0]);
      });
    });
  }

  /**
   * Load settings from storage
   */
  async loadSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(['cryptshield_settings'], (result) => {
        if (result.cryptshield_settings) {
          this.settings = { ...this.settings, ...result.cryptshield_settings };
        }
        resolve();
      });
    });
  }

  /**
   * Save settings to storage
   */
  async saveSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ cryptshield_settings: this.settings }, resolve);
    });
  }

  /**
   * Update UI based on current state
   */
  updateUI() {
    // Update status indicator
    const statusIndicator = document.getElementById('statusIndicator');
    const statusDot = statusIndicator.querySelector('.status-dot');
    const statusText = statusIndicator.querySelector('span');
    
    if (this.settings.enabled) {
      statusDot.classList.add('active');
      statusText.textContent = 'Active';
    } else {
      statusDot.classList.remove('active');
      statusText.textContent = 'Disabled';
    }

    // Update protection status
    const protectionStatus = document.getElementById('protectionStatus');
    if (this.settings.enabled) {
      protectionStatus.textContent = 'Active';
      protectionStatus.className = 'value protection-active';
    } else {
      protectionStatus.textContent = 'Disabled';
      protectionStatus.className = 'value protection-inactive';
    }

    // Update toggle button
    const toggleBtn = document.getElementById('toggleExtension');
    const toggleText = document.getElementById('toggleText');
    if (this.settings.enabled) {
      toggleBtn.className = 'btn btn-toggle';
      toggleText.textContent = 'Disable';
    } else {
      toggleBtn.className = 'btn btn-toggle disabled';
      toggleText.textContent = 'Enable';
    }

    // Update checkboxes
    document.getElementById('autoEncrypt').checked = this.settings.autoEncrypt;
    document.getElementById('showNotifications').checked = this.settings.showNotifications;
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Passphrase toggle
    document.getElementById('togglePassphrase').addEventListener('click', () => {
      const input = document.getElementById('passphraseInput');
      const button = document.getElementById('togglePassphrase');
      
      if (input.type === 'password') {
        input.type = 'text';
        button.textContent = '🙈';
      } else {
        input.type = 'password';
        button.textContent = '👁️';
      }
    });

    // Set passphrase
    document.getElementById('setPassphrase').addEventListener('click', () => {
      this.setPassphrase();
    });

    // Generate passphrase
    document.getElementById('generatePassphrase').addEventListener('click', () => {
      this.generatePassphrase();
    });

    // Toggle extension
    document.getElementById('toggleExtension').addEventListener('click', () => {
      this.toggleExtension();
    });

    // Clear data
    document.getElementById('clearData').addEventListener('click', () => {
      this.clearData();
    });

    // Settings checkboxes
    document.getElementById('autoEncrypt').addEventListener('change', (e) => {
      this.settings.autoEncrypt = e.target.checked;
      this.saveSettings();
    });

    document.getElementById('showNotifications').addEventListener('change', (e) => {
      this.settings.showNotifications = e.target.checked;
      this.saveSettings();
    });

    // Help links
    document.getElementById('helpGuide').addEventListener('click', (e) => {
      e.preventDefault();
      this.showUserGuide();
    });

    document.getElementById('supportLink').addEventListener('click', (e) => {
      e.preventDefault();
      this.showSupport();
    });

    document.getElementById('aboutLink').addEventListener('click', (e) => {
      e.preventDefault();
      this.showAbout();
    });

    // Modal close
    document.querySelector('.close').addEventListener('click', () => {
      this.hideModal();
    });

    document.getElementById('modalOk').addEventListener('click', () => {
      this.hideModal();
    });

    // Close modal when clicking outside
    document.getElementById('modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal') {
        this.hideModal();
      }
    });

    // Enter key in passphrase input
    document.getElementById('passphraseInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.setPassphrase();
      }
    });
  }

  /**
   * Get forms information from current tab
   */
  async getFormsInfo() {
    try {
      if (!this.currentTab) return;

      const response = await this.sendMessageToTab({
        action: 'getFormsInfo'
      });

      if (response) {
        this.formsInfo = response;
        this.updateFormsDisplay();
      } else {
        document.getElementById('formsCount').textContent = '0';
      }
    } catch (error) {
      console.error('CryptShield: Failed to get forms info:', error);
      document.getElementById('formsCount').textContent = 'Error';
    }
  }

  /**
   * Update forms display
   */
  updateFormsDisplay() {
    const formsCount = document.getElementById('formsCount');
    
    if (this.formsInfo && this.formsInfo.formsDetected !== undefined) {
      const count = this.formsInfo.formsDetected;
      formsCount.textContent = count.toString();
      
      if (count > 0) {
        formsCount.style.color = '#4CAF50';
        formsCount.style.fontWeight = '600';
      }
    } else {
      formsCount.textContent = '0';
    }
  }

  /**
   * Send message to current tab
   * @param {Object} message - Message to send
   * @returns {Promise} - Response promise
   */
  async sendMessageToTab(message) {
    return new Promise((resolve) => {
      if (!this.currentTab) {
        resolve(null);
        return;
      }

      chrome.tabs.sendMessage(this.currentTab.id, message, (response) => {
        if (chrome.runtime.lastError) {
          console.log('CryptShield: Content script not available');
          resolve(null);
        } else {
          resolve(response);
        }
      });
    });
  }

  /**
   * Set master passphrase
   */
  async setPassphrase() {
    const input = document.getElementById('passphraseInput');
    const passphrase = input.value.trim();
    const statusDiv = document.getElementById('passphraseStatus');

    if (!passphrase) {
      this.showPassphraseStatus('Please enter a passphrase', 'error');
      return;
    }

    if (passphrase.length < 8) {
      this.showPassphraseStatus('Passphrase must be at least 8 characters', 'error');
      return;
    }

    try {
      // Send passphrase to content script
      await this.sendMessageToTab({
        action: 'setPassphrase',
        passphrase: passphrase
      });

      // Store temporarily in background
      chrome.runtime.sendMessage({
        action: 'passphraseProvided',
        passphrase: passphrase
      });

      this.showPassphraseStatus('Passphrase set successfully', 'success');
      
      // Clear input for security
      setTimeout(() => {
        input.value = '';
        input.type = 'password';
        document.getElementById('togglePassphrase').textContent = '👁️';
      }, 2000);

    } catch (error) {
      console.error('CryptShield: Failed to set passphrase:', error);
      this.showPassphraseStatus('Failed to set passphrase', 'error');
    }
  }

  /**
   * Generate secure passphrase
   */
  async generatePassphrase() {
    try {
      const response = await this.sendMessageToBackground({
        action: 'generatePassphrase'
      });

      if (response && response.passphrase) {
        const input = document.getElementById('passphraseInput');
        input.value = response.passphrase;
        input.type = 'text';
        document.getElementById('togglePassphrase').textContent = '🙈';
        
        this.showPassphraseStatus('Secure passphrase generated', 'success');
      } else {
        this.showPassphraseStatus('Failed to generate passphrase', 'error');
      }
    } catch (error) {
      console.error('CryptShield: Failed to generate passphrase:', error);
      this.showPassphraseStatus('Failed to generate passphrase', 'error');
    }
  }

  /**
   * Send message to background script
   * @param {Object} message - Message to send
   * @returns {Promise} - Response promise
   */
  async sendMessageToBackground(message) {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage(message, resolve);
    });
  }

  /**
   * Show passphrase status
   * @param {string} message - Status message
   * @param {string} type - Status type (success/error)
   */
  showPassphraseStatus(message, type) {
    const statusDiv = document.getElementById('passphraseStatus');
    statusDiv.textContent = message;
    statusDiv.className = `passphrase-status ${type}`;
    
    // Hide after 3 seconds
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }

  /**
   * Toggle extension enabled/disabled
   */
  async toggleExtension() {
    try {
      this.settings.enabled = !this.settings.enabled;
      await this.saveSettings();
      
      // Notify content script
      await this.sendMessageToTab({
        action: 'toggleExtension',
        enabled: this.settings.enabled
      });
      
      this.updateUI();
      
      const status = this.settings.enabled ? 'enabled' : 'disabled';
      this.showModal('CryptShield', `Extension ${status} successfully.`);
      
    } catch (error) {
      console.error('CryptShield: Failed to toggle extension:', error);
      this.showModal('Error', 'Failed to toggle extension.');
    }
  }

  /**
   * Clear all extension data
   */
  clearData() {
    this.showModal(
      'Clear Data',
      'Are you sure you want to clear all CryptShield data? This action cannot be undone.',
      true,
      () => {
        chrome.storage.local.clear(() => {
          this.settings = {
            enabled: true,
            autoEncrypt: true,
            showNotifications: true
          };
          this.updateUI();
          this.showModal('Success', 'All data cleared successfully.');
        });
      }
    );
  }

  /**
   * Show user guide
   */
  showUserGuide() {
    const guide = `
      <h4>CryptShield User Guide</h4>
      <div style="text-align: left; line-height: 1.6;">
        <h5>Getting Started:</h5>
        <ol>
          <li>Set a strong master passphrase</li>
          <li>Navigate to any sign-up form</li>
          <li>Enter your password normally</li>
          <li>CryptShield will encrypt it automatically</li>
        </ol>
        
        <h5>For Login:</h5>
        <ol>
          <li>Enter your original password</li>
          <li>CryptShield will decrypt and verify</li>
          <li>You'll be logged in if passwords match</li>
        </ol>
        
        <h5>Security Tips:</h5>
        <ul>
          <li>Use a unique, strong master passphrase</li>
          <li>Don't share your master passphrase</li>
          <li>Regularly update your master passphrase</li>
        </ul>
      </div>
    `;
    
    document.getElementById('modalTitle').innerHTML = 'User Guide';
    document.getElementById('modalMessage').innerHTML = guide;
    document.getElementById('modal').style.display = 'block';
  }

  /**
   * Show support information
   */
  showSupport() {
    this.showModal(
      'Support',
      'For support and bug reports, please visit our GitHub repository or contact us at support@cryptshield.com'
    );
  }

  /**
   * Show about information
   */
  showAbout() {
    const about = `
      CryptShield v1.0.0
      
      A secure client-side password encryption extension that protects your passwords using AES-256 encryption.
      
      Features:
      • Client-side AES-256-GCM encryption
      • PBKDF2 key derivation (100,000 iterations)
      • Automatic form detection
      • No server-side storage of passwords
      
      © 2025 CryptShield. All rights reserved.
    `;
    
    this.showModal('About CryptShield', about);
  }

  /**
   * Show modal dialog
   * @param {string} title - Modal title
   * @param {string} message - Modal message
   * @param {boolean} isConfirm - Whether this is a confirmation dialog
   * @param {Function} onConfirm - Callback for confirmation
   */
  showModal(title, message, isConfirm = false, onConfirm = null) {
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');
    const modalOk = document.getElementById('modalOk');

    modalTitle.textContent = title;
    modalMessage.innerHTML = message.replace(/\n/g, '<br>');
    
    if (isConfirm && onConfirm) {
      modalOk.textContent = 'Confirm';
      modalOk.onclick = () => {
        this.hideModal();
        onConfirm();
      };
    } else {
      modalOk.textContent = 'OK';
      modalOk.onclick = () => this.hideModal();
    }
    
    modal.style.display = 'block';
  }

  /**
   * Hide modal dialog
   */
  hideModal() {
    document.getElementById('modal').style.display = 'none';
  }

  /**
   * Setup listener for encryption information from content script
   */
  setupEncryptionListener() {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'encryptionPerformed') {
        this.handleEncryptionInfo(message.data);
        sendResponse({ received: true });
      }
    });
  }

  /**
   * Handle encryption information and log to console
   * @param {Object} encryptionInfo - Encryption information
   */
  handleEncryptionInfo(encryptionInfo) {
    if (encryptionInfo.type === 'signup') {
      // Log detailed encryption information to popup console
      console.group('🔐 CryptShield Signup Encryption Verification');
      console.log('📝 Form Type:', encryptionInfo.type);
      console.log('🌐 URL:', encryptionInfo.url);
      console.log('⏰ Timestamp:', encryptionInfo.timestamp);
      console.log('🔑 Original Password:', encryptionInfo.originalPassword);
      console.log('📦 Encrypted Data Structure:', encryptionInfo.encryptedData);
      console.log('🔐 Encrypted Password (Base64):', encryptionInfo.encryptedData.encryptedData);
      console.log('🧂 Salt (Base64):', encryptionInfo.encryptedData.salt);
      console.log('🔢 IV (Base64):', encryptionInfo.encryptedData.iv);
      console.log('🏷️ Algorithm:', encryptionInfo.encryptedData.algorithm);
      console.log('🔢 Iterations:', encryptionInfo.encryptedData.iterations);
      console.log('📋 Full JSON String:', JSON.stringify(encryptionInfo.encryptedData, null, 2));
      console.groupEnd();

      // Show a notification in the popup UI
      this.showPassphraseStatus(`Password encrypted successfully! Check console for details.`, 'success');
    } else if (encryptionInfo.type === 'login') {
      // Log login information
      console.group('🔓 CryptShield Login Processing');
      console.log('📝 Form Type:', encryptionInfo.type);
      console.log('🌐 URL:', encryptionInfo.url);
      console.log('⏰ Timestamp:', encryptionInfo.timestamp);
      console.log('🔑 Entered Password:', encryptionInfo.originalPassword);
      console.log('📝 Note:', encryptionInfo.note || 'Login password captured');
      console.groupEnd();

      // Show a notification in the popup UI
      this.showPassphraseStatus(`Login password captured! Check console for details.`, 'success');
    }

    // Optionally update UI to show recent encryption
    this.updateEncryptionDisplay(encryptionInfo);
  }

  /**
   * Update UI to show recent encryption activity
   * @param {Object} encryptionInfo - Encryption information
   */
  updateEncryptionDisplay(encryptionInfo) {
    // Add a small indicator to show recent encryption activity
    const statusDiv = document.getElementById('protectionStatus');
    if (statusDiv) {
      statusDiv.textContent = 'Active (Encryption Performed)';
      statusDiv.className = 'value protection-active';
      
      // Reset after 5 seconds
      setTimeout(() => {
        statusDiv.textContent = 'Active';
      }, 5000);
    }

    // Update forms count to show encryption activity
    const formsCount = document.getElementById('formsCount');
    if (formsCount) {
      const currentText = formsCount.textContent;
      formsCount.textContent = `${currentText} (✅ Encrypted)`;
      
      // Reset after 5 seconds
      setTimeout(() => {
        formsCount.textContent = currentText;
      }, 5000);
    }
  }
}

// Initialize popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new CryptShieldPopup();
});
