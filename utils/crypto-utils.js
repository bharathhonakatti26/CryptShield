/**
 * CryptShield - Crypto Utilities
 * Handles all encryption and decryption operations using WebCrypto API
 */

class CryptoUtils {
  constructor() {
    this.algorithm = 'AES-GCM';
    this.keyLength = 256;
    this.ivLength = 12; // 96 bits for GCM
  }

  /**
   * Generate a cryptographic key from a passphrase
   * @param {string} passphrase - User's master passphrase
   * @param {Uint8Array} salt - Salt for key derivation
   * @returns {Promise<CryptoKey>} - Derived key
   */
  async deriveKey(passphrase, salt) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(passphrase),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: this.algorithm, length: this.keyLength },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Generate a random salt
   * @returns {Uint8Array} - Random salt
   */
  generateSalt() {
    return crypto.getRandomValues(new Uint8Array(16));
  }

  /**
   * Generate a random IV
   * @returns {Uint8Array} - Random IV
   */
  generateIV() {
    return crypto.getRandomValues(new Uint8Array(this.ivLength));
  }

  /**
   * Encrypt a password using AES-256-GCM
   * @param {string} password - Plain text password
   * @param {string} passphrase - Master passphrase
   * @returns {Promise<Object>} - Encrypted data with salt and IV
   */
  async encryptPassword(password, passphrase) {
    try {
      const encoder = new TextEncoder();
      const salt = this.generateSalt();
      const iv = this.generateIV();
      
      const key = await this.deriveKey(passphrase, salt);
      const encodedPassword = encoder.encode(password);
      
      const encrypted = await crypto.subtle.encrypt(
        {
          name: this.algorithm,
          iv: iv
        },
        key,
        encodedPassword
      );

      return {
        encrypted: Array.from(new Uint8Array(encrypted)),
        salt: Array.from(salt),
        iv: Array.from(iv),
        algorithm: this.algorithm
      };
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt password');
    }
  }

  /**
   * Decrypt a password using AES-256-GCM
   * @param {Object} encryptedData - Encrypted data object
   * @param {string} passphrase - Master passphrase
   * @returns {Promise<string>} - Decrypted password
   */
  async decryptPassword(encryptedData, passphrase) {
    try {
      const { encrypted, salt, iv } = encryptedData;
      
      const saltArray = new Uint8Array(salt);
      const ivArray = new Uint8Array(iv);
      const encryptedArray = new Uint8Array(encrypted);
      
      const key = await this.deriveKey(passphrase, saltArray);
      
      const decrypted = await crypto.subtle.decrypt(
        {
          name: this.algorithm,
          iv: ivArray
        },
        key,
        encryptedArray
      );

      const decoder = new TextDecoder();
      return decoder.decode(decrypted);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt password - invalid passphrase or corrupted data');
    }
  }

  /**
   * Verify if a passphrase is correct by attempting to decrypt a test value
   * @param {string} passphrase - Passphrase to verify
   * @param {Object} testData - Encrypted test data
   * @returns {Promise<boolean>} - True if passphrase is correct
   */
  async verifyPassphrase(passphrase, testData) {
    try {
      await this.decryptPassword(testData, passphrase);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate a secure random passphrase
   * @param {number} length - Length of the passphrase
   * @returns {string} - Random passphrase
   */
  generateSecurePassphrase(length = 16) {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let passphrase = '';
    const randomValues = crypto.getRandomValues(new Uint8Array(length));
    
    for (let i = 0; i < length; i++) {
      passphrase += charset[randomValues[i] % charset.length];
    }
    
    return passphrase;
  }

  /**
   * Hash a value using SHA-256
   * @param {string} value - Value to hash
   * @returns {Promise<string>} - Hex string of the hash
   */
  async hashValue(value) {
    const encoder = new TextEncoder();
    const data = encoder.encode(value);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
}

// Make CryptoUtils available globally
if (typeof window !== 'undefined') {
  window.CryptoUtils = CryptoUtils;
}

// For Node.js environments (if needed for testing)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CryptoUtils;
}
