/**
 * My Analyses Dashboard
 * Displays all saved analyses from Firestore
 * 
 * DSA CONCEPTS:
 * 1. AVL Tree - Self-balancing BST for O(log n) search
 * 2. Sliding Window - O(n) pattern matching
 * 3. Advanced filtering with multiple data structures
 * 4. Hash map for quick lookups
 */

// Global state
let allAnalyses = [];
let filteredAnalyses = [];
let analysisToDelete = null;

// Advanced filter instance
let advancedFilter = null;

/**
 * Toggle Sidebar Menu
 */
function toggleMenu() {
    const sidebar = document.getElementById('sidebarMenu');
    const overlay = document.getElementById('sidebarOverlay');
    
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
    
    if (sidebar.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
    } else {
        document.body.style.overflow = '';
    }
}

/**
 * Initialize Dashboard
 * DSA: O(1) initialization
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 My Analyses Dashboard loaded');
    
    // Wait for Firebase auth to be ready
    const auth = getAuth();
    auth.onAuthStateChanged(async (user) => {
        if (!user) {
            console.log('❌ User not authenticated, redirecting...');
            // Auth check script will handle redirect
            return;
        }
        
        console.log('✅ User authenticated:', user.email);
        
        // Load analyses once auth is confirmed
        await loadAnalyses();
    });
});

/**
 * Load all analyses from Firestore
 * DSA CONCEPT: Database query with O(log n + k) complexity
 * Then builds AVL Tree for O(log n) search operations
 */
async function loadAnalyses() {
    try {
        console.log('📥 Loading analyses...');
        
        const loadingEl = document.getElementById('loadingAnalyses');
        const emptyEl = document.getElementById('emptyState');
        const gridEl = document.getElementById('analysesGrid');
        
        if (loadingEl) loadingEl.style.display = 'block';
        if (emptyEl) emptyEl.style.display = 'none';
        if (gridEl) gridEl.innerHTML = '';
        
        // Fetch from Firestore
        allAnalyses = await getUserAnalyses();
        
        console.log('📊 Retrieved', allAnalyses.length, 'saved analyses');
        
        if (allAnalyses.length > 0) {
            console.log('First analysis data:', allAnalyses[0]);
            
            // Initialize Advanced Filter with AVL Tree
            console.log('🌲 Initializing AVL Tree and Advanced Filter...');
            advancedFilter = new AdvancedFilter();
            advancedFilter.initialize(allAnalyses);
            console.log('✅ Advanced Filter initialized successfully');
            
            filteredAnalyses = [...allAnalyses];
            
            updateStats();
            sortAnalyses();
            
            if (loadingEl) loadingEl.style.display = 'none';
        } else {
            console.log('� No analyses found');
            if (loadingEl) loadingEl.style.display = 'none';
            if (emptyEl) emptyEl.style.display = 'flex';
        }
        
        console.log('✅ Dashboard rendered successfully');
        
    } catch (error) {
        console.error('❌ Error loading analyses:', error);
        console.error('Error stack:', error.stack);
        
        const loadingEl = document.getElementById('loadingAnalyses');
        if (loadingEl) {
            loadingEl.innerHTML = `
                <p style="color: #ef4444;">Error loading analyses. Please refresh the page.</p>
                <p style="color: #666; font-size: 0.9em;">${error.message}</p>
            `;
        }
    }
}

/**
 * Update statistics cards
 * DSA CONCEPT: Array reduction - O(n) time complexity
 */
function updateStats() {
    const totalEl = document.getElementById('totalAnalyses');
    const trustworthyEl = document.getElementById('trustworthyCount');
    const suspiciousEl = document.getElementById('suspiciousCount');
    const avgScoreEl = document.getElementById('avgTrustScore');
    
    // Total count
    totalEl.textContent = allAnalyses.length;
    
    // Count by verdict
    const trustworthy = allAnalyses.filter(a => a.verdict === 'TRUSTWORTHY').length;
    const suspicious = allAnalyses.filter(a => a.verdict === 'SUSPICIOUS' || a.verdict === 'UNRELIABLE').length;
    
    trustworthyEl.textContent = trustworthy;
    suspiciousEl.textContent = suspicious;
    
    // Average trust score
    if (allAnalyses.length > 0) {
        const avgScore = allAnalyses.reduce((sum, a) => sum + (a.trustScore || 0), 0) / allAnalyses.length;
        avgScoreEl.textContent = Math.round(avgScore);
    } else {
        avgScoreEl.textContent = '0';
    }
}

