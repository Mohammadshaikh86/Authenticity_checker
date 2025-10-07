/**
 * Authentication JavaScript Module
 * Handles login, signup, and social authentication
 * 
 * DSA CONCEPTS USED:
 * 1. Hash Maps - Form data storage in objects
 * 2. DOM Manipulation - Element access and updates
 * 3. Event Handling - Observer pattern for form submissions
 * 4. Validation Algorithms - Input checking and password matching
 * 5. LocalStorage - Key-value storage for user sessions
 */

/**
 * Show alert message to user
 * 
 * DSA CONCEPT: DOM Manipulation with Timer (Queue-based)
 * Time Complexity: O(1) for DOM operations
 * Space Complexity: O(1)
 * 
 * @param {string} message - Message to display
 * @param {string} type - 'success' or 'error'
 */
function showAlert(message, type) {
    /**
     * DSA CONCEPT: Hash Map Lookup (getElementById)
     * Browser uses hash map to store DOM elements by ID
     * Time Complexity: O(1)
     */
    const alert = document.getElementById('alert');
    
    /**
     * Update DOM properties
     * Time Complexity: O(1) per operation
     */
    alert.textContent = message;
    alert.className = `alert ${type} show`;
    
    /**
     * DSA CONCEPT: Callback Queue (setTimeout)
     * JavaScript event loop manages timer callbacks
     * Timer adds callback to queue after specified delay
     * Time Complexity: O(1) to schedule
     */
    setTimeout(() => {
        alert.classList.remove('show');
    }, 5000);
}

/**
 * Handle login form submission
 * 
 * DSA CONCEPTS:
 * 1. Event Object - Contains form submission data
 * 2. Object Creation - Store form data in hash map
 * 3. LocalStorage - Browser's key-value store (persistent hash map)
 * 4. Async Operations - Simulated with setTimeout
 * 
 * Time Complexity: O(1) for all operations
 * Space Complexity: O(1) - fixed size form data object
 * 
 * @param {Event} event - Form submission event
 */
/**
 * Handle login form submission with Firebase Authentication
 * 
 * DSA CONCEPTS:
 * 1. Async/Await - Promise-based flow control
 * 2. Firebase signInWithEmailAndPassword - O(1) local, network-dependent remote
 * 3. Error Handling - Try-catch for network failures
 * 4. Persistence - Firebase handles session automatically
 * 
 * Time Complexity: O(1) local operations, network latency for Firebase
 * Space Complexity: O(1)
 * 
 * @param {Event} event - Form submission event
 */
