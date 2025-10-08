/**
 * Firebase Configuration and Initialization
 * 
 * DSA CONCEPTS:
 * 1. Singleton Pattern - Firebase app instance
 * 2. Configuration Object - Hash map with API keys
 * 3. Module Initialization - One-time setup
 * 
 * Time Complexity: O(1) for initialization
 * Space Complexity: O(1) for config storage
 */

/**
 * Firebase Configuration
 * Contains API keys and project identifiers for Firebase services
 * 
 * DSA CONCEPT: Configuration Object (Hash Map)
 * Key-value pairs for O(1) access to configuration values
 * 
 * Services enabled:
 * - Authentication (auth)
 * - Cloud Firestore (database)
 * - Cloud Storage (file storage)
 */
const firebaseConfig = {
    apiKey: "AIzaSyBHgsLDTIiDkaMYMbNLIqVEaJfVcBNM3gU",
    authDomain: "authenticity-6f647.firebaseapp.com",
    projectId: "authenticity-6f647",
    storageBucket: "authenticity-6f647.firebasestorage.app",
    messagingSenderId: "134359650975",
    appId: "1:134359650975:web:1b1f88de20f88aead388aa"
};

/**
 * DSA CONCEPT: Singleton Pattern
 * Ensures only one Firebase app instance exists
 * Prevents multiple initializations which would cause errors
 * 
 * Time Complexity: O(1) for all operations
 * Space Complexity: O(1) for storing references
 */
let app = null;
let auth = null;
let db = null;  // Firestore database instance

/**
 * Initialize Firebase App
 * 
 * DSA CONCEPT: Lazy Initialization Pattern
 * Only initializes when first needed, then reuses instance
 * 
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {Object} Firebase app instance
 */
function initializeFirebase() {
    if (app) {
        console.log('🔥 Firebase already initialized');
        return app;
    }
    
    try {
        /**
         * Initialize Firebase with configuration
         * Creates singleton app instance
         */
        app = firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();  // Initialize Firestore
        
        console.log('✅ Firebase initialized successfully');
        console.log('📱 Project ID:', firebaseConfig.projectId);
        console.log('🔐 Auth Domain:', firebaseConfig.authDomain);
        console.log('💾 Firestore initialized');
        
        return app;
    } catch (error) {
        console.error('❌ Firebase initialization error:', error);
        throw error;
    }
}

/**
 * Get Firebase Auth instance

/**
 * Get Firebase Auth instance
 * 
 * DSA CONCEPT: Getter Pattern
 * Provides access to auth service
 * 
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {Object} Firebase Auth instance
 */
function getAuth() {
    if (!auth) {
        initializeFirebase();
    }
    return auth;
}

/**
 * Get current Firebase user
 * 
 * DSA CONCEPT: Synchronous User Retrieval
 * Returns currently authenticated user or null
 * 
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {Object|null} Current user object or null
 */
function getCurrentFirebaseUser() {
    const auth = getAuth();
    return auth.currentUser;
}

/**
 * Check if user is authenticated
 * 
 * DSA CONCEPT: Boolean Check
 * Simple existence check on user object
 * 
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {boolean} True if user is logged in
 */
function isUserAuthenticated() {
    const user = getCurrentFirebaseUser();
    return user !== null;
}

/**
 * Get Firestore database instance
 * 
 * DSA CONCEPT: Getter Pattern with Lazy Loading
 * Returns Firestore instance, initializing if needed
 * 
 * Time Complexity: O(1)
 * Space Complexity: O(1)
 * 
 * @returns {Object} Firestore database instance
 */
function getFirestore() {
    if (!db) {
        initializeFirebase();
    }
    return db;
}

/**
 * Save analysis to Firestore
 * 
 * DSA CONCEPTS:
 * 1. Document Database - NoSQL data structure
 * 2. Hash Map - Document stored as key-value pairs
 * 3. Timestamp - Automatic server timestamp
 * 4. User Association - Links data to authenticated user
 * 
 * Collection Structure:
 * analyses/
 *   └─ {documentId}/
 *      ├─ userId (string)
 *      ├─ userEmail (string)
 *      ├─ productUrl (string)
 *      ├─ productName (string)
 *      ├─ trustScore (number)
 *      ├─ totalReviews (number)
 *      ├─ authenticReviews (number)
 *      ├─ suspiciousReviews (number)
 *      ├─ fakeReviews (number)
 *      ├─ reviews (array of objects)
 *      ├─ insights (array)
 *      ├─ recommendations (array)
 *      ├─ timestamp (server timestamp)
 *      └─ createdAt (ISO string)
 * 
 * Time Complexity: O(1) for document write + network latency
 * Space Complexity: O(n) where n is size of analysis data
 * 
 * @param {Object} analysisData - Complete analysis result
 * @returns {Promise<string>} Document ID of saved analysis
 */
