/**
 * ============================================================================
 * REVIEWAUTH - AI-POWERED REVIEW AUTHENTICITY ANALYZER
 * ============================================================================
 * 
 * DATA STRUCTURES USED:
 * 1. Arrays - Store collections of reviews, insights, recommendations
 * 2. Objects - Store structured data (product info, analysis results)
 * 3. Hash Maps (JavaScript Objects) - Fast O(1) lookup for configurations
 * 4. Queue - Event queue for asynchronous operations
 * 5. Stack - Call stack for function execution
 * 
 * ALGORITHMS USED:
 * 1. Array Iteration (forEach, map, filter) - O(n) time complexity
 * 2. Sorting algorithms for review ordering
 * 3. Search algorithms for filtering reviews
 * 4. String manipulation algorithms
 * 5. Statistical calculations (mean, percentages)
 * 
 * ============================================================================
 */

/**
 * Toggle Sidebar Menu
 * DSA CONCEPT: DOM Manipulation - O(1) time complexity
 */
function toggleMenu() {
    const sidebar = document.getElementById('sidebarMenu');
    const overlay = document.getElementById('sidebarOverlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (sidebar.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

// NullFake-style URL Analysis functionality
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 NullFake analysis script loaded');
    
    /**
     * DSA CONCEPT: Hash Map (Object) for O(1) DOM element lookups
     * Instead of querying DOM multiple times, we cache references
     * Time Complexity: O(1) for access after initial setup
     */
    const urlForm = document.getElementById('urlAnalysisForm');
    const loadingState = document.getElementById('loadingState');
    const analysisResults = document.getElementById('analysisResults');
    const errorState = document.getElementById('errorState');
    
    console.log('📋 Form elements found:', {
        form: !!urlForm,
        loading: !!loadingState,
        results: !!analysisResults,
        error: !!errorState
    });
    
    /**
     * DSA CONCEPT: Event Listeners (Observer Pattern)
     * Registers callbacks in an event queue
     * Time Complexity: O(1) for registration
     */
    urlForm.addEventListener('submit', handleURLAnalysis);
    document.getElementById('reviewFilter').addEventListener('change', filterReviews);
    document.getElementById('downloadReport').addEventListener('click', downloadReport);
    document.getElementById('saveToDatabase').addEventListener('click', saveToDatabase);
    document.getElementById('retryAnalysis').addEventListener('click', retryAnalysis);
    
    loadSupportedPlatforms();
});

/**
 * DSA CONCEPT: Global Variables (Single Source of Truth)
 * Acts as application state container
 * Space Complexity: O(n) where n is number of reviews
 */
let currentAnalysisData = null;  // Stores the complete analysis result object
let allReviews = [];              // Array data structure to store all reviews

/**
 * Load supported platforms from API
 * 
 * DSA CONCEPT: Asynchronous Operation using Promise Queue
 * Fetch API returns a Promise that enters the microtask queue
 * Time Complexity: O(1) for initiating request, O(n) for parsing n platforms
 * Space Complexity: O(n) to store n platform objects
 */
async function loadSupportedPlatforms() {
    try {
        // Network I/O operation - non-blocking asynchronous call
        const response = await fetch('/api/scraper/platforms');
        if (response.ok) {
            // JSON parsing - O(n) where n is size of JSON data
            const data = await response.json();
            console.log('✅ Platforms loaded:', data.supported?.length);
        }
    } catch (error) {
        console.log('Could not load supported platforms');
    }
}

/**
 * Handle URL analysis form submission
 * 
 * DSA CONCEPTS:
 * 1. Event Handling - Callback function triggered by event queue
 * 2. State Machine - Transitions between loading, results, error states
 * 3. String Operations - URL validation and manipulation
 * 4. Asynchronous Flow Control - Promise-based async/await pattern
 * 
 * Time Complexity: O(1) for validation, O(n) for API response processing
 * Space Complexity: O(n) where n is the size of response data
 */
async function handleURLAnalysis(e) {
    // Prevent default form submission (stops page reload)
    e.preventDefault();
    console.log('🎯 Form submitted');
    
    /**
     * DSA CONCEPT: String manipulation
     * trim() removes whitespace - O(n) where n is string length
     */
    const productURL = document.getElementById('productURL').value.trim();
    console.log('🔗 URL to analyze:', productURL);
    
    /**
     * DSA CONCEPT: Validation Algorithm
     * URL parsing and validation - O(n) time complexity
     */
    if (!isValidURL(productURL)) {
        console.error('❌ Invalid URL format');
        showError('Please enter a valid product URL');
        return;  // Early return pattern for efficiency
    }
    
    /**
     * DSA CONCEPT: State Management
     * Clear previous states before showing new state
     * Time Complexity: O(1) - constant number of DOM operations
     */
    // Hide previous results
    hideAllStates();
    showLoadingState();
    
    /**
     * DSA CONCEPT: DOM Manipulation
     * Update UI elements - O(1) operations
     */
    // Update button state
    const analyzeBtn = document.querySelector('.analyze-btn');
    const btnText = analyzeBtn.querySelector('.btn-text');
    const btnLoader = analyzeBtn.querySelector('.btn-loader');
    
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    analyzeBtn.disabled = true;
    
    try {
        /**
         * DSA CONCEPT: Progress Tracking
         * Sequential state updates simulating a pipeline
         * Each step represents a stage in the processing algorithm
         */
        // Start analysis with Gemini
        updateLoadingStatus('🔍 Scraping complete page content...', 1);
        console.log('📡 Making API request to /api/scraper/analyze-url-gemini');
        
        /**
         * DSA CONCEPT: Object Creation for data encapsulation
         * Time Complexity: O(1)
         * Space Complexity: O(1) for small fixed-size object
         */
        const requestData = { url: productURL };
        console.log('📤 Request data:', requestData);
        
        /**
         * DSA CONCEPT: HTTP Request (Network I/O)
         * Asynchronous operation using Promise-based API
         * fetch() adds task to event queue, await suspends execution
         * Time Complexity: O(n) where n is response size
         */
        const response = await fetch('/api/scraper/analyze-url-gemini', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)  // Serialization: O(n)
        });
        
        console.log('📡 Response status:', response.status, response.statusText);
        
        updateLoadingStatus('🤖 Analyzing with Gemini AI...', 2);
        
        /**
         * DSA CONCEPT: Error Handling with Try-Catch
         * Exception handling pattern
         */
        // Check if response is ok before trying to parse JSON
        if (!response.ok) {
            let errorText;
            try {
                errorText = await response.text();
                console.error('🚨 Server error response text:', errorText);
            } catch (textError) {
                errorText = `HTTP ${response.status} ${response.statusText}`;
                console.error('🚨 Could not read error response:', textError);
            }
            throw new Error(`Server error: ${response.status} ${response.statusText}`);
        }
        
        /**
         * DSA CONCEPT: JSON Parsing and Deserialization
         * Converts JSON string to JavaScript object
         * Time Complexity: O(n) where n is the size of JSON data
         * Space Complexity: O(n) to store the parsed object in memory
         */
        // Try to parse JSON with error handling
        let data;
        try {
            data = await response.json();  // Deserialization operation
            console.log('✅ Received data:', data);
        } catch (jsonError) {
            console.error('JSON parsing error:', jsonError);
            throw new Error('Invalid response format from server');
        }
        
        /**
         * DSA CONCEPT: Conditional Logic (Early Return)
         * Check for errors before proceeding
         * Time Complexity: O(1)
         */
        if (data.error) {
            throw new Error(data.error);
        }
        
        console.log('✅ Analysis successful, data received:', {
            product: data.product?.title,
            reviews: data.reviews?.length,
            geminiPowered: data.geminiPowered
        });
        
        /**
         * DSA CONCEPT: Artificial Delay for UX
         * Using Promise with setTimeout (Timer Queue)
         * Creates better user experience by showing progress
         */
        updateLoadingStatus('Performing AI analysis...', 3);
        
        // Simulate processing time for better UX
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        updateLoadingStatus('Generating comprehensive report...', 4);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        /**
         * DSA CONCEPT: Data Storage in Global Variables
         * Store reference to analysis data for later use
         * Space Complexity: O(n) where n is size of data
         * 
         * Note: Using shallow copy via assignment operator
         * Both variables point to same object in memory (pass by reference)
         */
        // Store data and display results
        currentAnalysisData = data;              // Store complete analysis object
        allReviews = data.reviews || [];         // Store reviews array (fallback to empty array)
        
        hideAllStates();
        displayAnalysisResults(data);
        
    } catch (error) {
        /**
         * DSA CONCEPT: Exception Handling
         * Catch block handles any errors thrown in try block
         * Implements error recovery mechanism
         */
        console.error('🚨 Analysis error:', error);
        hideAllStates();
        showErrorState(error.message || 'An unexpected error occurred. Please try again.');
    } finally {
        /**
         * DSA CONCEPT: Finally Block (Cleanup)
         * Always executes regardless of try/catch outcome
         * Ensures UI state is reset
         * Time Complexity: O(1)
         */
        // Reset button state
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        analyzeBtn.disabled = false;
    }
}