function handleLogin(event) {
    /**
     * DSA CONCEPT: Event Prevention
     * Stops default form submission behavior
     * Time Complexity: O(1)
     */
    event.preventDefault();
    
    /**
     * DSA CONCEPT: Hash Map (Object) for Form Data
     * Creates object to store key-value pairs
     * Time Complexity: O(1) for each property access
     * Space Complexity: O(1) - fixed size object
     */
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    console.log('🔐 Attempting Firebase login for:', email);
    
    /**
     * DSA CONCEPT: Input Validation (Guard Clauses)
     * Validate inputs before making network request
     * Time Complexity: O(1) per check
     */
    if (!email || !password) {
        showAlert('Please enter both email and password!', 'error');
        return;
    }
    
    /**
     * Disable submit button to prevent double submission
     * Time Complexity: O(1)
     */
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';
    
    /**
     * DSA CONCEPT: Async Promise-Based Authentication
     * Firebase returns Promise that resolves with user credentials
     * Network Time Complexity: Variable (depends on network)
     * Local Time Complexity: O(1)
     */
    const auth = getAuth();
    
    /**
     * DSA CONCEPT: Firebase Persistence Setting
     * Controls how authentication state is persisted
     * - LOCAL: Persists across browser sessions (like localStorage)
     * - SESSION: Persists for current session only
     * - NONE: No persistence (cleared on page refresh)
     * 
     * Time Complexity: O(1)
     */
    const persistence = rememberMe ? 
        firebase.auth.Auth.Persistence.LOCAL : 
        firebase.auth.Auth.Persistence.SESSION;
    
    auth.setPersistence(persistence)
        .then(() => {
            /**
             * DSA CONCEPT: Async Authentication with Firebase
             * Sends credentials to Firebase server for verification
             * Returns Promise<UserCredential>
             * 
             * Firebase handles:
             * - Password verification (server-side bcrypt)
             * - JWT token generation
             * - Session management
             * - Token refresh
             * 
             * Time Complexity: O(1) for local operations
             * Network: Depends on latency
             */
            return auth.signInWithEmailAndPassword(email, password);
        })
        .then((userCredential) => {
            /**
             * DSA CONCEPT: User Object Destructuring
             * Extract user from credential response
             * Time Complexity: O(1)
             */
            const user = userCredential.user;
            
            console.log('✅ Firebase login successful:', user.email);
            console.log('👤 User ID:', user.uid);
            console.log('📧 Email verified:', user.emailVerified);
            
            /**
             * Store user email in localStorage for quick access
             * Firebase maintains auth state automatically
             * Time Complexity: O(1)
             */
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userName', user.displayName || 'User');
            localStorage.setItem('isLoggedIn', 'true');
            
            showAlert('Login successful! Redirecting...', 'success');
            
            /**
             * DSA CONCEPT: Delayed Redirect (Callback Queue)
             * Allow user to see success message before redirect
             * Time Complexity: O(1) to schedule
             */
            setTimeout(() => {
                const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'url-analysis.html';
                sessionStorage.removeItem('redirectAfterLogin');
                window.location.href = redirectUrl;
            }, 1500);
        })
        .catch((error) => {
            /**
             * DSA CONCEPT: Error Handling with Error Codes
             * Firebase provides specific error codes for different failures
             * Time Complexity: O(1) for error code lookup
             */
            console.error('❌ Firebase login error:', error.code, error.message);
            
            /**
             * DSA CONCEPT: Switch Statement (Hash-like lookup)
             * Map error codes to user-friendly messages
             * Time Complexity: O(1) for switch lookup
             */
            let errorMessage = 'Login failed. Please try again.';
            
            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format.';
                    break;
                case 'auth/user-disabled':
                    errorMessage = 'This account has been disabled.';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email.';
                    break;
                case 'auth/wrong-password':
                    errorMessage = 'Incorrect password. Please try again.';
                    break;
                case 'auth/invalid-credential':
                    errorMessage = 'Invalid email or password.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many failed attempts. Please try again later.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your connection.';
                    break;
                default:
                    errorMessage = `Login failed: ${error.message}`;
            }
            
            showAlert(errorMessage, 'error');
            
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        });
}

/**
 * Handle signup form submission
 * 
 * DSA CONCEPTS:
 * 1. String Comparison Algorithm - Password matching
 * 2. Object Storage - User data persistence
 * 3. Form Validation - Input checking
 * 
 * Time Complexity: O(n) where n = password length for comparison
 * Space Complexity: O(1) - fixed size user object
 * 
 * @param {Event} event - Form submission event
 */
/**
 * Handle signup form submission with Firebase Authentication
 * 
 * DSA CONCEPTS:
 * 1. Firebase createUserWithEmailAndPassword - Async user creation
 * 2. Profile Update - updateProfile for display name
 * 3. Error Handling - Firebase error codes
 * 4. Email Verification - sendEmailVerification
 * 
 * Time Complexity: O(1) local, network-dependent for Firebase
 * Space Complexity: O(1)
 * 
 * @param {Event} event - Form submission event
 */
