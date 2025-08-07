# CryptShield - Chrome Extension

🔒 **CryptShield** is a powerful Chrome browser extension that provides client-side password encryption and decryption for secure authentication. It protects your passwords using military-grade AES-256 encryption before they're sent to any server.

## ✨ Features

- **🔐 AES-256-GCM Encryption**: Industry-standard encryption with PBKDF2 key derivation (100,000 iterations)
- **🖥️ Client-Side Processing**: All encryption happens on your device - passwords never leave your computer in plain text
- **🔍 Smart Form Detection**: Automatically detects login and sign-up forms on websites
- **🚫 Zero Data Storage**: No passwords or personal information stored anywhere
- **⚡ Seamless Integration**: Works transparently with existing websites
- **🎛️ User-Friendly Interface**: Intuitive popup for managing encryption settings
- **🔄 Background Processing**: Handles encryption/decryption without interrupting browsing

## 🚀 How It Works

### During Sign-Up:
1. CryptShield detects sign-up forms automatically
2. When you enter a password, it's encrypted using AES-256 with your master passphrase
3. The encrypted password is sent to the server instead of plain text
4. Your original password is never stored or transmitted

### During Login:
1. Enter your original password as usual
2. CryptShield intercepts the server response containing your encrypted password
3. It decrypts the password using your master passphrase
4. Compares the decrypted password with your input
5. Allows login only if passwords match

## 📦 Installation

### From Source:
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the CryptShield folder
5. The extension will be installed and ready to use

### From Chrome Web Store:
*(Coming soon)*

## 🛠️ Setup

1. **Install the Extension**: Follow installation instructions above
2. **Set Master Passphrase**: Click the CryptShield icon and set a strong master passphrase
3. **Start Browsing**: Visit any website with login/sign-up forms - CryptShield works automatically!

## 📁 Project Structure

```
CryptShield/
├── manifest.json              # Extension configuration
├── background/
│   └── background.js          # Service worker for background tasks
├── content/
│   ├── content-script.js      # Main content script
│   └── form-detector.js       # Form detection logic
├── popup/
│   ├── popup.html            # Extension popup interface
│   ├── popup.css             # Popup styling
│   ├── popup.js              # Popup functionality
│   └── welcome.html          # Welcome page
├── utils/
│   └── crypto-utils.js       # Encryption/decryption utilities
├── icons/                    # Extension icons
└── README.md                 # This file
```

## 🔧 Technical Details

### Encryption Specifications:
- **Algorithm**: AES-256-GCM (Galois/Counter Mode)
- **Key Derivation**: PBKDF2 with SHA-256
- **Iterations**: 100,000
- **Salt**: 128-bit random salt per encryption
- **IV**: 96-bit random initialization vector per encryption

### Browser Compatibility:
- Chrome (Manifest V3)
- Edge (Chromium-based)
- Other Chromium-based browsers

### Security Features:
- No password storage on device or server
- Master passphrase timeout (5 minutes)
- Secure random number generation
- Memory clearing after use

## 🔒 Security Considerations

### ✅ What CryptShield Protects Against:
- Server-side password breaches
- Network interception (man-in-the-middle attacks)
- Malicious server operators
- Password database leaks

### ⚠️ Important Security Notes:
- **Master Passphrase**: Choose a strong, unique passphrase. CryptShield cannot recover your passwords if you forget it
- **HTTPS Only**: Use only on HTTPS websites for maximum security
- **Regular Updates**: Keep the extension updated for latest security patches
- **Backup Strategy**: Consider a backup authentication method for critical accounts

## 🎮 Usage Examples

### Setting Up:
```
1. Click CryptShield icon in toolbar
2. Enter a strong master passphrase (e.g., "MySecure2024Pass!")
3. Click "Set Passphrase"
```

### Sign-Up Flow:
```
1. Visit any website's sign-up page
2. Fill out the form normally
3. Enter your desired password
4. Submit - CryptShield encrypts automatically
5. ✅ Encrypted password sent to server
```

### Login Flow:
```
1. Visit the website's login page
2. Enter your original password
3. Submit the form
4. CryptShield decrypts and verifies
5. ✅ Logged in successfully
```

## 🛡️ Privacy Policy

CryptShield is designed with privacy-first principles:

- **No Data Collection**: We don't collect, store, or transmit any personal data
- **No Analytics**: No usage tracking or analytics
- **Local Processing**: All encryption happens locally on your device
- **No Network Requests**: Extension doesn't make external network requests
- **Open Source**: Code is open for security auditing

## 🐛 Troubleshooting

### Common Issues:

**Extension not working on a website:**
- Ensure the website uses HTTPS
- Check if forms are dynamically loaded (may take a moment to detect)
- Verify CryptShield is enabled in the popup

**"Passphrase required" error:**
- Set your master passphrase using the extension popup
- Passphrase expires after 5 minutes for security

**Form not detected:**
- Some websites use non-standard form implementations
- Try refreshing the page
- Check browser console for any errors

### Debug Mode:
1. Open browser Developer Tools (F12)
2. Check Console tab for CryptShield messages
3. Report issues with console output

## 📝 Development

### Setup Development Environment:
```bash
# Clone the repository
git clone https://github.com/your-username/cryptshield.git
cd cryptshield

# Load in Chrome
# 1. Open chrome://extensions/
# 2. Enable Developer mode
# 3. Click "Load unpacked"
# 4. Select the project folder
```

### Testing:
- Test on various websites with different form implementations
- Verify encryption/decryption with different passphrases
- Check memory usage and performance
- Test error handling scenarios

### Contributing:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Support

- **Issues**: Report bugs or request features on GitHub Issues
- **Documentation**: Check the wiki for detailed guides
- **Security**: Report security issues privately via email

## 🔄 Changelog

### v1.0.0 (2025-01-07)
- Initial release
- AES-256-GCM encryption implementation
- Automatic form detection
- Chrome Manifest V3 compatibility
- User-friendly popup interface
- Background script for web request handling

## 🏆 Acknowledgments

- Built using the Web Crypto API
- Icons designed with security in mind
- Inspired by security-first principles
- Community feedback and testing

---

**⚠️ Disclaimer**: While CryptShield provides strong encryption, no security solution is 100% foolproof. Use in combination with other security best practices like two-factor authentication and regular password updates.

**🔐 Remember**: Your master passphrase is the key to your security. Choose wisely and keep it safe!