async function saveAnalysisToFirestore(analysisData) {
    const db = getFirestore();
    const user = getCurrentFirebaseUser();
    
    if (!user) {
        throw new Error('User must be authenticated to save analysis');
    }
    
    /**
     * DSA CONCEPT: Data Transformation
     * Convert analysis data to Firestore document format
     * Time Complexity: O(n) where n = number of reviews
     * 
     * Data Structure Mapping:
     * analysisData.scrapedData.productInfo -> product details
     * analysisData.geminiAnalysis -> AI analysis results
     */
    
    // Extract data from correct paths
    const geminiAnalysis = analysisData.geminiAnalysis || {};
    const scrapedData = analysisData.scrapedData || {};
    const productInfo = scrapedData.productInfo || {};
    const productSummary = geminiAnalysis.productSummary || {};
    const reviewAnalysis = geminiAnalysis.reviewAnalysis || {};
    
    console.log('📦 Preparing Firestore document from:', {
        hasGeminiAnalysis: !!geminiAnalysis,
        hasScrapedData: !!scrapedData,
        productTitle: productInfo.title,
        reviewCount: scrapedData.stats?.reviewCount
    });
    
    const analysisDoc = {
        // User information
        userId: user.uid,
        userEmail: user.email,
        userName: user.displayName || 'Anonymous',
        
        // Product information - Fixed mapping
        productUrl: productInfo.url || analysisData.url || '',
        productName: productSummary.productName || productInfo.title || 'Unknown Product',
        productImage: productInfo.image || '',
        productRating: productSummary.overallRating || productInfo.rating || 0,
        productPrice: productSummary.priceRange || productInfo.price || '',
        productPlatform: productInfo.platform || 'unknown',
        
        // Analysis results - From Gemini
        trustScore: Math.round(geminiAnalysis.overallAuthenticityScore || 0),
        verdict: geminiAnalysis.verdict || 'UNKNOWN',
        confidenceLevel: geminiAnalysis.confidenceLevel || 'LOW',
        
        // Review counts
        totalReviews: reviewAnalysis.totalReviewsFound || scrapedData.stats?.reviewCount || 0,
        authenticReviews: reviewAnalysis.authenticReviews || 0,
        suspiciousReviews: reviewAnalysis.suspiciousReviews || 0,
        fakeReviews: reviewAnalysis.fakeReviews || 0,
        
        // Detailed reviews with scores - Top reviews from Gemini
        reviews: (geminiAnalysis.topReviews || []).map(review => ({
            text: review.text || review.reviewText || '',
            author: review.author || 'Anonymous',
            rating: review.rating || 0,
            date: review.date || '',
            authenticityScore: review.authenticityScore || 0,
            classification: review.classification || getAuthenticityClassification(review.authenticityScore || 0),
            explanation: review.explanation || review.reason || '',
            isVerified: review.isVerified || false
        })),
        
        // AI Insights and Analysis
        keyInsights: geminiAnalysis.keyInsights || [],
        recommendations: geminiAnalysis.recommendations || [],
        warningFlags: geminiAnalysis.warningFlags || [],
        positiveSignals: geminiAnalysis.positiveSignals || [],
        
        // Statistical data
        reviewDistribution: {
            authentic: reviewAnalysis.authenticReviews || 0,
            suspicious: reviewAnalysis.suspiciousReviews || 0,
            fake: reviewAnalysis.fakeReviews || 0,
            authenticPercentage: Math.round((reviewAnalysis.authenticReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0,
            suspiciousPercentage: Math.round((reviewAnalysis.suspiciousReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0,
            fakePercentage: Math.round((reviewAnalysis.fakeReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0
        },
        
        // Metadata
        timestamp: firebase.firestore.FieldValue.serverTimestamp(),
        createdAt: new Date().toISOString(),
        geminiPowered: !!(analysisData.geminiAnalysis && Object.keys(analysisData.geminiAnalysis).length > 0),
        geminiModel: analysisData.metadata?.model || 'gemini-2.0-flash-exp',
        analysisVersion: '2.0'
    };
    
    console.log('💾 Firestore document prepared:', {
        productName: analysisDoc.productName,
        trustScore: analysisDoc.trustScore,
        totalReviews: analysisDoc.totalReviews,
        geminiPowered: analysisDoc.geminiPowered,
        geminiModel: analysisDoc.geminiModel,
        reviewsCount: analysisDoc.reviews.length
    });
    
    /**
     * DSA CONCEPT: Firestore Collection Write
     * Adds document to 'analyses' collection
     * Auto-generates unique document ID
     * 
     * Time Complexity: O(1) for write operation
     * Network: 200-500ms depending on connection
     * Space Complexity: O(n) where n = document size
     */
    const docRef = await db.collection('analyses').add(analysisDoc);
    
    console.log('✅ Analysis saved to Firestore with ID:', docRef.id);
    
    return docRef.id;
}

/**
 * Helper function to classify authenticity score
 * 
 * DSA CONCEPT: Range-based Classification
 * Time Complexity: O(1)
 * 
 * @param {number} score - Authenticity score (0-100)
 * @returns {string} Classification label
 */
function getAuthenticityClassification(score) {
    if (score >= 70) return 'authentic';
    if (score >= 40) return 'suspicious';
    return 'fake';
}

/**
 * Get user's saved analyses
 * 
 * DSA CONCEPT: Database Query with Filter
 * Queries Firestore with userId filter and sorts by timestamp
 * 
 * Time Complexity: O(log n + k) where k = matching documents
 * Space Complexity: O(k) for storing results
 * 
 * @returns {Promise<Array>} Array of user's analyses
 */
async function getUserAnalyses() {
    const db = getFirestore();
    const user = getCurrentFirebaseUser();
    
    if (!user) {
        throw new Error('User must be authenticated');
    }
    
    console.log('📥 Fetching analyses for user:', user.uid);
    
    try {
        /**
         * DSA CONCEPT: Indexed Query
         * Firestore uses B-tree index for userId
         * Returns results in O(log n) search time
         */
        const snapshot = await db.collection('analyses')
            .where('userId', '==', user.uid)
            .orderBy('createdAt', 'desc')  // Use createdAt instead of timestamp
            .get();
        
        /**
         * DSA CONCEPT: Array Map Transformation
         * Convert Firestore documents to JavaScript objects
         * Time Complexity: O(k) where k = number of documents
         */
        const analyses = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log(`📊 Retrieved ${analyses.length} saved analyses`);
        
        // Log first analysis for debugging
        if (analyses.length > 0) {
            console.log('Sample analysis:', {
                id: analyses[0].id,
                productName: analyses[0].productName,
                trustScore: analyses[0].trustScore,
                createdAt: analyses[0].createdAt
            });
        }
        
        return analyses;
    } catch (error) {
        console.error('❌ Error fetching analyses:', error);
        console.error('Error details:', error.message);
        
        // If orderBy fails, try without ordering
        console.log('Retrying without orderBy...');
        const snapshot = await db.collection('analyses')
            .where('userId', '==', user.uid)
            .get();
        
        const analyses = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        console.log(`📊 Retrieved ${analyses.length} analyses (unordered)`);
        return analyses;
    }
}

/**
 * Delete analysis by ID
 * 
 * DSA CONCEPT: Document Deletion
 * Time Complexity: O(1) + network latency
 * 
 * @param {string} analysisId - Document ID to delete
 * @returns {Promise<void>}
 */
async function deleteAnalysis(analysisId) {
    const db = getFirestore();
    const user = getCurrentFirebaseUser();
    
    if (!user) {
        throw new Error('User must be authenticated');
    }
    
    // Verify ownership before deleting
    const doc = await db.collection('analyses').doc(analysisId).get();
    
    if (!doc.exists) {
        throw new Error('Analysis not found');
    }
    
    if (doc.data().userId !== user.uid) {
        throw new Error('Unauthorized: Cannot delete another user\'s analysis');
    }
    
    await db.collection('analyses').doc(analysisId).delete();
    
    console.log('🗑️ Analysis deleted:', analysisId);
}

/**
 * FIRESTORE COMPLEXITY ANALYSIS:
 * 
 * Operation                    | Time      | Space
 * -----------------------------|-----------|-------
 * Initialize Firebase          | O(1)      | O(1)
 * Get Auth Instance            | O(1)      | O(1)
 * Get Current User             | O(1)      | O(1)
 * Check Authentication         | O(1)      | O(1)
 * 
 * All operations are constant time because:
 * - Firebase maintains singleton instance
 * - User state is cached in memory
 * - No network calls for these checks
 */

// Initialize Firebase when script loads
try {
    initializeFirebase();
} catch (error) {
    console.error('Failed to initialize Firebase:', error);
}