function handleSignup(event) {
    event.preventDefault();
    
    /**
     * DSA CONCEPT: Form Data Collection
     * Extract values from input fields
     * Time Complexity: O(1) per field
     */
    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const termsAccepted = document.getElementById('terms').checked;
    
    console.log('📝 Attempting Firebase signup for:', email);
    
    /**
     * DSA CONCEPT: Input Validation (Guard Clauses)
     * Check all requirements before making network request
     * Time Complexity: O(n) for password comparison
     */
    if (!fullName) {
        showAlert('Please enter your full name!', 'error');
        return;
    }
    
    if (!email || !password) {
        showAlert('Please fill in all fields!', 'error');
        return;
    }
    
    /**
     * DSA CONCEPT: String Comparison
     * Compare passwords character by character
     * Time Complexity: O(n) where n = password length
     */
    if (password !== confirmPassword) {
        showAlert('Passwords do not match!', 'error');
        return;
    }
    
    /**
     * Password strength validation
     * Time Complexity: O(1)
     */
    if (password.length < 8) {
        showAlert('Password must be at least 8 characters long!', 'error');
        return;
    }
    
    /**
     * Terms acceptance check
     * Time Complexity: O(1)
     */
    if (!termsAccepted) {
        showAlert('Please accept the Terms of Service and Privacy Policy!', 'error');
        return;
    }
    
    /**
     * Disable submit button during signup
     * Prevents double submission
     * Time Complexity: O(1)
     */
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating Account...';
    
    /**
     * DSA CONCEPT: Firebase User Creation
     * Creates new user account with email and password
     * Firebase automatically:
     * - Hashes password with bcrypt
     * - Generates unique user ID (UID)
     * - Creates user record in Firebase Auth
     * - Issues JWT token
     * 
     * Time Complexity: O(1) local, network latency for remote
     * Space Complexity: O(1)
     */
    const auth = getAuth();
    
    auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            /**
             * DSA CONCEPT: User Credential Object
             * Contains newly created user and metadata
             * Time Complexity: O(1) to extract
             */
            const user = userCredential.user;
            
            console.log('✅ Firebase account created:', user.email);
            console.log('🆔 User UID:', user.uid);
            
            /**
             * DSA CONCEPT: Profile Update
             * Set display name for the user
             * Returns Promise
             * Time Complexity: O(1) local, network for remote
             */
            return user.updateProfile({
                displayName: fullName
            }).then(() => user);
        })
        .then((user) => {
            /**
             * DSA CONCEPT: Email Verification
             * Send verification email to user
             * Optional but recommended for production
             * Time Complexity: O(1)
             */
            console.log('📧 Sending verification email...');
            return user.sendEmailVerification().then(() => user);
        })
        .then((user) => {
            console.log('✅ Verification email sent to:', user.email);
            
            /**
             * DSA CONCEPT: Auto-Login After Signup
             * User is already authenticated after createUserWithEmailAndPassword
             * No need to sign in again - Firebase maintains auth state
             * Time Complexity: O(1)
             * 
             * Why this works:
             * - createUserWithEmailAndPassword automatically signs in the user
             * - Firebase sets the auth token in session/localStorage
             * - onAuthStateChanged listeners are triggered
             * - User can immediately access protected pages
             */
            
            /**
             * Store basic user info in localStorage
             * Firebase maintains full auth state automatically
             * Time Complexity: O(1)
             */
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userName', user.displayName);
            
            showAlert('Account created successfully! Email verification sent. Redirecting...', 'success');
            
            /**
             * Clear form after successful signup
             * Time Complexity: O(1)
             */
            signupForm.reset();
            
            /**
             * DSA CONCEPT: Delayed Redirect
             * Give user time to read success message before redirect
             * User is already authenticated, redirect to main app
             * Time Complexity: O(1) to schedule, executes after 1.5s
             */
            setTimeout(() => {
                window.location.href = 'url-analysis.html';
            }, 1500);
        })
        .catch((error) => {
            /**
             * DSA CONCEPT: Error Code Mapping
             * Firebase provides specific error codes
             * Map to user-friendly messages
             * Time Complexity: O(1) for switch lookup
             */
            console.error('❌ Firebase signup error:', error.code, error.message);
            
            let errorMessage = 'Account creation failed. Please try again.';
            
            switch (error.code) {
                case 'auth/email-already-in-use':
                    errorMessage = 'An account with this email already exists!';
                    break;
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format.';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage = 'Email/password accounts are not enabled.';
                    break;
                case 'auth/weak-password':
                    errorMessage = 'Password is too weak. Please use a stronger password.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your connection.';
                    break;
                default:
                    errorMessage = `Signup failed: ${error.message}`;
            }
            
            showAlert(errorMessage, 'error');
            
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        });
}