/**
 * Validate URL format
 * 
 * DSA CONCEPTS:
 * 1. Try-Catch for exception handling
 * 2. URL parsing algorithm
 * 3. String pattern matching
 * 
 * Time Complexity: O(n) where n is length of URL string
 * Space Complexity: O(n) to create URL object
 * 
 * @param {string} string - URL to validate
 * @returns {boolean} - true if valid URL, false otherwise
 */
function isValidURL(string) {
    try {
        /**
         * URL constructor parses and validates URL format
         * Throws TypeError if invalid URL
         */
        const url = new URL(string);
        // Check protocol is http or https using comparison operators
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

// Show loading state with progress
function showLoadingState() {
    document.getElementById('loadingState').style.display = 'block';
    document.getElementById('loadingState').classList.add('fade-in');
    resetProgressSteps();
}

// Update loading status
function updateLoadingStatus(message, step) {
    document.getElementById('loadingStatus').textContent = message;
    
    // Update progress steps
    for (let i = 1; i <= 4; i++) {
        const stepElement = document.getElementById(`step${i}`);
        if (i <= step) {
            stepElement.classList.add('active');
        } else {
            stepElement.classList.remove('active');
        }
    }
}

// Reset progress steps
function resetProgressSteps() {
    for (let i = 1; i <= 4; i++) {
        document.getElementById(`step${i}`).classList.remove('active');
    }
}

// Display analysis results
function displayAnalysisResults(data) {
    console.log('🎯 displayAnalysisResults called with:', data);
    console.log('📦 Full data structure:', JSON.stringify(data, null, 2));
    
    // Handle Gemini analysis data structure
    const geminiAnalysis = data.geminiAnalysis || {};
    const scrapedData = data.scrapedData || {};
    
    console.log('🤖 Gemini Analysis:', geminiAnalysis);
    console.log('🕷️ Scraped Data:', scrapedData);
    
    // Update product information
    const productInfo = {
        title: geminiAnalysis.productSummary?.productName || scrapedData.productInfo?.title || 'Product',
        price: geminiAnalysis.productSummary?.priceRange || scrapedData.productInfo?.price || 'N/A',
        rating: geminiAnalysis.productSummary?.overallRating || scrapedData.productInfo?.rating || 'N/A',
        platform: scrapedData.productInfo?.platform || 'Unknown',
        image: scrapedData.productInfo?.image || ''
    };
    
    console.log('📱 Product Info:', productInfo);
    updateProductInfo(productInfo);
    
    // Use Gemini analysis data
    const analysis = geminiAnalysis;
    
    // Calculate statistics for display using Gemini analysis
    const reviewAnalysis = analysis.reviewAnalysis || {};
    const statistics = {
        totalReviews: reviewAnalysis.totalReviewsFound || scrapedData.stats?.reviewCount || 0,
        authentic: reviewAnalysis.authenticReviews || 0,
        suspicious: reviewAnalysis.suspiciousReviews || 0,
        fake: reviewAnalysis.fakeReviews || 0,
        overallScore: analysis.overallAuthenticityScore || 0,
        trustLevel: analysis.verdict || 'UNKNOWN',
        averageRating: parseFloat(productInfo.rating) || 0,
        verifiedRate: 0,
        authenticityDistribution: {
            authentic: Math.round((reviewAnalysis.authenticReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0,
            suspicious: Math.round((reviewAnalysis.suspiciousReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0,
            fake: Math.round((reviewAnalysis.fakeReviews / (reviewAnalysis.totalReviewsFound || 1)) * 100) || 0
        }
    };
    
    console.log('📊 Gemini-based statistics calculated:', statistics);
    
    // Update statistics display
    updateGeminiStatistics(statistics, analysis);
    
    // Update distribution chart
    updateDistributionChart(statistics.authenticityDistribution);
    
    // Display Gemini insights
    displayGeminiInsights(analysis);
    
    // Display key findings
    if (analysis.keyInsights) {
        displayKeyInsights(analysis.keyInsights);
    }
    
    // Display recommendations
    if (analysis.recommendations) {
        displayRecommendations(analysis.recommendations);
    }
    
    // Display top reviews
    if (analysis.topReviews && analysis.topReviews.length > 0) {
        displayTopReviews(analysis.topReviews);
    }
    
    // Show results section with animation
    const resultsSection = document.getElementById('analysisResults');
    if (resultsSection) {
        resultsSection.style.display = 'block';
        resultsSection.classList.add('slide-up');
        
        // Scroll to results
        setTimeout(() => {
            resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    } else {
        console.error('❌ analysisResults element not found!');
    }
}

// Update product information
function updateProductInfo(product) {
    console.log('📱 Updating product info:', product);
    
    const titleElement = document.getElementById('productTitle');
    if (titleElement) titleElement.textContent = product.title || 'Unknown Product';
    
    const priceElement = document.getElementById('productPrice');
    if (priceElement) priceElement.textContent = product.price || 'N/A';
    
    const ratingElement = document.getElementById('productRating');
    if (ratingElement) ratingElement.textContent = `⭐ ${product.rating || 'N/A'}`;
    
    const platformElement = document.getElementById('productPlatform');
    if (platformElement) platformElement.textContent = product.platform || 'Unknown Platform';
    
    const productImage = document.getElementById('productImage');
    if (product.image && product.image !== 'https://via.placeholder.com/400x400?text=Smartphone') {
        productImage.src = product.image;
        productImage.style.display = 'block';
    } else {
        productImage.style.display = 'none';
    }
    
    // Add product description if available
    const productDescription = document.getElementById('productDescription');
    if (productDescription && product.description) {
        productDescription.textContent = product.description;
        productDescription.style.display = 'block';
    }
}

// Update statistics
function updateStatistics(stats) {
    // Animate counters
    animateCounter(document.getElementById('totalReviewsCount'), stats.totalReviews);
    animateCounter(document.getElementById('authenticCount'), stats.authentic);
    animateCounter(document.getElementById('suspiciousCount'), stats.suspicious);
    animateCounter(document.getElementById('fakeCount'), stats.fake);
    
    // Update overall score with animation
    const overallScore = Math.round(stats.averageAuthenticityScore);
    animateCounter(document.getElementById('overallScore'), overallScore);
    
    // Update score circle
    const scoreCircle = document.querySelector('.score-circle');
    const scoreDegrees = (overallScore / 100) * 360;
    scoreCircle.style.setProperty('--score-deg', `${scoreDegrees}deg`);
    
    // Update assessment
    const assessment = getOverallAssessment(overallScore);
    document.getElementById('overallAssessment').textContent = assessment;
}

// Update comprehensive statistics
function updateComprehensiveStatistics(stats, analysis) {
    // Animate counters
    animateCounter(document.getElementById('totalReviewsCount'), stats.totalReviews);
    animateCounter(document.getElementById('authenticCount'), stats.authentic);
    animateCounter(document.getElementById('suspiciousCount'), stats.suspicious);
    animateCounter(document.getElementById('fakeCount'), stats.fake);
    
    // Update overall score with animation
    animateCounter(document.getElementById('overallScore'), stats.overallScore);
    
    // Update score circle
    const scoreCircle = document.querySelector('.score-circle');
    const scoreDegrees = (stats.overallScore / 100) * 360;
    scoreCircle.style.setProperty('--score-deg', `${scoreDegrees}deg`);
    
    // Update trust level assessment
    document.getElementById('overallAssessment').textContent = stats.trustLevel;
    
    // Update additional metrics if elements exist
    const avgRatingEl = document.getElementById('averageRating');
    if (avgRatingEl) {
        avgRatingEl.textContent = `⭐ ${stats.averageRating}`;
    }
    
    const verifiedRateEl = document.getElementById('verifiedRate');
    if (verifiedRateEl) {
        verifiedRateEl.textContent = `${stats.verifiedRate}% verified`;
    }
}

// Display patterns and red flags
function displayPatterns(patterns) {
    const patternsContainer = document.getElementById('patternsContainer');
    if (!patternsContainer) {
        console.log('No patterns container found, skipping pattern display');
        return;
    }
    
    patternsContainer.innerHTML = '';
    
    if (patterns.length === 0) {
        patternsContainer.innerHTML = '<p class="no-patterns">✅ No suspicious patterns detected</p>';
        return;
    }
    
    patterns.forEach(pattern => {
        const patternEl = document.createElement('div');
        patternEl.className = `pattern-item pattern-${pattern.severity}`;
        
        const severityIcon = pattern.severity === 'high' ? '🚨' : 
                           pattern.severity === 'medium' ? '⚠️' : 'ℹ️';
        
        patternEl.innerHTML = `
            <div class="pattern-header">
                <span class="pattern-icon">${severityIcon}</span>
                <span class="pattern-type">${pattern.type}</span>
                <span class="pattern-severity severity-${pattern.severity}">${pattern.severity.toUpperCase()}</span>
            </div>
            <p class="pattern-description">${pattern.description}</p>
            ${pattern.confidence ? `<div class="pattern-confidence">Confidence: ${pattern.confidence}%</div>` : ''}
        `;
        
        patternsContainer.appendChild(patternEl);
    });
}

// Display enhanced reviews with detailed analysis
function displayEnhancedReviews(reviews, detailedAnalysis) {
    const reviewsList = document.getElementById('reviewsList');
    reviewsList.innerHTML = '';
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p class="no-reviews">No reviews found for this product.</p>';
        return;
    }
    
    reviews.forEach((review, index) => {
        const reviewEl = document.createElement('div');
        reviewEl.className = `review-item ${review.classification}`;
        
        const authenticityClass = review.authenticityScore >= 70 ? 'authentic' : 
                                review.authenticityScore >= 40 ? 'suspicious' : 'fake';
        
        const flags = review.flags && review.flags.length > 0 ? 
            `<div class="review-flags">
                ${review.flags.map(flag => `<span class="flag">${flag}</span>`).join('')}
            </div>` : '';
        
        const verifiedBadge = review.verified ? '<span class="verified-badge">✓ Verified Purchase</span>' : '';
        
        reviewEl.innerHTML = `
            <div class="review-header">
                <div class="review-meta">
                    <strong class="review-author">${review.author}</strong>
                    <span class="review-rating">${'⭐'.repeat(review.rating)}</span>
                    <span class="review-date">${review.date}</span>
                    ${verifiedBadge}
                </div>
                <div class="authenticity-score">
                    <span class="score-value ${authenticityClass}">${review.authenticityScore}%</span>
                    <span class="score-label">${review.classification.replace('_', ' ')}</span>
                </div>
            </div>
            <div class="review-content">
                <p class="review-text">${review.reviewText}</p>
                ${flags}
            </div>
            <div class="review-analysis">
                <div class="analysis-item">
                    <span class="analysis-label">Sentiment:</span>
                    <span class="analysis-value sentiment-${review.sentiment}">${review.sentiment}</span>
                </div>
                <div class="analysis-item">
                    <span class="analysis-label">Word Count:</span>
                    <span class="analysis-value">${review.wordCount}</span>
                </div>
                ${review.helpful > 0 ? `
                <div class="analysis-item">
                    <span class="analysis-label">Helpful:</span>
                    <span class="analysis-value">${review.helpful} users</span>
                </div>` : ''}
            </div>
        `;
        
        reviewsList.appendChild(reviewEl);
    });
}

// Display comprehensive insights
function displayComprehensiveInsights(analysis) {
    const insightsContainer = document.getElementById('insightsContainer');
    if (!insightsContainer) {
        console.log('No insights container found, skipping insights display');
        return;
    }
    
    const insights = [];
    
    // Add temporal insights
    if (analysis.comprehensiveStats?.temporalAnalysis?.insights) {
        insights.push(...analysis.comprehensiveStats.temporalAnalysis.insights);
    }
    
    // Add rating insights
    const avgRating = analysis.comprehensiveStats?.averageRating;
    if (avgRating > 4.5) {
        insights.push('Unusually high average rating detected');
    } else if (avgRating < 2.0) {
        insights.push('Unusually low average rating detected');
    }
    
    // Add review length insights
    const lengthAnalysis = analysis.comprehensiveStats?.reviewLengthAnalysis;
    if (lengthAnalysis?.distribution?.short > 60) {
        insights.push('High proportion of very short reviews');
    }
    
    insightsContainer.innerHTML = insights.length > 0 ? 
        insights.map(insight => `<div class="insight-item">💡 ${insight}</div>`).join('') :
        '<div class="insight-item">✅ No additional concerns detected</div>';
}

// Update distribution chart
function updateDistributionChart(distribution) {
    console.log('📊 Updating distribution chart:', distribution);
    
    // Update percentages
    const authenticPercent = document.getElementById('authenticPercent');
    if (authenticPercent) authenticPercent.textContent = distribution.authentic || 0;
    
    const suspiciousPercent = document.getElementById('suspiciousPercent');
    if (suspiciousPercent) suspiciousPercent.textContent = distribution.suspicious || 0;
    
    const fakePercent = document.getElementById('fakePercent');
    if (fakePercent) fakePercent.textContent = distribution.fake || 0;
    
    // Update chart bars with animation
    setTimeout(() => {
        const authenticBar = document.getElementById('authenticBar');
        if (authenticBar) authenticBar.style.width = `${distribution.authentic || 0}%`;
        
        const suspiciousBar = document.getElementById('suspiciousBar');
        if (suspiciousBar) suspiciousBar.style.width = `${distribution.suspicious || 0}%`;
        
        const fakeBar = document.getElementById('fakeBar');
        if (fakeBar) fakeBar.style.width = `${distribution.fake || 0}%`;
    }, 500);
}

// Display individual reviews
function displayReviews(reviews) {
    const reviewsList = document.getElementById('reviewsList');
    reviewsList.innerHTML = '';
    
    if (reviews.length === 0) {
        reviewsList.innerHTML = '<p class="no-reviews">No reviews found for this product.</p>';
        return;
    }
    
    reviews.forEach((review, index) => {
        const reviewCard = createReviewCard(review, index);
        reviewsList.appendChild(reviewCard);
    });
}

// Create review card
function createReviewCard(review, index) {
    const card = document.createElement('div');
    card.className = `review-card ${getAuthenticityClass(review.authenticityScore)}`;
    
    const authenticityBadge = getAuthenticityBadge(review.authenticityScore);
    const scoreColor = getScoreColor(review.authenticityScore);
    
    card.innerHTML = `
        <div class="review-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <div class="review-meta" style="display: flex; gap: 16px; align-items: center; font-size: 0.9rem; color: rgba(255, 255, 255, 0.7);">
                <span class="review-author">${review.author || 'Anonymous'}</span>
                <span class="review-rating">${'⭐'.repeat(review.rating || 0)}</span>
                <span class="review-date">${review.date || 'N/A'}</span>
            </div>
            <div class="authenticity-info" style="display: flex; align-items: center; gap: 12px;">
                <span class="authenticity-score" style="background: ${scoreColor}; padding: 4px 8px; border-radius: 6px; font-weight: 600; font-size: 0.8rem;">
                    ${review.authenticityScore}%
                </span>
                <span class="authenticity-badge" style="background: ${authenticityBadge.bg}; color: ${authenticityBadge.color}; padding: 4px 8px; border-radius: 6px; font-size: 0.8rem; font-weight: 500;">
                    ${authenticityBadge.text}
                </span>
            </div>
        </div>
        <div class="review-text" style="color: rgba(255, 255, 255, 0.9); line-height: 1.6; margin-bottom: 16px;">
            "${review.reviewText || review.text}"
        </div>
        <div class="review-analysis" style="background: rgba(255, 255, 255, 0.05); padding: 16px; border-radius: 12px; border-left: 3px solid ${scoreColor};">
            <div class="analysis-header" style="font-weight: 600; color: #ffffff; margin-bottom: 8px;">AI Analysis:</div>
            <div class="analysis-details" style="color: rgba(255, 255, 255, 0.8); font-size: 0.9rem;">
                ${review.explanation || 'Analysis completed'}
            </div>
            ${review.analysis ? `
                <div class="analysis-metrics" style="margin-top: 12px; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 8px; font-size: 0.8rem;">
                    <span style="color: rgba(255, 255, 255, 0.7);">Sentiment: ${review.analysis.sentiment}</span>
                    <span style="color: rgba(255, 255, 255, 0.7);">Quality: ${review.analysis.languageQuality}</span>
                    <span style="color: rgba(255, 255, 255, 0.7);">Length: ${review.analysis.lengthAnalysis}</span>
                </div>
            ` : ''}
        </div>
    `;
    
    return card;
}

// Get authenticity class
function getAuthenticityClass(score) {
    if (score >= 70) return 'authentic';
    if (score >= 30) return 'suspicious';
    return 'fake';
}

// Get authenticity badge
function getAuthenticityBadge(score) {
    if (score >= 70) return { text: 'Authentic', color: '#ffffff', bg: '#10b981' };
    if (score >= 30) return { text: 'Suspicious', color: '#000000', bg: '#fbbf24' };
    return { text: 'Likely Fake', color: '#ffffff', bg: '#ef4444' };
}

// Get score color
function getScoreColor(score) {
    if (score >= 70) return '#10b981';
    if (score >= 30) return '#fbbf24';
    return '#ef4444';
}

// Get overall assessment
function getOverallAssessment(score) {
    if (score >= 80) return 'Highly Trustworthy';
    if (score >= 60) return 'Generally Reliable';
    if (score >= 40) return 'Mixed Quality';
    if (score >= 20) return 'Low Reliability';
    return 'Highly Suspicious';
}

// Animate counter
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 50;
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.round(current);
    }, 30);
}

// Filter reviews
/**
 * Filter reviews based on authenticity status
 * 
 * DSA CONCEPTS:
 * 1. Linear Search - Iterating through all review cards
 * 2. Filter Pattern - Conditional display based on criteria
 * 3. DOM Query Selector - Returns NodeList (array-like)
 * 4. forEach Iterator - Executes callback for each element
 * 
 * Time Complexity: O(n) where n is number of review cards
 * Space Complexity: O(1) - no additional data structures created
 * 
 * Algorithm Steps:
 * 1. Get filter value from dropdown (O(1))
 * 2. Query all review cards (O(n))
 * 3. For each card, check if it matches filter (O(n))
 * 4. Update display property based on match (O(1) per card)
 * 
 * Total: O(n) time complexity
 */
function filterReviews() {
    /**
     * Get selected filter value
     * Possible values: 'all', 'authentic', 'suspicious', 'fake'
     * Time Complexity: O(1) - direct DOM access
     */
    const filter = document.getElementById('reviewFilter').value;
    
    /**
     * DSA CONCEPT: DOM Query (Linear Search)
     * querySelectorAll returns NodeList containing all matching elements
     * Time Complexity: O(n) where n is total number of elements
     * Space Complexity: O(m) where m is number of matching elements
     */
    const reviewCards = document.querySelectorAll('.review-card');
    
    /**
     * DSA CONCEPT: Array Iteration using forEach
     * Iterates through NodeList and applies filtering logic
     * Time Complexity: O(n) where n is number of review cards
     * 
     * For each card:
     * - Check if filter matches card class (O(1))
     * - Update display property (O(1))
     */
    reviewCards.forEach(card => {
        /**
         * Boolean logic for filtering
         * - If filter is 'all', show all cards
         * - Otherwise, only show cards with matching class
         * classList.contains() is O(k) where k is number of classes
         */
        const shouldShow = filter === 'all' || card.classList.contains(filter);
        
        // Update CSS display property (O(1) operation)
        card.style.display = shouldShow ? 'block' : 'none';
    });
}

/**
 * Download comprehensive analysis report
 * 
 * DSA CONCEPTS:
 * 1. Null check (Guard Clause pattern)
 * 2. Blob creation for binary data
 * 3. Object URL creation
 * 4. DOM manipulation for download trigger
 * 5. Memory cleanup with revokeObjectURL
 * 
 * Time Complexity: O(n) where n is size of report data
 * Space Complexity: O(n) to store report string and blob
 * 
 * Algorithm Flow:
 * 1. Validate data exists (O(1))
 * 2. Generate text report (O(n) - depends on data size)
 * 3. Create Blob (O(n) - copies data)
 * 4. Create download link and trigger (O(1))
 * 5. Cleanup (O(1))
 */
function downloadReport() {
    /**
     * DSA CONCEPT: Guard Clause (Early Return Pattern)
     * Check if data exists before proceeding
     * Prevents null reference errors
     * Time Complexity: O(1)
     */
    if (!currentAnalysisData) {
        showNotification('No analysis data available to download', 'error');
        return;  // Early return to avoid unnecessary processing
    }
    
    console.log('📊 Generating download report...');
    
    /**
     * DSA CONCEPT: Try-Catch for Error Handling
     * Protects against runtime errors during download process
     */
    try {
        /**
         * DSA CONCEPT: String Generation Algorithm
         * Calls function that builds report string
         * Time Complexity: O(n) where n is amount of data
         * Space Complexity: O(n) to store the report string
         */
        // Generate comprehensive text report
        const report = generateTextReport(currentAnalysisData);
        
        /**
         * DSA CONCEPT: Blob Creation (Binary Large Object)
         * Creates immutable file-like object from text data
         * Time Complexity: O(n) to copy data into Blob
         * Space Complexity: O(n) for Blob storage
         */
        // Create blob and download
        const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
        
        /**
         * DSA CONCEPT: Object URL (Memory Reference)
         * Creates URL that references the Blob in memory
         * Time Complexity: O(1)
         * Space Complexity: O(1) - just a URL string
         */
        const url = URL.createObjectURL(blob);
        
        /**
         * DSA CONCEPT: DOM Manipulation for Download
         * Creates temporary anchor element to trigger download
         * Time Complexity: O(1) for each operation
         */
        const a = document.createElement('a');  // Create element: O(1)
        a.href = url;                           // Set href: O(1)
        
        /**
         * String concatenation with timestamp
         * Date.now() returns milliseconds since epoch
         * toISOString() converts to ISO 8601 format
         * split('T')[0] extracts date portion
         * Time Complexity: O(1) for these operations
         */
        const filename = `ReviewAuth-Analysis-${new Date().toISOString().split('T')[0]}-${Date.now()}.txt`;
        a.download = filename;                  // Set filename: O(1)
        
        /**
         * Trigger download sequence:
         * 1. Append to DOM (O(1))
         * 2. Programmatically click (O(1))
         * 3. Remove from DOM (O(1))
         */
        document.body.appendChild(a);           // Add to DOM
        a.click();                              // Trigger download
        document.body.removeChild(a);           // Clean up DOM
        
        /**
         * DSA CONCEPT: Memory Management
         * Release the Object URL to free memory
         * Important for preventing memory leaks
         * Time Complexity: O(1)
         */
        URL.revokeObjectURL(url);
        
        showNotification('Report downloaded successfully!', 'success');
        console.log('✅ Report downloaded:', filename);
    } catch (error) {
        /**
         * Error handling ensures user gets feedback even on failure
         */
        console.error('❌ Download error:', error);
        showNotification('Failed to download report. Please try again.', 'error');
    }
}

/**
 * Generate comprehensive text report from analysis data
 * 
 * DSA CONCEPTS:
 * 1. String Building - Using concatenation operator (+= operator)
 * 2. Object Destructuring - Extracting nested properties
 * 3. Conditional Logic - If-else chains for data validation
 * 4. Array Iteration - forEach loops through insights/recommendations
 * 5. Mathematical Operations - Percentage calculations
 * 6. Template Strings - String interpolation with backticks
 * 
 * Time Complexity: O(n) where n is total items (reviews + insights + recommendations)
 * Space Complexity: O(n) to store the resulting report string
 * 
 * Algorithm Structure:
 * 1. Data Extraction - Access nested object properties (O(1) per access)
 * 2. String Building - Concatenate sections (O(k) per concat, k = string length)
 * 3. Array Iterations - Loop through arrays (O(n))
 * 4. Math Calculations - Compute percentages (O(1) per calculation)
 * 
 * Performance Notes:
 * - String concatenation in JavaScript is optimized by engines
 * - For very large reports, StringBuilder pattern could be used
 * - Current implementation is O(n) which is optimal for this use case
 */
function generateTextReport(data) {
    console.log('📝 Generating text report from data:', data);
    
    /**
     * DSA CONCEPT: Date/Time Handling
     * Creates timestamp for report header
     * Time Complexity: O(1)
     */
    const timestamp = new Date().toLocaleString();
    
    /**
     * DSA CONCEPT: Safe Property Access with Default Values (OR operator)
     * Prevents errors when properties are undefined
     * Uses short-circuit evaluation: if left side is falsy, use right side
     * Time Complexity: O(1) per access
     * 
     * Pattern: const value = object.property || defaultValue;
     * This is a form of defensive programming
     */
    // Extract data from the API response structure
    const scrapedData = data.scrapedData || {};
    const geminiAnalysis = data.geminiAnalysis || {};
    const productInfo = scrapedData.productInfo || {};
    const reviewAnalysis = geminiAnalysis.reviewAnalysis || {};
    const productSummary = geminiAnalysis.productSummary || {};
    
    /**
     * DSA CONCEPT: Object Creation with Conditional Values
     * Creates normalized data structure from multiple sources
     * Uses chaining with OR operator for fallback values
     * Time Complexity: O(1) - fixed number of properties
     * Space Complexity: O(1) - fixed size object
     */
    // Get product information
    const product = {
        title: productSummary.productName || productInfo.title || 'Unknown Product',
        price: productSummary.priceRange || productInfo.price || 'N/A',
        rating: productSummary.overallRating || productInfo.rating || 'N/A',
        platform: productInfo.platform || scrapedData.platform || 'Unknown',
        url: productInfo.url || data.url || 'N/A'
    };
    
    /**
     * DSA CONCEPT: Statistical Data Aggregation
     * Collects numeric data from analysis results
     * Uses optional chaining (?.) to safely access nested properties
     * Time Complexity: O(1)
     */
    // Get review statistics
    const stats = {
        total: reviewAnalysis.totalReviewsFound || scrapedData.stats?.reviewCount || 0,
        authentic: reviewAnalysis.authenticReviews || 0,
        suspicious: reviewAnalysis.suspiciousReviews || 0,
        fake: reviewAnalysis.fakeReviews || 0
    };
    
    /**
     * Get trust score and verdict
     * These are scalar values used for report header
     * Time Complexity: O(1)
     */
    const trustScore = geminiAnalysis.overallAuthenticityScore || geminiAnalysis.trustScore || 0;
    const verdict = geminiAnalysis.verdict || 'UNKNOWN';
    
    /**
     * DSA CONCEPT: Array Reference
     * Get array of review objects
     * Time Complexity: O(1) to get reference
     * Space Complexity: O(1) - just storing reference, not copying
     */
    const reviews = geminiAnalysis.topReviews || data.reviews || [];
    
    /**
     * DSA CONCEPT: String Builder Pattern (Simplified)
     * Initialize empty string to accumulate report content
     * Each += operation concatenates new content
     * Modern JS engines optimize this pattern
     * Space Complexity: O(n) where n is final report length
     */
    let report = '';
    
    /**
     * Building report sections using string concatenation
     * Each section is O(k) where k is the length of text added
     * Total complexity is sum of all sections: O(n)
     */
    // Header
    report += '═══════════════════════════════════════════════════════════════\n';
    report += '                   REVIEWAUTH ANALYSIS REPORT\n';
    report += '           AI-Powered Review Authenticity Analysis\n';
    report += '═══════════════════════════════════════════════════════════════\n\n';
    
    /**
     * DSA CONCEPT: Template Literal (String Interpolation)
     * Using ${} to embed variables in strings
     * More efficient than concatenating with + operator
     * Time Complexity: O(1) per interpolation
     */
    report += `Generated: ${timestamp}\n`;
    report += `Powered by: Gemini AI\n`;
    report += `Analysis Type: Comprehensive Review Authenticity Check\n\n`;
    
    // Product Information
    report += '─────────────────────────────────────────────────────────────\n';
    report += '📦 PRODUCT INFORMATION\n';
    report += '─────────────────────────────────────────────────────────────\n\n';
    
    report += `Title: ${product.title}\n`;
    report += `Price: ${product.price}\n`;
    report += `Rating: ${product.rating}\n`;
    report += `Platform: ${product.platform}\n`;
    report += `URL: ${product.url}\n\n`;
    
    /**
     * DSA CONCEPT: Conditional Content (Guard Clause)
     * Only add description if it exists
     * Prevents "undefined" from appearing in report
     * Time Complexity: O(1)
     */
    if (productSummary.description) {
        report += `Description: ${productSummary.description}\n\n`;
    }
    
    // Trust Score
    report += '─────────────────────────────────────────────────────────────\n';
    report += '🎯 OVERALL TRUST SCORE\n';
    report += '─────────────────────────────────────────────────────────────\n\n';
    
    /**
     * DSA CONCEPT: Math.round for Precision Control
     * Rounds floating point number to nearest integer
     * Prevents decimals like "73.456789%" in report
     * Time Complexity: O(1)
     */
    report += `Trust Score: ${Math.round(trustScore)}%\n`;
    report += `Verdict: ${verdict}\n\n`;
    
    /**
     * DSA CONCEPT: Range-Based Categorization (If-Else Chain)
     * Maps continuous value (trust score) to discrete categories
     * Uses threshold-based decision tree
     * Time Complexity: O(1) - max 4 comparisons
     * 
     * Decision Tree:
     *        score >= 80? → HIGH TRUST
     *           /    \
     *         Yes    No → score >= 60? → MODERATE TRUST
     *                       /    \
     *                     Yes    No → score >= 40? → LOW TRUST
     *                                   /    \
     *                                 Yes    No → VERY LOW TRUST
     */
    // Get trust level description
    let trustDescription = '';
    if (trustScore >= 80) {
        trustDescription = 'HIGH TRUST - Most reviews appear authentic';
    } else if (trustScore >= 60) {
        trustDescription = 'MODERATE TRUST - Reviews are generally reliable with some concerns';
    } else if (trustScore >= 40) {
        trustDescription = 'LOW TRUST - Significant authenticity concerns detected';
    } else {
        trustDescription = 'VERY LOW TRUST - High likelihood of fake or manipulated reviews';
    }
    report += `Assessment: ${trustDescription}\n\n`;
    
    // Statistics
    report += '─────────────────────────────────────────────────────────────\n';
    report += '📊 REVIEW STATISTICS\n';
    report += '─────────────────────────────────────────────────────────────\n\n';
    
    /**
     * DSA CONCEPT: Percentage Calculation Algorithm
     * Formula: (part / whole) × 100
     * Uses ternary operator for divide-by-zero protection
     * Time Complexity: O(1) per calculation
     * 
     * Pattern: total > 0 ? Math.round((value / total) * 100) : 0
     * Prevents NaN or Infinity when total is 0
     */
    report += `Total Reviews Analyzed: ${stats.total}\n`;
    report += `✅ Authentic Reviews: ${stats.authentic} (${stats.total > 0 ? Math.round((stats.authentic / stats.total) * 100) : 0}%)\n`;
    report += `⚠️  Suspicious Reviews: ${stats.suspicious} (${stats.total > 0 ? Math.round((stats.suspicious / stats.total) * 100) : 0}%)\n`;
    report += `❌ Likely Fake Reviews: ${stats.fake} (${stats.total > 0 ? Math.round((stats.fake / stats.total) * 100) : 0}%)\n\n`;
    
    /**
     * DSA CONCEPT: Conditional Array Iteration
     * Only process section if array exists and has elements
     * Uses short-circuit evaluation: array && array.length > 0
     * Time Complexity: O(n) where n is array length
     * Space Complexity: O(1) - no new data structures created
     */
    // Key Insights
    if (geminiAnalysis.keyInsights && geminiAnalysis.keyInsights.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '🔑 KEY INSIGHTS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        /**
         * DSA CONCEPT: Array.forEach with Index
         * Iterates through array with callback function
         * Provides both element and index to callback
         * Time Complexity: O(n) where n = insights count
         * 
         * forEach is declarative approach (vs imperative for loop)
         * Better readability, no manual index management
         */
        geminiAnalysis.keyInsights.forEach((insight, index) => {
            report += `${index + 1}. ${insight}\n\n`;
        });
    }
    
    /**
     * DSA CONCEPT: Repeated Pattern for Different Data Sets
     * Same iteration pattern applied to recommendations
     * This is code reuse through pattern consistency
     * Time Complexity: O(m) where m = recommendations count
     */
    // Recommendations
    if (geminiAnalysis.recommendations && geminiAnalysis.recommendations.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '💡 RECOMMENDATIONS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        geminiAnalysis.recommendations.forEach((rec, index) => {
            report += `${index + 1}. ${rec}\n\n`;
        });
    }
    
    // Flagged Concerns
    if (geminiAnalysis.flaggedConcerns && geminiAnalysis.flaggedConcerns.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '⚠️  FLAGGED CONCERNS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        geminiAnalysis.flaggedConcerns.forEach((concern, index) => {
            report += `${index + 1}. ${concern}\n\n`;
        });
    }
    
    /**
     * DSA CONCEPT: Nested Object Access with Null Check
     * Safely access nested properties
     * Time Complexity: O(1)
     */
    // Sentiment Analysis
    if (geminiAnalysis.sentimentAnalysis) {
        const sentiment = geminiAnalysis.sentimentAnalysis;
        report += '─────────────────────────────────────────────────────────────\n';
        report += '😊 SENTIMENT ANALYSIS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        report += `Positive: ${sentiment.positive || 0}%\n`;
        report += `Neutral: ${sentiment.neutral || 0}%\n`;
        report += `Negative: ${sentiment.negative || 0}%\n\n`;
    }
    
    // Common Themes
    if (geminiAnalysis.commonThemes && geminiAnalysis.commonThemes.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '🏷️  COMMON THEMES IN REVIEWS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        geminiAnalysis.commonThemes.forEach((theme, index) => {
            report += `${index + 1}. ${theme}\n`;
        });
        report += '\n';
    }
    
    /**
     * DSA CONCEPT: Array Processing with Computed Values
     * Iterating through reviews and computing authenticity status
     * Uses ternary operator for conditional logic
     * Time Complexity: O(k) where k = number of reviews
     */
    // Top Notable Reviews
    if (reviews && reviews.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '⭐ TOP NOTABLE REVIEWS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        report += 'Most significant reviews identified by AI analysis:\n\n';
        
        reviews.forEach((review, index) => {
            /**
             * DSA CONCEPT: Boolean Logic with Fallback
             * Determine authenticity using multiple conditions
             * Uses undefined check before comparing score threshold
             * Time Complexity: O(1)
             */
            const isAuthentic = review.isAuthentic !== undefined ? review.isAuthentic : (review.authenticityScore >= 70);
            const status = isAuthentic ? '✅ AUTHENTIC' : '⚠️ SUSPICIOUS';
            const score = review.authenticityScore || 0;
            
            report += `\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
            report += `Review #${index + 1}\n`;
            report += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
            
            report += `Author: ${review.reviewerName || review.author || 'Anonymous'}\n`;
            if (review.rating) {
                report += `Rating: ${'⭐'.repeat(Math.min(5, review.rating))}\n`;
            }
            report += `Status: ${status} (${Math.round(score)}%)\n`;
            if (review.date) {
                report += `Date: ${review.date}\n`;
            }
            report += `\n`;
            
            report += `Review Text:\n`;
            report += `${review.reviewText || review.text || 'N/A'}\n\n`;
            
            if (review.highlights || review.explanation) {
                report += `🤖 AI Analysis:\n`;
                report += `${review.highlights || review.explanation}\n\n`;
            }
        });
    }
    
    // Additional Patterns
    if (geminiAnalysis.patterns && geminiAnalysis.patterns.length > 0) {
        report += '─────────────────────────────────────────────────────────────\n';
        report += '🔍 DETECTED PATTERNS\n';
        report += '─────────────────────────────────────────────────────────────\n\n';
        geminiAnalysis.patterns.forEach((pattern, index) => {
            report += `${index + 1}. ${pattern}\n\n`;
        });
    }
    
    // Raw Data Summary
    report += '─────────────────────────────────────────────────────────────\n';
    report += '📈 DATA SUMMARY\n';
    report += '─────────────────────────────────────────────────────────────\n\n';
    report += `Total Data Points Analyzed: ${stats.total}\n`;
    report += `Analysis Confidence: ${geminiAnalysis.confidence || 'High'}\n`;
    report += `Processing Method: Gemini AI + Natural Language Processing\n\n`;
    
    // Footer
    report += '\n═══════════════════════════════════════════════════════════════\n';
    report += '                        END OF REPORT\n';
    report += '         Generated by ReviewAuth - AI Review Analyzer\n';
    report += '              https://github.com/reviewauth\n';
    report += '═══════════════════════════════════════════════════════════════\n\n';
    
    report += 'NOTE: This analysis is powered by AI and should be used as a guide.\n';
    report += 'Always read reviews yourself and make informed purchasing decisions.\n';
    
    console.log('✅ Report generated successfully');
    return report;
}

