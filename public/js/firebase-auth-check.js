/**
 * Authentication Check Module with Firebase
 * Protects pages that require user to be logged in
 * 
 * DSA CONCEPTS:
 * 1. Observer Pattern - Firebase auth state listener
 * 2. Async State Check - onAuthStateChanged callback
 * 3. Guard Clause Pattern - Early return if not authenticated
 * 4. Promise-Based Flow - Firebase returns promises
 * 
 * Time Complexity: O(1) for auth check
 * Space Complexity: O(1)
 */

/**
 * Check authentication state and protect page
 * Uses Firebase onAuthStateChanged for real-time auth monitoring
 * 
 * DSA CONCEPT: Observer Pattern with Firebase
 * Firebase notifies when authentication state changes
 * More reliable than checking localStorage
 * 
 * Time Complexity: O(1) to set up listener
 * Space Complexity: O(1)
 */
(function() {
    /**
     * DSA CONCEPT: Immediately Invoked Function Expression (IIFE)
     * Creates private scope and executes immediately
     * Runs before page content loads (in <head>)
     * 
     * Time Complexity: O(1) to invoke
     */
    
    console.log('🔒 Checking Firebase authentication...');
    
    /**
     * Get Firebase Auth instance
     * Time Complexity: O(1)
     */
    const auth = getAuth();
    
    /**
     * DSA CONCEPT: Async Auth State Observer
     * Firebase onAuthStateChanged listens for auth changes
     * Triggers callback when:
     * - User logs in
     * - User logs out
     * - Page refreshes
     * - Token refreshes
     * 
     * This is more reliable than checking localStorage
     * because Firebase maintains server-side session state
     * 
     * Time Complexity: O(1) to register listener
     * Callback Time: O(1) when triggered
     */
    auth.onAuthStateChanged((user) => {
        /**
         * DSA CONCEPT: Guard Clause (Early Return)
         * If no user, redirect to login
         * Time Complexity: O(1)
         */
        if (!user) {
            console.log('❌ Not authenticated. Redirecting to login...');
            
            /**
             * Store intended destination for redirect after login
             * Allows returning to original page after auth
             * Time Complexity: O(1)
             */
            sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
            window.location.href = 'login.html';
            return; // Early exit
        }
        
        /**
         * User is authenticated - allow page access
         * Log user information
         * Time Complexity: O(1)
         */
        console.log('✅ User authenticated:', user.email);
        console.log('🆔 User ID:', user.uid);
        console.log('📧 Email verified:', user.emailVerified);
        console.log('👤 Display name:', user.displayName);
        
        /**
         * DSA CONCEPT: DOMContentLoaded Event
         * Wait for DOM to be ready before manipulating elements
         * Time Complexity: O(1) to register
         */
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                updateNavbarWithUser(user);
            });
        } else {
            // DOM already loaded
            updateNavbarWithUser(user);
        }
    });
    
    /**
     * Update navbar with user information
     * 
     * DSA CONCEPT: DOM Manipulation
     * Update UI elements with user data
     * Time Complexity: O(1)
     * 
     * @param {Object} user - Firebase user object
     */
    function updateNavbarWithUser(user) {
        /**
         * DSA CONCEPT: Hash Map Lookup (getElementById)
         * Browser maintains hash map of elements by ID
         * Time Complexity: O(1)
         */
        const userEmailElement = document.getElementById('userEmail');
        const sidebarEmailElement = document.getElementById('sidebarUserEmail');
        
        if (userEmailElement) {
            /**
             * Display user's email or display name
             * Time Complexity: O(1)
             */
            const displayText = user.displayName || user.email;
            userEmailElement.textContent = displayText;
            userEmailElement.style.display = 'inline-block';
            
            /**
             * Add verification badge if email is verified
             */
            if (user.emailVerified) {
                userEmailElement.title = 'Email verified ✓';
            }
        }

        // Update sidebar user email
        if (sidebarEmailElement) {
            const displayText = user.displayName || user.email;
            sidebarEmailElement.textContent = displayText;
            
            if (user.emailVerified) {
                sidebarEmailElement.title = 'Email verified ✓';
            }
        }
    }
})();

/**
 * Handle user logout with Firebase
 * Clears Firebase authentication and redirects to login
 * 
 * DSA CONCEPTS:
 * 1. Firebase signOut - Async logout operation
 * 2. State Cleanup - Clear localStorage
 * 3. Promise Chain - Handle async operations
 * 
 * Time Complexity: O(1) local, network for Firebase
 * Space Complexity: O(1)
 */