/**
 * Render analyses grid
 * DSA CONCEPT: Array iteration - O(n) where n = number of analyses
 */
function renderAnalyses() {
    const gridEl = document.getElementById('analysesGrid');
    gridEl.innerHTML = '';
    
    if (filteredAnalyses.length === 0) {
        gridEl.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <h3>No results found</h3>
                <p>Try adjusting your filters or search terms</p>
            </div>
        `;
        return;
    }
    
    // Render each analysis card
    filteredAnalyses.forEach(analysis => {
        const card = createAnalysisCard(analysis);
        gridEl.appendChild(card);
    });
}

/**
 * Create analysis card element
 * DSA CONCEPT: DOM element creation - O(1)
 */
function createAnalysisCard(analysis) {
    const card = document.createElement('div');
    card.className = 'analysis-card';
    
    // Get verdict styling
    const verdictClass = getVerdictClass(analysis.verdict);
    const verdictIcon = getVerdictIcon(analysis.verdict);
    
    // Format date
    const date = formatDate(analysis.createdAt || analysis.timestamp);
    
    // Trust score color
    const scoreClass = getTrustScoreClass(analysis.trustScore);
    
    card.innerHTML = `
        <div class="card-header">
            <div class="product-info">
                ${analysis.productImage ? `<img src="${analysis.productImage}" alt="${analysis.productName}" class="product-thumbnail">` : '<div class="product-thumbnail-placeholder">📦</div>'}
                <div class="product-details">
                    <h3 class="product-name" title="${analysis.productName}">${truncateText(analysis.productName, 50)}</h3>
                    <p class="product-platform">${analysis.productPlatform || 'Unknown'}</p>
                </div>
            </div>
        </div>
        
        <div class="card-body">
            <div class="trust-score-display ${scoreClass}">
                <div class="score-circle">
                    <svg class="score-ring" viewBox="0 0 100 100">
                        <circle class="score-ring-bg" cx="50" cy="50" r="40"></circle>
                        <circle class="score-ring-fill" cx="50" cy="50" r="40" 
                            style="stroke-dasharray: ${2 * Math.PI * 40}; stroke-dashoffset: ${2 * Math.PI * 40 * (1 - analysis.trustScore / 100)}"></circle>
                    </svg>
                    <div class="score-value">${analysis.trustScore}</div>
                </div>
                <div class="score-label">Trust Score</div>
            </div>
            
            <div class="card-stats">
                <div class="stat-item">
                    <span class="stat-label">Total Reviews</span>
                    <span class="stat-number">${analysis.totalReviews || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Authentic</span>
                    <span class="stat-number authentic">${analysis.authenticReviews || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Suspicious</span>
                    <span class="stat-number suspicious">${analysis.suspiciousReviews || 0}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">Fake</span>
                    <span class="stat-number fake">${analysis.fakeReviews || 0}</span>
                </div>
            </div>
            
            <div class="verdict-badge ${verdictClass}">
                <span>${verdictIcon}</span>
                <span>${analysis.verdict || 'Unknown'}</span>
            </div>
        </div>
        
        <div class="card-footer">
            <div class="card-date">
                <span>📅</span>
                <span>${date}</span>
            </div>
            <div class="card-actions">
                <button class="btn-icon" onclick="viewDetails('${analysis.id}')" title="View Details">
                    <span>👁️</span>
                </button>
                <button class="btn-icon" onclick="openProductUrl('${analysis.productUrl}')" title="Open Product">
                    <span>🔗</span>
                </button>
                <button class="btn-icon btn-danger" onclick="deleteAnalysis('${analysis.id}')" title="Delete">
                    <span>🗑️</span>
                </button>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * Sort analyses
 * DSA CONCEPT: Comparison-based sorting - O(n log n)
 */
function sortAnalyses() {
    const sortValue = document.getElementById('sortFilter').value;
    
    switch(sortValue) {
        case 'newest':
            filteredAnalyses.sort((a, b) => {
                const dateA = new Date(a.createdAt || a.timestamp?.toDate?.() || 0);
                const dateB = new Date(b.createdAt || b.timestamp?.toDate?.() || 0);
                return dateB - dateA;
            });
            break;
        case 'oldest':
            filteredAnalyses.sort((a, b) => {
                const dateA = new Date(a.createdAt || a.timestamp?.toDate?.() || 0);
                const dateB = new Date(b.createdAt || b.timestamp?.toDate?.() || 0);
                return dateA - dateB;
            });
            break;
        case 'highest':
            filteredAnalyses.sort((a, b) => (b.trustScore || 0) - (a.trustScore || 0));
            break;
        case 'lowest':
            filteredAnalyses.sort((a, b) => (a.trustScore || 0) - (b.trustScore || 0));
            break;
    }
    
    renderAnalyses();
}

/**
 * Filter analyses using AVL Tree and Sliding Window
 * DSA CONCEPT: 
 * - AVL Tree search: O(log n + k)
 * - Sliding Window search: O(n)
 * - Combined: O(log n + k + m) where k = tree results, m = window search
 */
function filterAnalyses() {
    console.log('🔍 Starting advanced filter...');
    
    const verdictValue = document.getElementById('verdictFilter').value;
    const searchValue = document.getElementById('searchInput').value.trim();
    
    if (!advancedFilter) {
        console.warn('⚠️ Advanced filter not initialized, using simple filter');
        // Fallback to simple filter
        filteredAnalyses = [...allAnalyses];
        
        if (verdictValue !== 'all') {
            filteredAnalyses = filteredAnalyses.filter(a => a.verdict === verdictValue);
        }
        
        if (searchValue) {
            filteredAnalyses = filteredAnalyses.filter(a => 
                (a.productName || '').toLowerCase().includes(searchValue.toLowerCase()) ||
                (a.productPlatform || '').toLowerCase().includes(searchValue.toLowerCase())
            );
        }
    } else {
        // Use Advanced Filter with AVL Tree and Sliding Window
        console.log('🚀 Using AVL Tree + Sliding Window search');
        
        const filterOptions = {
            verdict: verdictValue,
            searchQuery: searchValue,
            minTrustScore: undefined,
            maxTrustScore: undefined
        };
        
        // Get trust score range from UI if available
        const minScoreInput = document.getElementById('minTrustScore');
        const maxScoreInput = document.getElementById('maxTrustScore');
        
        if (minScoreInput && minScoreInput.value) {
            filterOptions.minTrustScore = parseInt(minScoreInput.value);
        }
        if (maxScoreInput && maxScoreInput.value) {
            filterOptions.maxTrustScore = parseInt(maxScoreInput.value);
        }
        
        // Apply advanced filter
        filteredAnalyses = advancedFilter.advancedFilter(filterOptions);
        
        console.log(`✅ Advanced filter complete: ${filteredAnalyses.length} results`);
    }
    
    // Update stats and re-render
    updateStats();
    sortAnalyses();
}

/**
 * Search analyses using Sliding Window
 * DSA CONCEPT: Sliding Window pattern matching - O(n)
 * More efficient than naive substring search
 */
function searchAnalyses() {
    filterAnalyses();
}

/**
 * View analysis details
 */
function viewDetails(analysisId) {
    const analysis = allAnalyses.find(a => a.id === analysisId);
    if (!analysis) return;
    
    const modal = document.getElementById('detailsModal');
    const content = document.getElementById('detailsContent');
    
    content.innerHTML = `
        <div class="details-section">
            <h4>Product Information</h4>
            <div class="details-grid">
                <div class="detail-item">
                    <span class="detail-label">Product Name:</span>
                    <span class="detail-value">${analysis.productName}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Platform:</span>
                    <span class="detail-value">${analysis.productPlatform || 'Unknown'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Price:</span>
                    <span class="detail-value">${analysis.productPrice || 'N/A'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Rating:</span>
                    <span class="detail-value">${analysis.productRating || 'N/A'} ⭐</span>
                </div>
            </div>
        </div>
        
        <div class="details-section">
            <h4>Analysis Results</h4>
            <div class="details-grid">
                <div class="detail-item">
                    <span class="detail-label">Trust Score:</span>
                    <span class="detail-value"><strong>${analysis.trustScore}/100</strong></span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Verdict:</span>
                    <span class="detail-value verdict-badge ${getVerdictClass(analysis.verdict)}">${analysis.verdict}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Confidence:</span>
                    <span class="detail-value">${analysis.confidenceLevel || 'N/A'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Gemini AI:</span>
                    <span class="detail-value">${analysis.geminiPowered ? '✅ Yes' : '❌ No'}</span>
                </div>
            </div>
        </div>
        
        <div class="details-section">
            <h4>Review Analysis</h4>
            <div class="review-breakdown">
                <div class="breakdown-bar">
                    <div class="bar-segment authentic" style="width: ${analysis.reviewDistribution?.authenticPercentage || 0}%">${analysis.reviewDistribution?.authenticPercentage || 0}%</div>
                    <div class="bar-segment suspicious" style="width: ${analysis.reviewDistribution?.suspiciousPercentage || 0}%">${analysis.reviewDistribution?.suspiciousPercentage || 0}%</div>
                    <div class="bar-segment fake" style="width: ${analysis.reviewDistribution?.fakePercentage || 0}%">${analysis.reviewDistribution?.fakePercentage || 0}%</div>
                </div>
                <div class="breakdown-legend">
                    <div class="legend-item"><span class="legend-color authentic"></span> Authentic (${analysis.authenticReviews || 0})</div>
                    <div class="legend-item"><span class="legend-color suspicious"></span> Suspicious (${analysis.suspiciousReviews || 0})</div>
                    <div class="legend-item"><span class="legend-color fake"></span> Fake (${analysis.fakeReviews || 0})</div>
                </div>
            </div>
        </div>
        
        ${analysis.keyInsights && analysis.keyInsights.length > 0 ? `
        <div class="details-section">
            <h4>Key Insights</h4>
            <ul class="insights-list">
                ${analysis.keyInsights.map(insight => `<li>💡 ${insight}</li>`).join('')}
            </ul>
        </div>
        ` : ''}
        
        ${analysis.recommendations && analysis.recommendations.length > 0 ? `
        <div class="details-section">
            <h4>Recommendations</h4>
            <ul class="insights-list">
                ${analysis.recommendations.map(rec => `<li>✅ ${rec}</li>`).join('')}
            </ul>
        </div>
        ` : ''}
        
        <div class="details-actions">
            <button class="btn-primary" onclick="openProductUrl('${analysis.productUrl}')">
                🔗 View Product
            </button>
            <button class="btn-secondary" onclick="closeDetailsModal()">
                Close
            </button>
        </div>
    `;
    
    modal.style.display = 'flex';
}

/**
 * Close details modal
 */
function closeDetailsModal() {
    document.getElementById('detailsModal').style.display = 'none';
}

/**
 * Open product URL in new tab
 */
function openProductUrl(url) {
    if (url) {
        window.open(url, '_blank');
    }
}

/**
 * Delete analysis
 */
function deleteAnalysis(analysisId) {
    analysisToDelete = analysisId;
    document.getElementById('deleteModal').style.display = 'flex';
}

/**
 * Close delete modal
 */
function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
    analysisToDelete = null;
}

/**
 * Confirm delete
 */
async function confirmDelete() {
    if (!analysisToDelete) return;
    
    try {
        console.log('🗑️ Deleting analysis:', analysisToDelete);
        
        // Delete from Firestore
        const db = firebase.firestore();
        await db.collection('analyses').doc(analysisToDelete).delete();
        
        console.log('✅ Analysis deleted');
        
        closeDeleteModal();
        showNotification('Analysis deleted successfully', 'success');
        
        // Reload analyses
        await loadAnalyses();
        
    } catch (error) {
        console.error('❌ Error deleting analysis:', error);
        showNotification('Error deleting analysis: ' + error.message, 'error');
    }
}

/**
 * Helper: Get verdict class
 */
function getVerdictClass(verdict) {
    switch(verdict) {
        case 'TRUSTWORTHY': return 'verdict-trustworthy';
        case 'SUSPICIOUS': return 'verdict-suspicious';
        case 'UNRELIABLE': return 'verdict-unreliable';
        default: return 'verdict-unknown';
    }
}

/**
 * Helper: Get verdict icon
 */
function getVerdictIcon(verdict) {
    switch(verdict) {
        case 'TRUSTWORTHY': return '✅';
        case 'SUSPICIOUS': return '⚠️';
        case 'UNRELIABLE': return '❌';
        default: return '❓';
    }
}

/**
 * Helper: Get trust score class
 */
function getTrustScoreClass(score) {
    if (score >= 70) return 'score-high';
    if (score >= 40) return 'score-medium';
    return 'score-low';
}

/**
 * Helper: Format date
 */
function formatDate(timestamp) {
    if (!timestamp) return 'Unknown date';
    
    let date;
    if (timestamp.toDate) {
        date = timestamp.toDate();
    } else if (typeof timestamp === 'string') {
        date = new Date(timestamp);
    } else {
        date = timestamp;
    }
    
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
}

/**
 * Helper: Truncate text
 */
function truncateText(text, maxLength) {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

/**
 * Show notification
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}