/**
 * Handle forgot password with Firebase
 * 
 * DSA CONCEPTS:
 * 1. Firebase sendPasswordResetEmail
 * 2. Email validation with regex
 * 3. Async promise handling
 * 
 * Time Complexity: O(n) for email validation (regex), O(1) + network for Firebase
 * Space Complexity: O(1)
 * 
 * @param {Event} event - Click event
 */
function forgotPassword(event) {
    event.preventDefault();
    
    /**
     * DSA CONCEPT: User Input Collection
     * Browser's prompt creates modal dialog
     * Time Complexity: O(1) to display, waits for user input
     */
    const email = prompt('Please enter your email address:');
    
    /**
     * DSA CONCEPT: Null/Empty Check (Guard Clause)
     * Validate user provided input
     * Time Complexity: O(1)
     */
    if (!email || email.trim() === '') {
        showAlert('Email is required!', 'error');
        return;
    }
    
    /**
     * DSA CONCEPT: Pattern Matching (Regex Algorithm)
     * Validate email format using regular expression
     * Time Complexity: O(n) where n = email length
     * Space Complexity: O(1)
     * 
     * Regex Pattern Breakdown:
     * ^[\w-\.]+  : Start with alphanumeric, underscore, hyphen, or dot
     * @          : Must contain @ symbol
     * ([\w-]+\.)+: Domain with dots
     * [\w-]{2,4}$: TLD (2-4 characters)
     */
    const emailRegex = /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/;
    if (!emailRegex.test(email)) {
        showAlert('Please enter a valid email address!', 'error');
        return;
    }
    
    console.log('🔐 Password reset requested for:', email);
    
    /**
     * DSA CONCEPT: Firebase Password Reset
     * Sends password reset email via Firebase
     * 
     * What Firebase does:
     * 1. Generates unique reset token (32 bytes, cryptographically secure)
     * 2. Stores token with expiration (1 hour)
     * 3. Creates reset link with token
     * 4. Sends email with link
     * 5. User clicks link → Redirects to Firebase-hosted reset page
     * 6. User enters new password
     * 7. Firebase verifies token and updates password
     * 
     * Time Complexity: O(1) local operations
     * Network: 200-500ms depending on connection
     * Space Complexity: O(1)
     */
    const auth = getAuth();
    
    auth.sendPasswordResetEmail(email)
        .then(() => {
            /**
             * Success - email sent
             * Time Complexity: O(1)
             */
            console.log('✅ Password reset email sent to:', email);
            showAlert(`Password reset link has been sent to ${email}! Check your inbox.`, 'success');
        })
        .catch((error) => {
            /**
             * DSA CONCEPT: Error Code Mapping
             * Map Firebase error codes to user-friendly messages
             * Time Complexity: O(1) for switch lookup
             */
            console.error('❌ Password reset error:', error.code, error.message);
            
            let errorMessage = 'Failed to send reset email. Please try again.';
            
            switch (error.code) {
                case 'auth/invalid-email':
                    errorMessage = 'Invalid email address format.';
                    break;
                case 'auth/user-not-found':
                    errorMessage = 'No account found with this email address.';
                    break;
                case 'auth/too-many-requests':
                    errorMessage = 'Too many reset requests. Please try again later.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your connection.';
                    break;
                default:
                    errorMessage = `Reset failed: ${error.message}`;
            }
            
            showAlert(errorMessage, 'error');
        });
}

/**
 * Handle social login (Google, GitHub, etc.) with Firebase
 * 
 * DSA CONCEPTS:
 * 1. OAuth 2.0 Flow with Firebase
 * 2. Provider Pattern - Different auth providers
 * 3. Async Promise Handling
 * 4. Error Code Mapping
 * 
 * Time Complexity: O(1) + network latency for OAuth flow
 * Space Complexity: O(1)
 * 
 * @param {string} provider - Social login provider ('google', 'github')
 */