// Calculate statistics helper
function calculateStats(reviews) {
    const stats = { total: reviews.length, authentic: 0, suspicious: 0, fake: 0 };
    
    reviews.forEach(review => {
        const score = review.authenticityScore || 0;
        if (score >= 70) stats.authentic++;
        else if (score >= 40) stats.suspicious++;
        else stats.fake++;
    });
    
    return stats;
}

// Save to database
/**
 * Save analysis to Firebase Firestore
 * 
 * DSA CONCEPTS:
 * 1. Cloud Database - NoSQL document storage
 * 2. User Authentication Check - Security validation
 * 3. Data Serialization - Convert JS object to Firestore document
 * 4. Async/Await Pattern - Promise-based flow control
 * 5. Error Handling - Try-catch for network failures
 * 
 * Time Complexity: O(n) where n = number of reviews to serialize
 * Space Complexity: O(n) for creating document copy
 * Network: 200-800ms depending on connection and data size
 * 
 * @returns {Promise<void>}
 */
async function saveToDatabase() {
    /**
     * DSA CONCEPT: Guard Clause (Early Return)
     * Validate data exists before processing
     * Time Complexity: O(1)
     */
    if (!currentAnalysisData) {
        showNotification('No analysis data to save!', 'warning');
        return;
    }
    
    /**
     * DSA CONCEPT: Authentication Check
     * Verify user is logged in before database operation
     * Time Complexity: O(1)
     */
    if (!isUserAuthenticated()) {
        showNotification('Please log in to save analyses', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
        return;
    }
    
    try {
        console.log('💾 Saving analysis to Firestore...');
        
        /**
         * DSA CONCEPT: Visual Feedback (Loading State)
         * Disable button to prevent duplicate submissions
         * Time Complexity: O(1)
         */
        const saveBtn = document.getElementById('saveToDatabase');
        const originalText = saveBtn.textContent;
        saveBtn.disabled = true;
        saveBtn.textContent = '💾 Saving...';
        
        /**
         * DSA CONCEPT: Firestore Document Write
         * Calls Firebase SDK to save document to cloud database
         * 
         * What happens:
         * 1. Data serialized to JSON
         * 2. Sent to Firebase servers via HTTPS
         * 3. Stored in distributed NoSQL database
         * 4. Indexed for fast queries
         * 5. Auto-generated unique document ID returned
         * 
         * Time Complexity: O(n) for serialization + network
         * Space Complexity: O(n) where n = analysis data size
         */
        const documentId = await saveAnalysisToFirestore(currentAnalysisData);
        
        console.log('✅ Analysis saved successfully! Document ID:', documentId);
        
        /**
         * DSA CONCEPT: User Notification
         * Show success feedback with document reference
         * Time Complexity: O(1)
         */
        showNotification(
            `Analysis saved successfully! You can access it anytime from your dashboard.`, 
            'success'
        );
        
        /**
         * Restore button state
         * Time Complexity: O(1)
         */
        saveBtn.disabled = false;
        saveBtn.textContent = originalText;
        
    } catch (error) {
        /**
         * DSA CONCEPT: Error Recovery
         * Handle network failures, authentication errors, quota limits
         * Time Complexity: O(1)
         */
        console.error('❌ Firestore save error:', error);
        
        let errorMessage = 'Failed to save analysis. Please try again.';
        
        /**
         * DSA CONCEPT: Error Code Mapping
         * Map specific Firebase errors to user-friendly messages
         * Time Complexity: O(1)
         */
        if (error.code === 'permission-denied') {
            errorMessage = 'Permission denied. Please log in again.';
        } else if (error.code === 'unavailable') {
            errorMessage = 'Firestore is temporarily unavailable. Check your internet connection.';
        } else if (error.code === 'unauthenticated') {
            errorMessage = 'Authentication expired. Please log in again.';
        } else if (error.message.includes('quota')) {
            errorMessage = 'Storage quota exceeded. Contact administrator.';
        }
        
        showNotification(errorMessage, 'error');
        
        // Restore button state
        const saveBtn = document.getElementById('saveToDatabase');
        saveBtn.disabled = false;
        saveBtn.textContent = '💾 Save Analysis';
    }
}

// Generate report data
function generateReportData(data) {
    return {
        timestamp: new Date().toISOString(),
        product: data.product,
        analysis: data.reviewAnalysis,
        reviews: data.reviews.map(review => ({
            text: review.reviewText || review.text,
            author: review.author,
            rating: review.rating,
            authenticityScore: review.authenticityScore,
            classification: getAuthenticityClass(review.authenticityScore),
            explanation: review.explanation
        })),
        summary: {
            totalReviews: data.reviewAnalysis.totalReviews,
            trustScore: Math.round(data.reviewAnalysis.averageAuthenticityScore),
            recommendation: getOverallAssessment(data.reviewAnalysis.averageAuthenticityScore)
        }
    };
}

// Retry analysis
function retryAnalysis() {
    hideAllStates();
    const form = document.getElementById('urlAnalysisForm');
    const url = document.getElementById('productURL').value;
    if (url) {
        handleURLAnalysis({ preventDefault: () => {} });
    }
}

// Utility functions
function hideAllStates() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('analysisResults').style.display = 'none';
    document.getElementById('errorState').style.display = 'none';
}

