/**
 * CryptShield - Background Script
 * Handles extension lifecycle, web requests, and inter-script communication
 */

class CryptShieldBackground {
  constructor() {
    this.init();
  }

  /**
   * Initialize background script
   */
  init() {
    // Handle extension installation
    chrome.runtime.onInstalled.addListener(this.handleInstall.bind(this));
    
    // Handle messages from content scripts and popup
    chrome.runtime.onMessage.addListener(this.handleMessage.bind(this));
    
    // Handle web requests for login response interception
    chrome.webRequest.onBeforeRequest.addListener(
      this.handleWebRequest.bind(this),
      { urls: ['<all_urls>'] },
      ['requestBody']
    );
    
    // Handle web response for encrypted password interception
    chrome.webRequest.onResponseStarted.addListener(
      this.handleWebResponse.bind(this),
      { urls: ['<all_urls>'] }
    );
    
    console.log('CryptShield: Background script initialized');
  }

  /**
   * Handle extension installation
   * @param {Object} details - Installation details
   */
  async handleInstall(details) {
    if (details.reason === 'install') {
      // Set default settings
      await this.setStorageData('cryptshield_settings', {
        enabled: true,
        autoEncrypt: true,
        showNotifications: true,
        version: chrome.runtime.getManifest().version
      });
      
      // Open welcome page
      chrome.tabs.create({
        url: chrome.runtime.getURL('popup/welcome.html')
      });
      
      console.log('CryptShield: Extension installed successfully');
    }
  }

  /**
   * Handle messages from content scripts and popup
   * @param {Object} message - Message object
   * @param {Object} sender - Message sender
   * @param {Function} sendResponse - Response callback
   */
  handleMessage(message, sender, sendResponse) {
    switch (message.action) {
      case 'requestPassphrase':
        this.requestPassphraseFromUser(sendResponse);
        return true; // Keep message channel open for async response
        
      case 'verifyLogin':
        this.verifyLoginCredentials(message.data, sendResponse);
        return true;
        
      case 'getSettings':
        this.getStorageData('cryptshield_settings').then(sendResponse);
        return true;
        
      case 'updateSettings':
        this.setStorageData('cryptshield_settings', message.settings).then(() => {
          sendResponse({ success: true });
        });
        return true;
        
      case 'generatePassphrase':
        const passphrase = this.generateSecurePassphrase();
        sendResponse({ passphrase });
        break;
        
      case 'encryptionPerformed':
        // Forward encryption info to popup if it's open
        this.forwardToPopup(message);
        sendResponse({ success: true });
        break;
        
      default:
        sendResponse({ error: 'Unknown action' });
    }
  }

  /**
   * Handle web requests to detect form submissions
   * @param {Object} details - Request details
   */
  handleWebRequest(details) {
    // Only process POST requests that might contain form data
    if (details.method !== 'POST' || !details.requestBody) {
      return;
    }

    try {
      // Check if request contains encrypted password data
      const formData = details.requestBody.formData;
      if (formData) {
        Object.keys(formData).forEach(key => {
          const value = formData[key][0];
          try {
            const parsed = JSON.parse(value);
            if (parsed.encrypted && parsed.salt && parsed.iv) {
              console.log('CryptShield: Detected encrypted password submission');
              // Store submission info for potential verification
              this.setStorageData('last_submission', {
                url: details.url,
                timestamp: Date.now(),
                tabId: details.tabId
              });
            }
          } catch (e) {
            // Not encrypted data, ignore
          }
        });
      }
    } catch (error) {
      console.error('CryptShield: Error processing web request:', error);
    }
  }

  /**
   * Handle web responses to detect login responses
   * @param {Object} details - Response details
   */
  handleWebResponse(details) {
    // Check if this is a login response
    if (details.statusCode >= 200 && details.statusCode < 300) {
      // Store successful response info
      this.setStorageData('last_response', {
        url: details.url,
        timestamp: Date.now(),
        tabId: details.tabId,
        statusCode: details.statusCode
      });
    }
  }