function socialLogin(provider) {
    /**
     * DSA CONCEPT: String Manipulation
     * Convert first character to uppercase for display
     * Time Complexity: O(n) where n = string length
     */
    const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);
    
    console.log(`🔐 ${providerName} login initiated`);
    
    const auth = getAuth();
    
    /**
     * DSA CONCEPT: Provider Factory Pattern
     * Create appropriate OAuth provider based on input
     * Time Complexity: O(1)
     */
    let authProvider;
    
    if (provider === 'google') {
        /**
         * Google OAuth Provider
         * Uses Google's OAuth 2.0 for authentication
         * Scopes: profile, email (default)
         */
        authProvider = new firebase.auth.GoogleAuthProvider();
        
        /**
         * Optional: Add additional OAuth scopes
         * authProvider.addScope('https://www.googleapis.com/auth/contacts.readonly');
         */
        
        /**
         * Set custom parameters for Google OAuth
         * prompt: 'select_account' - Always show account selection
         */
        authProvider.setCustomParameters({
            prompt: 'select_account'
        });
        
    } else if (provider === 'github') {
        /**
         * GitHub OAuth Provider
         * Note: Requires GitHub OAuth app configuration in Firebase Console
         */
        authProvider = new firebase.auth.GithubAuthProvider();
        authProvider.addScope('repo');
        
    } else {
        showAlert(`${providerName} login not supported yet!`, 'error');
        return;
    }
    
    /**
     * DSA CONCEPT: Firebase signInWithPopup
     * Opens OAuth popup window for authentication
     * 
     * OAuth Flow:
     * 1. User clicks Google/GitHub button
     * 2. Firebase opens popup to provider's auth page
     * 3. User selects account and grants permissions
     * 4. Provider returns OAuth token to Firebase
     * 5. Firebase exchanges token for Firebase auth token
     * 6. Firebase creates/updates user in Authentication database
     * 7. User is signed in with Firebase credentials
     * 
     * Time Complexity: O(1) local operations
     * Network: 2-5 seconds depending on user interaction
     * Space Complexity: O(1)
     * 
     * Alternative: signInWithRedirect (for mobile or popup-blocked scenarios)
     */
    auth.signInWithPopup(authProvider)
        .then((result) => {
            /**
             * DSA CONCEPT: Object Destructuring
             * Extract user and credential from result
             * Time Complexity: O(1)
             */
            const user = result.user;
            const credential = result.credential;
            
            /**
             * Get OAuth access token (can be used to access provider's API)
             * For Google: Access Google APIs
             * For GitHub: Access GitHub APIs
             */
            const accessToken = credential.accessToken;
            
            console.log('✅ Social login successful!');
            console.log('User:', user.displayName, user.email);
            console.log('Provider:', providerName);
            console.log('UID:', user.uid);
            console.log('Photo:', user.photoURL);
            
            /**
             * DSA CONCEPT: Local Storage (Key-Value Store)
             * Store user info for quick access
             * Time Complexity: O(1)
             */
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userName', user.displayName || 'User');
            if (user.photoURL) {
                localStorage.setItem('userPhoto', user.photoURL);
            }
            
            showAlert(`Welcome ${user.displayName || 'User'}! Signed in with ${providerName}.`, 'success');
            
            /**
             * DSA CONCEPT: Delayed Redirect
             * Give user time to see welcome message
             * Time Complexity: O(1)
             */
            setTimeout(() => {
                /**
                 * Check if there's a saved redirect URL
                 * (from firebase-auth-check.js when user tried to access protected page)
                 */
                const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'url-analysis.html';
                sessionStorage.removeItem('redirectAfterLogin');
                window.location.href = redirectUrl;
            }, 1500);
        })
        .catch((error) => {
            /**
             * DSA CONCEPT: Error Handling with Code Mapping
             * Map Firebase error codes to user-friendly messages
             * Time Complexity: O(1) for switch lookup
             */
            console.error('❌ Social login error:', error.code, error.message);
            
            let errorMessage = `${providerName} login failed. Please try again.`;
            
            switch (error.code) {
                case 'auth/popup-closed-by-user':
                    errorMessage = 'Login cancelled. You closed the popup window.';
                    break;
                case 'auth/popup-blocked':
                    errorMessage = 'Popup blocked by browser. Please allow popups and try again.';
                    break;
                case 'auth/account-exists-with-different-credential':
                    errorMessage = 'An account already exists with this email using a different sign-in method.';
                    break;
                case 'auth/network-request-failed':
                    errorMessage = 'Network error. Check your connection.';
                    break;
                case 'auth/unauthorized-domain':
                    errorMessage = 'This domain is not authorized for OAuth. Contact administrator.';
                    break;
                case 'auth/operation-not-allowed':
                    errorMessage = `${providerName} authentication is not enabled. Contact administrator.`;
                    break;
                default:
                    errorMessage = `${providerName} login failed: ${error.message}`;
            }
            
            showAlert(errorMessage, 'error');
        });
}