function showErrorState(message) {
    // Handle specific error types
    if (message.includes('405') || message.includes('Method Not Allowed')) {
        message = 'API endpoint error. Please check if the server is configured correctly.';
    } else if (message.includes('Failed to fetch') || message.includes('Network')) {
        message = 'Network error. Please check your internet connection and try again.';
    }
    
    document.getElementById('errorMessage').textContent = message;
    const errorSection = document.getElementById('errorState');
    errorSection.style.display = 'block';
    errorSection.classList.add('fade-in');
    errorSection.scrollIntoView({ behavior: 'smooth' });
}

function showError(message) {
    showNotification(message, 'error');
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 16px 24px;
        border-radius: 12px;
        z-index: 10000;
        max-width: 400px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
        font-weight: 500;
        animation: slideInRight 0.3s ease-out;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// Add CSS for notification animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// New functions for Gemini analysis display
function updateGeminiStatistics(statistics, analysis) {
    console.log('📊 Updating statistics with:', statistics);
    
    // Update overall score
    const scoreElement = document.getElementById('overallScore');
    if (scoreElement) {
        scoreElement.textContent = Math.round(statistics.overallScore);
    }
    
    // Update overall assessment
    const assessmentElement = document.getElementById('overallAssessment');
    if (assessmentElement) {
        const verdict = statistics.trustLevel || 'UNKNOWN';
        assessmentElement.textContent = `Verdict: ${verdict}`;
    }
    
    // Update review counts - using correct IDs from HTML
    const totalElement = document.getElementById('totalReviewsCount');
    if (totalElement) totalElement.textContent = statistics.totalReviews;
    
    const authenticElement = document.getElementById('authenticCount');
    if (authenticElement) authenticElement.textContent = statistics.authentic;
    
    const suspiciousElement = document.getElementById('suspiciousCount');
    if (suspiciousElement) suspiciousElement.textContent = statistics.suspicious;
    
    const fakeElement = document.getElementById('fakeCount');
    if (fakeElement) fakeElement.textContent = statistics.fake;
    
    console.log('✅ Statistics updated successfully');
}

function displayGeminiInsights(analysis) {
    const insightsContainer = document.getElementById('patternsInsights');
    if (!insightsContainer) return;
    
    let html = '<div class="gemini-insights">';
    
    // Detailed Findings
    if (analysis.detailedFindings) {
        html += '<div class="insight-section"><h4>🔍 Detailed Analysis</h4>';
        const findings = analysis.detailedFindings;
        if (findings.languagePatterns) html += `<p><strong>Language Patterns:</strong> ${findings.languagePatterns}</p>`;
        if (findings.contentQuality) html += `<p><strong>Content Quality:</strong> ${findings.contentQuality}</p>`;
        if (findings.suspiciousPatterns) html += `<p><strong>Suspicious Patterns:</strong> ${findings.suspiciousPatterns}</p>`;
        html += '</div>';
    }
    
    // Authenticity Indicators
    if (analysis.authenticityIndicators) {
        const indicators = analysis.authenticityIndicators;
        
        if (indicators.positiveSignals && indicators.positiveSignals.length > 0) {
            html += '<div class="insight-section positive"><h4>✅ Positive Signals</h4><ul>';
            indicators.positiveSignals.forEach(signal => {
                html += `<li>${signal}</li>`;
            });
            html += '</ul></div>';
        }
        
        if (indicators.negativeSignals && indicators.negativeSignals.length > 0) {
            html += '<div class="insight-section negative"><h4>⚠️ Red Flags</h4><ul>';
            indicators.negativeSignals.forEach(signal => {
                html += `<li>${signal}</li>`;
            });
            html += '</ul></div>';
        }
    }
    
    html += '</div>';
    insightsContainer.innerHTML = html;
}

function displayKeyInsights(insights) {
    const container = document.getElementById('keyInsights') || createKeyInsightsContainer();
    if (!container) return;
    
    let html = '<div class="key-insights-section"><h3>🎯 Key Insights</h3><ul class="insights-list">';
    insights.forEach(insight => {
        html += `<li><span class="insight-bullet">•</span> ${insight}</li>`;
    });
    html += '</ul></div>';
    
    container.innerHTML = html;
}

function displayRecommendations(recommendations) {
    const container = document.getElementById('recommendations') || createRecommendationsContainer();
    if (!container) return;
    
    let html = '<div class="recommendations-section">';
    html += `<h3>💡 Recommendations</h3>`;
    html += `<div class="trust-badge trust-${recommendations.trustworthiness?.toLowerCase()}">${recommendations.trustworthiness} Trustworthiness</div>`;
    html += `<p class="buyer-advice"><strong>Buyer Advice:</strong> ${recommendations.buyerAdvice}</p>`;
    
    if (recommendations.flaggedConcerns && recommendations.flaggedConcerns.length > 0) {
        html += '<div class="concerns"><h4>⚠️ Flagged Concerns:</h4><ul>';
        recommendations.flaggedConcerns.forEach(concern => {
            html += `<li>${concern}</li>`;
        });
        html += '</ul></div>';
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function createKeyInsightsContainer() {
    const container = document.createElement('div');
    container.id = 'keyInsights';
    container.className = 'analysis-card';
    const resultsDiv = document.getElementById('analysisResults');
    if (resultsDiv) {
        resultsDiv.insertBefore(container, resultsDiv.firstChild);
    }
    return container;
}

function createRecommendationsContainer() {
    const container = document.createElement('div');
    container.id = 'recommendations';
    container.className = 'analysis-card';
    const resultsDiv = document.getElementById('analysisResults');
    if (resultsDiv) {
        resultsDiv.appendChild(container);
    }
    return container;
}

function getTrustClass(score) {
    if (score >= 75) return 'high-trust';
    if (score >= 50) return 'medium-trust';
    return 'low-trust';
}

// Display top reviews from Gemini analysis
function displayTopReviews(topReviews) {
    console.log('📝 Displaying top reviews:', topReviews);
    
    // Find or create top reviews container
    let container = document.getElementById('topReviewsSection');
    if (!container) {
        container = createTopReviewsContainer();
    }
    
    if (!container) {
        console.error('Could not create top reviews container');
        return;
    }
    
    let html = '<div class="top-reviews-section">';
    html += '<h3 class="section-title">🌟 Top Notable Reviews</h3>';
    html += '<p class="section-description">Most significant reviews identified by AI analysis</p>';
    html += '<div class="top-reviews-list">';
    
    topReviews.forEach((review, index) => {
        const authenticityClass = review.isAuthentic ? 'authentic' : 'suspicious';
        const authenticityLabel = review.isAuthentic ? '✅ Authentic' : '⚠️ Suspicious';
        const scoreColor = review.authenticityScore >= 70 ? '#22c55e' : review.authenticityScore >= 40 ? '#f59e0b' : '#ef4444';
        
        html += `
            <div class="top-review-card ${authenticityClass}">
                <div class="review-header">
                    <div class="reviewer-info">
                        <span class="reviewer-name">👤 ${review.reviewerName || 'Anonymous'}</span>
                        ${review.rating ? `<span class="review-rating">${'⭐'.repeat(review.rating)}</span>` : ''}
                    </div>
                    <div class="review-badges">
                        <span class="authenticity-badge" style="background-color: ${scoreColor}20; color: ${scoreColor}">
                            ${authenticityLabel} (${review.authenticityScore}%)
                        </span>
                    </div>
                </div>
                <div class="review-content">
                    <p class="review-text">${review.reviewText}</p>
                </div>
                <div class="review-highlights">
                    <strong>AI Analysis:</strong> ${review.highlights || 'No specific highlights'}
                </div>
            </div>
        `;
    });
    
    html += '</div></div>';
    
    // Add CSS for top reviews
    const style = document.createElement('style');
    style.textContent = `
        .top-reviews-section {
            margin: 30px 0;
            padding: 25px;
            background: white;
            border-radius: 12px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .section-description {
            color: #666;
            margin: 10px 0 20px 0;
            font-size: 14px;
        }
        .top-reviews-list {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }
        .top-review-card {
            border: 2px solid #e5e7eb;
            border-radius: 10px;
            padding: 20px;
            background: #fafafa;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .top-review-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .top-review-card.authentic {
            border-left: 4px solid #22c55e;
        }
        .top-review-card.suspicious {
            border-left: 4px solid #f59e0b;
        }
        .review-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
            flex-wrap: wrap;
            gap: 10px;
        }
        .reviewer-info {
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .reviewer-name {
            font-weight: 600;
            color: #1f2937;
            font-size: 15px;
        }
        .review-rating {
            font-size: 14px;
        }
        .review-badges {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
        }
        .authenticity-badge {
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
        }
        .review-content {
            margin: 15px 0;
        }
        .review-text {
            color: #374151;
            line-height: 1.6;
            font-size: 14px;
            margin: 0;
        }
        .review-highlights {
            margin-top: 15px;
            padding: 12px;
            background: white;
            border-radius: 6px;
            font-size: 13px;
            color: #6b7280;
            border-left: 3px solid #3b82f6;
        }
        .review-highlights strong {
            color: #1f2937;
        }
    `;
    if (!document.getElementById('top-reviews-styles')) {
        style.id = 'top-reviews-styles';
        document.head.appendChild(style);
    }
    
    container.innerHTML = html;
}

function createTopReviewsContainer() {
    const container = document.createElement('div');
    container.id = 'topReviewsSection';
    container.className = 'analysis-section';
    
    // Insert after recommendations or at the end
    const resultsDiv = document.getElementById('analysisResults');
    if (resultsDiv) {
        const recommendationsDiv = document.getElementById('recommendations');
        if (recommendationsDiv && recommendationsDiv.nextSibling) {
            resultsDiv.insertBefore(container, recommendationsDiv.nextSibling);
        } else {
            resultsDiv.appendChild(container);
        }
    }
    
    return container;
}
