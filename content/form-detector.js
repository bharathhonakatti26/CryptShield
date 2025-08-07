/**
 * CryptShield - Form Detector
 * Detects and classifies login and sign-up forms on web pages
 */

class FormDetector {
  constructor() {
    this.signupPatterns = [
      'sign.?up', 'register', 'create.?account', 'join', 'signup',
      'new.?user', 'new.?account', 'get.?started', 'create.?profile'
    ];
    
    this.loginPatterns = [
      'sign.?in', 'log.?in', 'login', 'enter', 'access', 'authenticate',
      'connect', 'unlock', 'verify'
    ];
    
    this.passwordSelectors = [
      'input[type="password"]',
      'input[name*="password"]',
      'input[id*="password"]',
      'input[placeholder*="password"]',
      'input[autocomplete="current-password"]',
      'input[autocomplete="new-password"]'
    ];
    
    this.emailSelectors = [
      'input[type="email"]',
      'input[name*="email"]',
      'input[id*="email"]',
      'input[placeholder*="email"]',
      'input[autocomplete="email"]',
      'input[autocomplete="username"]'
    ];
    
    this.submitSelectors = [
      'button[type="submit"]',
      'input[type="submit"]',
      'button:not([type])',
      '[role="button"]'
    ];
  }

  /**
   * Find all forms on the current page
   * @returns {NodeList} - All form elements
   */
  findAllForms() {
    return document.querySelectorAll('form');
  }

  /**
   * Check if text matches any pattern in the given array
   * @param {string} text - Text to check
   * @param {Array} patterns - Array of regex patterns
   * @returns {boolean} - True if text matches any pattern
   */
  matchesPatterns(text, patterns) {
    if (!text) return false;
    const normalizedText = text.toLowerCase().trim();
    return patterns.some(pattern => {
      const regex = new RegExp(pattern, 'i');
      return regex.test(normalizedText);
    });
  }

  /**
   * Analyze form context to determine if it's a login or signup form
   * @param {HTMLFormElement} form - Form element to analyze
   * @returns {Object} - Analysis result
   */
  analyzeForm(form) {
    const analysis = {
      isLoginForm: false,
      isSignupForm: false,
      confidence: 0,
      passwordFields: [],
      emailFields: [],
      submitButtons: [],
      formType: 'unknown'
    };

    // Find password fields within the form
    analysis.passwordFields = Array.from(form.querySelectorAll(this.passwordSelectors.join(', ')));
    
    // Find email/username fields within the form
    analysis.emailFields = Array.from(form.querySelectorAll(this.emailSelectors.join(', ')));
    
    // Find submit buttons within the form
    analysis.submitButtons = Array.from(form.querySelectorAll(this.submitSelectors.join(', ')));
    
    // If no password field, it's not a login/signup form
    if (analysis.passwordFields.length === 0) {
      return analysis;
    }

    // Collect text content for analysis
    const textSources = [
      form.textContent,
      form.getAttribute('id'),
      form.getAttribute('class'),
      form.getAttribute('name'),
      form.getAttribute('action'),
      ...analysis.submitButtons.map(btn => btn.textContent),
      ...analysis.submitButtons.map(btn => btn.getAttribute('value')),
      ...analysis.passwordFields.map(field => field.getAttribute('placeholder')),
      ...analysis.emailFields.map(field => field.getAttribute('placeholder'))
    ].filter(Boolean).join(' ');

    // Check for signup indicators
    const hasSignupText = this.matchesPatterns(textSources, this.signupPatterns);
    const hasMultiplePasswordFields = analysis.passwordFields.length > 1;
    const hasConfirmPassword = analysis.passwordFields.some(field => {
      const fieldText = [
        field.getAttribute('name'),
        field.getAttribute('id'),
        field.getAttribute('placeholder')
      ].filter(Boolean).join(' ');
      return /confirm|repeat|again|verify/i.test(fieldText);
    });

    // Check for login indicators
    const hasLoginText = this.matchesPatterns(textSources, this.loginPatterns);

    // Determine form type based on analysis
    if (hasSignupText || hasMultiplePasswordFields || hasConfirmPassword) {
      analysis.isSignupForm = true;
      analysis.formType = 'signup';
      analysis.confidence = 0.8;
      
      if (hasMultiplePasswordFields && hasConfirmPassword) {
        analysis.confidence = 0.95;
      }
    } else if (hasLoginText && analysis.passwordFields.length === 1) {
      analysis.isLoginForm = true;
      analysis.formType = 'login';
      analysis.confidence = 0.8;
    } else if (analysis.passwordFields.length === 1) {
      // Default to login if single password field and no clear indicators
      analysis.isLoginForm = true;
      analysis.formType = 'login';
      analysis.confidence = 0.6;
    }

    return analysis;
  }

  /**
   * Find and classify all authentication forms on the page
   * @returns {Array} - Array of form analysis objects
   */
  detectAuthenticationForms() {
    const forms = this.findAllForms();
    const detectedForms = [];

    forms.forEach((form, index) => {
      const analysis = this.analyzeForm(form);
      
      if (analysis.isLoginForm || analysis.isSignupForm) {
        detectedForms.push({
          ...analysis,
          formElement: form,
          formIndex: index,
          timestamp: Date.now()
        });
      }
    });

    return detectedForms;
  }

  /**
   * Monitor for dynamically added forms
   * @param {Function} callback - Callback function to execute when new forms are detected
   */
  startFormMonitoring(callback) {
    const observer = new MutationObserver((mutations) => {
      let formsAdded = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check if the added node is a form or contains forms
              if (node.tagName === 'FORM' || node.querySelectorAll('form').length > 0) {
                formsAdded = true;
              }
            }
          });
        }
      });
      
      if (formsAdded) {
        // Debounce to avoid excessive callback calls
        setTimeout(() => {
          const newForms = this.detectAuthenticationForms();
          if (newForms.length > 0) {
            callback(newForms);
          }
        }, 500);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return observer;
  }

  /**
   * Get the primary password field from a form
   * @param {Object} formAnalysis - Form analysis object
   * @returns {HTMLInputElement|null} - Primary password field
   */
  getPrimaryPasswordField(formAnalysis) {
    if (!formAnalysis.passwordFields || formAnalysis.passwordFields.length === 0) {
      return null;
    }

    // For signup forms, prefer the first password field (usually the main password)
    if (formAnalysis.isSignupForm) {
      return formAnalysis.passwordFields[0];
    }

    // For login forms, return the only password field
    return formAnalysis.passwordFields[0];
  }

  /**
   * Get the confirm password field from a signup form
   * @param {Object} formAnalysis - Form analysis object
   * @returns {HTMLInputElement|null} - Confirm password field
   */
  getConfirmPasswordField(formAnalysis) {
    if (!formAnalysis.isSignupForm || formAnalysis.passwordFields.length < 2) {
      return null;
    }

    // Look for confirm password field
    const confirmField = formAnalysis.passwordFields.find(field => {
      const fieldText = [
        field.getAttribute('name'),
        field.getAttribute('id'),
        field.getAttribute('placeholder')
      ].filter(Boolean).join(' ');
      return /confirm|repeat|again|verify/i.test(fieldText);
    });

    // If no explicit confirm field found, assume the second password field
    return confirmField || formAnalysis.passwordFields[1];
  }
}

// Make FormDetector available globally
if (typeof window !== 'undefined') {
  window.FormDetector = FormDetector;
}