/**
 * Check if user is already logged in
 * Redirect to main app if authenticated
 * 
 * DSA CONCEPT: Session Check on Page Load
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 */
function checkAuthStatus() {
    /**
     * Check both localStorage and sessionStorage
     * Time Complexity: O(1) for each lookup
     */
    const isLoggedIn = localStorage.getItem('isLoggedIn') || 
                      sessionStorage.getItem('isLoggedIn');
    
    if (isLoggedIn === 'true') {
        /**
         * Only redirect if on login/signup pages
         * Prevent redirect loop
         */
        const currentPage = window.location.pathname;
        if (currentPage.includes('login.html') || currentPage.includes('signup.html')) {
            console.log('User already logged in, redirecting...');
            window.location.href = 'url-analysis.html';
        }
    }
}

/**
 * DSA CONCEPT: Event Listener (Observer Pattern)
 * Executes when DOM is fully loaded
 * Time Complexity: O(1) to register
 */
document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    
    /**
     * Add password strength indicator (optional enhancement)
     */
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', (e) => {
            /**
             * DSA CONCEPT: Real-time Validation
             * Check password strength as user types
             * Time Complexity: O(n) where n = password length
             */
            const password = e.target.value;
            const strength = calculatePasswordStrength(password);
            console.log('Password strength:', strength);
        });
    }
});

/**
 * Calculate password strength
 * 
 * DSA CONCEPT: String Analysis Algorithm
 * Time Complexity: O(n) where n = password length
 * Space Complexity: O(1)
 * 
 * @param {string} password - Password to analyze
 * @returns {string} - Strength level: weak, medium, strong
 */
function calculatePasswordStrength(password) {
    /**
     * Initialize strength score
     */
    let strength = 0;
    
    /**
     * Check length (O(1))
     */
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    
    /**
     * DSA CONCEPT: Pattern Matching with Regex
     * Each regex test is O(n) where n = password length
     */
    if (/[a-z]/.test(password)) strength++;  // Has lowercase
    if (/[A-Z]/.test(password)) strength++;  // Has uppercase
    if (/[0-9]/.test(password)) strength++;  // Has numbers
    if (/[^a-zA-Z0-9]/.test(password)) strength++;  // Has special chars
    
    /**
     * DSA CONCEPT: Range-Based Categorization
     * Map numeric score to descriptive string
     * Time Complexity: O(1)
     */
    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
}

/**
 * SECURITY NOTES FOR PRODUCTION:
 * 
 * 1. NEVER store passwords in plain text
 *    - Use bcrypt, Argon2, or PBKDF2 for hashing
 *    - Add salt to prevent rainbow table attacks
 * 
 * 2. Implement proper backend authentication
 *    - Use JWT tokens or session cookies
 *    - Set secure, httpOnly, sameSite flags
 *    - Implement token refresh mechanism
 * 
 * 3. Add rate limiting
 *    - Prevent brute force attacks
 *    - Use exponential backoff
 * 
 * 4. Email verification
 *    - Send confirmation email with token
 *    - Verify email before allowing login
 * 
 * 5. HTTPS only
 *    - Encrypt all data in transit
 *    - Use HSTS headers
 * 
 * 6. Input sanitization
 *    - Prevent XSS attacks
 *    - Escape HTML in user input
 *    - Use CSP headers
 * 
 * 7. CSRF protection
 *    - Use CSRF tokens
 *    - Verify origin headers
 * 
 * 8. Password reset security
 *    - Use time-limited tokens
 *    - One-time use tokens
 *    - Notify user of password changes
 */
