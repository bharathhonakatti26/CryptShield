# CryptShield Installation Guide

## 📦 Quick Installation Steps

### 1. Download and Extract
- Download the CryptShield extension files
- Extract to a folder on your computer (e.g., `C:\Users\bhara\PROJECT\Crypto\CryptShield`)

### 2. Create Icons (Required)
Since we can't generate actual image files, you need to create 4 icon files:

**In the `icons/` folder, create:**
- `icon16.png` (16x16 pixels)
- `icon32.png` (32x32 pixels) 
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

**Icon suggestions:**
- Use a shield or lock symbol
- Green color scheme (#4CAF50)
- Simple design that's visible at small sizes

**Quick icon creation options:**
1. Use an online icon generator
2. Download from free icon sites (Material Icons, Feather Icons)
3. Use any image editor (Paint, Photoshop, GIMP)
4. AI image generators with prompt: "simple green shield icon, minimalist, security theme"

### 3. Install in Chrome

1. **Open Chrome Extensions page:**
   - Type `chrome://extensions/` in address bar, OR
   - Click Chrome menu → More Tools → Extensions

2. **Enable Developer Mode:**
   - Toggle "Developer mode" switch in top-right corner

3. **Load the Extension:**
   - Click "Load unpacked" button
   - Navigate to your CryptShield folder
   - Select the folder and click "Select Folder"

4. **Verify Installation:**
   - You should see CryptShield in your extensions list
   - Green shield icon should appear in Chrome toolbar

### 4. Initial Setup

1. **Click the CryptShield icon** in your Chrome toolbar
2. **Set a Master Passphrase:**
   - Choose a strong passphrase (minimum 8 characters)
   - This encrypts all your passwords
   - **Important:** Remember this passphrase - it cannot be recovered!
3. **Click "Set Passphrase"**

### 5. Test the Extension

1. **Open the test page:**
   - Navigate to the `test-page.html` file in your browser
   - Or create your own test forms

2. **Test Sign-up:**
   - Fill out a sign-up form
   - Enter a password
   - Look for green shield icon next to password field
   - Submit form (password should be encrypted)

3. **Check Extension Status:**
   - Click CryptShield icon
   - Should show "Forms Detected: 1 (or more)"
   - Status should show "Active"

## 🔧 Troubleshooting

### Extension Won't Load
- **Check file structure:** Ensure `manifest.json` is in root folder
- **Check icons:** Make sure all 4 icon files exist
- **Check permissions:** Ensure you have write access to the folder
- **Try refresh:** Reload the extension in chrome://extensions/

### No Forms Detected
- **Check HTTPS:** CryptShield works best on HTTPS sites
- **Wait a moment:** Dynamic forms may take time to load
- **Check console:** Open F12 Developer Tools and look for CryptShield messages
- **Refresh page:** Sometimes helps with detection

### Passphrase Issues
- **Clear and retry:** Click "Clear Data" in popup and set new passphrase
- **Check length:** Passphrase must be at least 8 characters
- **Special characters:** Use letters, numbers, and symbols for strength

### Extension Not Working
- **Reload extension:** In chrome://extensions/, click refresh icon
- **Check enabled:** Ensure extension toggle is ON
- **Restart browser:** Sometimes required after installation
- **Check compatibility:** Ensure using Chrome or Chromium-based browser

## 🛡️ Security Setup Tips

### Strong Master Passphrase
✅ **Good examples:**
- `MySecure2024Shield!`
- `CryptoGuard#789$`
- `SafePassword@2024`

❌ **Avoid:**
- `password123`
- `12345678`
- Personal information (birthday, name)

### Best Practices
- **Unique passphrase:** Don't reuse from other accounts
- **Write it down:** Store securely offline if needed
- **Regular updates:** Change periodically for maximum security
- **Backup plan:** Have alternative authentication for important accounts

## 📁 File Structure Check

Ensure your installation has this structure:
```
CryptShield/
├── manifest.json
├── background/
│   └── background.js
├── content/
│   ├── content-script.js
│   └── form-detector.js
├── popup/
│   ├── popup.html
│   ├── popup.css
│   ├── popup.js
│   └── welcome.html
├── utils/
│   └── crypto-utils.js
├── icons/
│   ├── icon16.png    ← CREATE THESE
│   ├── icon32.png    ← CREATE THESE
│   ├── icon48.png    ← CREATE THESE
│   └── icon128.png   ← CREATE THESE
└── test-page.html
```

## 🎯 What to Expect

### After Installation:
- Green shield icon in Chrome toolbar
- Welcome page opens automatically
- Extension popup shows settings

### When Using:
- Password fields show green shield indicators
- Notifications about encryption status
- Seamless form submission with encrypted passwords
- Original passwords work for login

### In Extension Popup:
- Current page form count
- Protection status (Active/Disabled)
- Passphrase management
- Settings and controls

## 🚀 You're Ready!

Once installed and configured, CryptShield will:
- Automatically detect authentication forms
- Encrypt passwords during sign-up
- Decrypt and verify during login
- Protect your credentials across the web

**Happy browsing with enhanced security! 🔒**