function handleLogout() {
    /**
     * DSA CONCEPT: Confirmation Dialog
     * Prevent accidental logouts
     * Time Complexity: O(1) to display, waits for user
     */
    const confirmed = confirm('Are you sure you want to logout?');
    
    if (!confirmed) {
        return; // User cancelled
    }
    
    console.log('🚪 Logging out user from Firebase...');
    
    /**
     * DSA CONCEPT: Firebase Sign Out
     * Async operation that:
     * - Invalidates current session token
     * - Clears Firebase auth state
     * - Triggers onAuthStateChanged listeners
     * - Removes server-side session
     * 
     * Time Complexity: O(1) local operations
     * Network: Depends on latency
     */
    const auth = getAuth();
    
    auth.signOut()
        .then(() => {
            console.log('✅ Firebase logout successful');
            
            /**
             * DSA CONCEPT: Local Storage Cleanup
             * Clear any cached user data
             * Firebase already cleared auth state
             * Time Complexity: O(1) per removal
             */
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userName');
            localStorage.removeItem('isLoggedIn');
            
            sessionStorage.removeItem('redirectAfterLogin');
            
            /**
             * DSA CONCEPT: Navigation Redirect
             * Send user back to login page
             * Time Complexity: O(1)
             */
            window.location.href = 'login.html';
        })
        .catch((error) => {
            /**
             * Error handling for logout failures
             * Rare but possible (network issues)
             */
            console.error('❌ Logout error:', error);
            alert('Logout failed. Please try again.');
        });
}

/**
 * Get current user information
 * Utility function to retrieve logged-in user details from Firebase
 * 
 * DSA CONCEPT: Firebase User Retrieval
 * Time Complexity: O(1) - cached in memory by Firebase
 * Space Complexity: O(1)
 * 
 * @returns {Object|null} Firebase user object or null
 */
function getCurrentUser() {
    const auth = getAuth();
    return auth.currentUser;
}

/**
 * Check if current session is valid
 * Verifies Firebase authentication state
 * 
 * DSA CONCEPT: Boolean Check
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {boolean} True if user is authenticated
 */
function isSessionValid() {
    const user = getCurrentUser();
    return user !== null;
}

/**
 * Refresh authentication state
 * Call this after login to update UI without page reload
 * 
 * DSA CONCEPT: UI State Update
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 */
function refreshAuthState() {
    const user = getCurrentUser();
    
    if (!user) {
        console.log('No user to refresh');
        return;
    }
    
    /**
     * DSA CONCEPT: DOM Element Update
     * Update navbar with user information
     * Time Complexity: O(1)
     */
    const userEmailElement = document.getElementById('userEmail');
    if (userEmailElement) {
        const displayText = user.displayName || user.email;
        userEmailElement.textContent = displayText;
        userEmailElement.style.display = 'inline-block';
    }
    
    console.log('🔄 Auth state refreshed for:', user.email);
}

/**
 * FIREBASE AUTH BENEFITS OVER LOCALSTORAGE:
 * 
 * 1. Server-Side Validation
 *    - Every request is verified on Firebase servers
 *    - Can't be faked with browser DevTools
 *    - JWT tokens are cryptographically signed
 * 
 * 2. Automatic Token Refresh
 *    - Firebase handles token expiration
 *    - Refreshes tokens before they expire
 *    - No manual refresh logic needed
 * 
 * 3. Multi-Device Session Management
 *    - Can track sessions across devices
 *    - Revoke sessions remotely
 *    - Force logout on all devices
 * 
 * 4. Security Features
 *    - bcrypt password hashing (automatic)
 *    - Rate limiting (built-in)
 *    - Email verification
 *    - Password reset
 *    - Account disable/enable
 * 
 * 5. Real-Time State Updates
 *    - onAuthStateChanged triggers instantly
 *    - Syncs across tabs
 *    - Detects token invalidation
 * 
 * 6. Scalability
 *    - Firebase handles millions of users
 *    - No backend code needed
 *    - CDN-distributed for low latency
 */

/**
 * DSA COMPLEXITY ANALYSIS - FIREBASE AUTH:
 * 
 * Operation               | Time      | Space     | Network
 * ------------------------|-----------|-----------|----------
 * Check Auth Status       | O(1)      | O(1)      | None
 * Get Current User        | O(1)      | O(1)      | None (cached)
 * Login                   | O(1)      | O(1)      | ~200-500ms
 * Signup                  | O(1)      | O(1)      | ~300-700ms
 * Logout                  | O(1)      | O(1)      | ~100-300ms
 * Session Validation      | O(1)      | O(1)      | None (cached)
 * Token Refresh           | O(1)      | O(1)      | ~100-200ms (auto)
 * 
 * All local operations are O(1) because:
 * - Firebase caches user state in memory
 * - No database queries needed
 * - Token stored in browser's IndexedDB
 * - Auth state maintained by Firebase SDK
 * 
 * Network operations depend on:
 * - Internet connection speed
 * - Distance to nearest Firebase server
 * - Current server load
 * 
 * Firebase uses Google's global infrastructure:
 * - <50ms to nearest Firebase region
 * - Automatic failover
 * - 99.95% uptime SLA
 */