  /**
   * Request passphrase from user via popup
   * @param {Function} sendResponse - Response callback
   */
  async requestPassphraseFromUser(sendResponse) {
    try {
      // Try to get stored passphrase first
      const tempData = await this.getStorageData('temp_passphrase');
      if (tempData && (Date.now() - tempData.timestamp) < 300000) { // 5 minutes
        sendResponse({ passphrase: tempData.passphrase });
        return;
      }

      // Open popup to request passphrase
      chrome.action.openPopup();
      
      // Set up listener for passphrase response
      const listener = (message, sender, respond) => {
        if (message.action === 'passphraseProvided') {
          chrome.runtime.onMessage.removeListener(listener);
          sendResponse({ passphrase: message.passphrase });
        }
      };
      
      chrome.runtime.onMessage.addListener(listener);
      
      // Timeout after 30 seconds
      setTimeout(() => {
        chrome.runtime.onMessage.removeListener(listener);
        sendResponse({ error: 'Passphrase request timeout' });
      }, 30000);
      
    } catch (error) {
      console.error('CryptShield: Error requesting passphrase:', error);
      sendResponse({ error: 'Failed to request passphrase' });
    }
  }

  /**
   * Verify login credentials by decrypting server response
   * @param {Object} data - Login verification data
   * @param {Function} sendResponse - Response callback
   */
  async verifyLoginCredentials(data, sendResponse) {
    try {
      const { encryptedPassword, userPassword, passphrase } = data;
      
      if (!encryptedPassword || !userPassword || !passphrase) {
        sendResponse({ success: false, error: 'Missing required data' });
        return;
      }

      // Initialize crypto utils
      const cryptoUtils = new CryptoUtils();
      
      // Decrypt the password from server
      const decryptedPassword = await cryptoUtils.decryptPassword(
        JSON.parse(encryptedPassword),
        passphrase
      );
      
      // Compare with user input
      const isMatch = decryptedPassword === userPassword;
      
      sendResponse({
        success: isMatch,
        message: isMatch ? 'Login credentials verified' : 'Invalid credentials'
      });
      
    } catch (error) {
      console.error('CryptShield: Login verification failed:', error);
      sendResponse({
        success: false,
        error: 'Failed to verify credentials'
      });
    }
  }

  /**
   * Generate a secure passphrase
   * @returns {string} - Generated passphrase
   */
  generateSecurePassphrase() {
    const words = [
      'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'zeta', 'eta', 'theta',
      'quantum', 'crypto', 'cipher', 'secure', 'shield', 'guard', 'vault', 'lock',
      'swift', 'storm', 'blaze', 'frost', 'spark', 'flash', 'thunder', 'lightning'
    ];
    
    const numbers = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    const specialChars = '!@#$%^&*';
    const randomSpecial = specialChars[Math.floor(Math.random() * specialChars.length)];
    
    const word1 = words[Math.floor(Math.random() * words.length)];
    const word2 = words[Math.floor(Math.random() * words.length)];
    
    return `${word1}${word2}${numbers}${randomSpecial}`;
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
   * Forward message to popup if it's open
   * @param {Object} message - Message to forward
   */
  forwardToPopup(message) {
    // Try to get all extension views (popup, options page, etc.)
    const views = chrome.extension.getViews({ type: 'popup' });
    
    if (views.length > 0) {
      // Popup is open, send message directly to popup window
      views.forEach(view => {
        if (view.chrome && view.chrome.runtime) {
          view.postMessage(message, '*');
        }
      });
      console.log('CryptShield: Forwarded encryption info to popup');
    } else {
      // Popup is not open, log to background console
      console.log('=== CryptShield Background: Encryption Performed ===');
      console.log('Encryption Data:', message.data);
      console.log('Original Password:', message.data.originalPassword);
      console.log('Encrypted Data:', message.data.encryptedData);
      console.log('URL:', message.data.url);
      console.log('Timestamp:', message.data.timestamp);
      console.log('===================================================');
    }
  }
}

// Initialize background script
new CryptShieldBackground();
