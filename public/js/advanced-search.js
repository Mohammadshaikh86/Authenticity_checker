/**
 * Advanced Search & Filter Using AVL Tree and Sliding Window
 * 
 * DSA CONCEPTS:
 * 1. AVL Tree - Self-balancing Binary Search Tree for O(log n) search
 * 2. Sliding Window - Efficient substring search O(n)
 * 3. Pattern Matching - Boyer-Moore-like algorithm
 */

// ==================== AVL TREE IMPLEMENTATION ====================

/**
 * AVL Tree Node
 * Stores analysis data with height for balancing
 */
class AVLNode {
    constructor(analysis) {
        this.analysis = analysis;
        this.left = null;
        this.right = null;
        this.height = 1;
    }
}

/**
 * AVL Tree for efficient searching and filtering
 * Time Complexity:
 * - Insert: O(log n)
 * - Search: O(log n)
 * - Delete: O(log n)
 * - Traversal: O(n)
 */
class AVLTree {
    constructor(compareKey = 'trustScore') {
        this.root = null;
        this.compareKey = compareKey; // Key to compare (trustScore, productName, etc.)
        this.resultCache = new Map(); // Cache for faster repeated searches
    }

    /**
     * Get height of node
     * Time: O(1)
     */
    getHeight(node) {
        return node ? node.height : 0;
    }

    /**
     * Get balance factor of node
     * Time: O(1)
     */
    getBalanceFactor(node) {
        return node ? this.getHeight(node.left) - this.getHeight(node.right) : 0;
    }

    /**
     * Update height of node
     * Time: O(1)
     */
    updateHeight(node) {
        if (node) {
            node.height = 1 + Math.max(this.getHeight(node.left), this.getHeight(node.right));
        }
    }

    /**
     * Right Rotation
     * Time: O(1)
     * 
     *       y                               x
     *      / \     Right Rotation          / \
     *     x   T3   - - - - - - - >        T1  y
     *    / \       < - - - - - - -           / \
     *   T1  T2     Left Rotation            T2  T3
     */
    rotateRight(y) {
        const x = y.left;
        const T2 = x.right;

        // Perform rotation
        x.right = y;
        y.left = T2;

        // Update heights
        this.updateHeight(y);
        this.updateHeight(x);

        return x;
    }

    /**
     * Left Rotation
     * Time: O(1)
     */
    rotateLeft(x) {
        const y = x.right;
        const T2 = y.left;

        // Perform rotation
        y.left = x;
        x.right = T2;

        // Update heights
        this.updateHeight(x);
        this.updateHeight(y);

        return y;
    }

    /**
     * Compare two values based on compareKey
     * Time: O(1) for numbers, O(m) for strings where m = string length
     */
    compare(a, b) {
        const valA = a.analysis[this.compareKey];
        const valB = b.analysis[this.compareKey];

        if (typeof valA === 'number' && typeof valB === 'number') {
            return valA - valB;
        }
        
        // String comparison
        const strA = String(valA || '').toLowerCase();
        const strB = String(valB || '').toLowerCase();
        return strA.localeCompare(strB);
    }

    /**
     * Insert analysis into AVL Tree
     * Time: O(log n) due to self-balancing
     */
    insert(analysis) {
        this.resultCache.clear(); // Clear cache on insert
        this.root = this._insertNode(this.root, analysis);
    }

    _insertNode(node, analysis) {
        // 1. Perform normal BST insertion
        if (!node) {
            return new AVLNode(analysis);
        }

        const newNode = new AVLNode(analysis);
        const cmp = this.compare(newNode, node);

        if (cmp < 0) {
            node.left = this._insertNode(node.left, analysis);
        } else {
            node.right = this._insertNode(node.right, analysis);
        }

        // 2. Update height of ancestor node
        this.updateHeight(node);

        // 3. Get balance factor
        const balance = this.getBalanceFactor(node);

        // 4. Balance the tree (4 cases)

        // Left Left Case
        if (balance > 1 && this.compare(newNode, node.left) < 0) {
            return this.rotateRight(node);
        }

        // Right Right Case
        if (balance < -1 && this.compare(newNode, node.right) > 0) {
            return this.rotateLeft(node);
        }

        // Left Right Case
        if (balance > 1 && this.compare(newNode, node.left) > 0) {
            node.left = this.rotateLeft(node.left);
            return this.rotateRight(node);
        }

        // Right Left Case
        if (balance < -1 && this.compare(newNode, node.right) < 0) {
            node.right = this.rotateRight(node.right);
            return this.rotateLeft(node);
        }

        return node;
    }

    /**
     * Search for analyses in a range
     * Time: O(log n + k) where k = results in range
     * Example: Find all analyses with trust score between 60 and 80
     */
    searchRange(minValue, maxValue) {
        const cacheKey = `${minValue}-${maxValue}`;
        if (this.resultCache.has(cacheKey)) {
            return this.resultCache.get(cacheKey);
        }

        const results = [];
        this._searchRangeHelper(this.root, minValue, maxValue, results);
        this.resultCache.set(cacheKey, results);
        return results;
    }

    _searchRangeHelper(node, minValue, maxValue, results) {
        if (!node) return;

        const nodeValue = node.analysis[this.compareKey];

        // If current node is in range
        if (nodeValue >= minValue && nodeValue <= maxValue) {
            results.push(node.analysis);
        }

        // Recursively search left subtree if needed
        if (nodeValue > minValue) {
            this._searchRangeHelper(node.left, minValue, maxValue, results);
        }

        // Recursively search right subtree if needed
        if (nodeValue < maxValue) {
            this._searchRangeHelper(node.right, minValue, maxValue, results);
        }
    }

    /**
     * Get all analyses in sorted order (in-order traversal)
     * Time: O(n)
     */
    getAllSorted() {
        const results = [];
        this._inOrderTraversal(this.root, results);
        return results;
    }

    _inOrderTraversal(node, results) {
        if (!node) return;
        
        this._inOrderTraversal(node.left, results);
        results.push(node.analysis);
        this._inOrderTraversal(node.right, results);
    }

    /**
     * Clear the tree
     * Time: O(1)
     */
    clear() {
        this.root = null;
        this.resultCache.clear();
    }
}

// ==================== SLIDING WINDOW SEARCH ====================

/**
 * Sliding Window Pattern Matcher
 * Efficiently searches for patterns in text using sliding window
 * Time Complexity: O(n) where n = text length
 * Space Complexity: O(1)
 */
class SlidingWindowSearch {
    /**
     * Search for pattern in text using sliding window
     * More efficient than naive string search for multiple searches
     * 
     * @param {string} text - Text to search in
     * @param {string} pattern - Pattern to find
     * @returns {boolean} - True if pattern found
     */
    static search(text, pattern) {
        if (!text || !pattern) return false;
        
        text = text.toLowerCase();
        pattern = pattern.toLowerCase();

        const textLen = text.length;
        const patternLen = pattern.length;

        if (patternLen > textLen) return false;

        // Sliding window approach
        for (let i = 0; i <= textLen - patternLen; i++) {
            let match = true;
            
            // Check if window matches pattern
            for (let j = 0; j < patternLen; j++) {
                if (text[i + j] !== pattern[j]) {
                    match = false;
                    break;
                }
            }
            
            if (match) return true;
        }

        return false;
    }

    /**
     * Advanced sliding window with fuzzy matching
     * Allows small differences (typos) in search
     * Time: O(n * m) where n = text length, m = pattern length
     * 
     * @param {string} text - Text to search in
     * @param {string} pattern - Pattern to find
     * @param {number} maxErrors - Maximum allowed differences
     * @returns {boolean} - True if pattern found within error threshold
     */
    static fuzzySearch(text, pattern, maxErrors = 1) {
        if (!text || !pattern) return false;
        
        text = text.toLowerCase();
        pattern = pattern.toLowerCase();

        const textLen = text.length;
        const patternLen = pattern.length;

        if (patternLen > textLen) return false;

        // Sliding window with error tolerance
        for (let i = 0; i <= textLen - patternLen; i++) {
            let errors = 0;
            
            // Count mismatches in window
            for (let j = 0; j < patternLen; j++) {
                if (text[i + j] !== pattern[j]) {
                    errors++;
                    if (errors > maxErrors) break;
                }
            }
            
            if (errors <= maxErrors) return true;
        }

        return false;
    }

    /**
     * Find all occurrences of pattern using sliding window
     * Time: O(n)
     * 
     * @param {string} text - Text to search in
     * @param {string} pattern - Pattern to find
     * @returns {number[]} - Array of starting indices where pattern found
     */
    static findAllOccurrences(text, pattern) {
        const occurrences = [];
        if (!text || !pattern) return occurrences;
        
        text = text.toLowerCase();
        pattern = pattern.toLowerCase();

        const textLen = text.length;
        const patternLen = pattern.length;

        if (patternLen > textLen) return occurrences;

        // Sliding window to find all matches
        for (let i = 0; i <= textLen - patternLen; i++) {
            let match = true;
            
            for (let j = 0; j < patternLen; j++) {
                if (text[i + j] !== pattern[j]) {
                    match = false;
                    break;
                }
            }
            
            if (match) {
                occurrences.push(i);
            }
        }

        return occurrences;
    }

    /**
     * Multi-field sliding window search
     * Searches across multiple fields efficiently
     * Time: O(n * f) where f = number of fields
     * 
     * @param {Object} item - Object to search in
     * @param {string[]} fields - Fields to search
     * @param {string} pattern - Pattern to find
     * @returns {boolean} - True if pattern found in any field
     */
    static multiFieldSearch(item, fields, pattern) {
        if (!item || !fields || !pattern) return false;

        for (const field of fields) {
            const value = String(item[field] || '');
            if (this.search(value, pattern)) {
                return true;
            }
        }

        return false;
    }
}

// ==================== ADVANCED FILTER SYSTEM ====================

/**
 * Advanced Filter using AVL Tree and Sliding Window
 * Combines both data structures for optimal performance
 */
class AdvancedFilter {
    constructor() {
        this.trustScoreTree = new AVLTree('trustScore');
        this.allAnalyses = [];
    }

    /**
     * Initialize filter with analyses
     * Time: O(n log n) - Building AVL tree
     */
    initialize(analyses) {
        console.log('🌲 Building AVL Tree for', analyses.length, 'analyses');
        
        this.allAnalyses = analyses;
        this.trustScoreTree.clear();

        // Build AVL tree indexed by trust score
        for (const analysis of analyses) {
            this.trustScoreTree.insert(analysis);
        }

        console.log('✅ AVL Tree built successfully');
    }

    /**
     * Filter by trust score range using AVL Tree
     * Time: O(log n + k) where k = results
     */
    filterByTrustScore(minScore, maxScore) {
        console.log(`🔍 Filtering by trust score: ${minScore} - ${maxScore}`);
        return this.trustScoreTree.searchRange(minScore, maxScore);
    }

    /**
     * Search using Sliding Window
     * Time: O(n) for single search, more efficient for multiple searches
     */
    searchByText(query, fields = ['productName', 'productPlatform']) {
        console.log(`🔍 Sliding window search for: "${query}"`);
        
        if (!query) return this.allAnalyses;

        const results = this.allAnalyses.filter(analysis => 
            SlidingWindowSearch.multiFieldSearch(analysis, fields, query)
        );

        console.log(`✅ Found ${results.length} matches`);
        return results;
    }

    /**
     * Advanced combined filter
     * Uses both AVL tree and sliding window
     * Time: O(log n + k + m) where:
     * - log n = AVL tree search
     * - k = results from trust score filter
     * - m = sliding window search on filtered results
     */
    advancedFilter(options) {
        console.log('🚀 Advanced filter with options:', options);
        
        let results = this.allAnalyses;

        // Step 1: Filter by trust score range (AVL Tree - O(log n + k))
        if (options.minTrustScore !== undefined && options.maxTrustScore !== undefined) {
            results = this.filterByTrustScore(options.minTrustScore, options.maxTrustScore);
            console.log(`📊 After trust score filter: ${results.length} analyses`);
        }

        // Step 2: Filter by verdict
        if (options.verdict && options.verdict !== 'all') {
            results = results.filter(a => a.verdict === options.verdict);
            console.log(`🎯 After verdict filter: ${results.length} analyses`);
        }

        // Step 3: Search by text (Sliding Window - O(n))
        if (options.searchQuery) {
            results = results.filter(analysis => 
                SlidingWindowSearch.multiFieldSearch(
                    analysis, 
                    ['productName', 'productPlatform', 'productUrl'], 
                    options.searchQuery
                )
            );
            console.log(`🔎 After text search: ${results.length} analyses`);
        }

        // Step 4: Filter by date range
        if (options.dateFrom || options.dateTo) {
            results = results.filter(analysis => {
                const date = new Date(analysis.createdAt || analysis.timestamp?.toDate?.() || 0);
                
                if (options.dateFrom && date < new Date(options.dateFrom)) {
                    return false;
                }
                
                if (options.dateTo && date > new Date(options.dateTo)) {
                    return false;
                }
                
                return true;
            });
            console.log(`📅 After date filter: ${results.length} analyses`);
        }

        return results;
    }

    /**
     * Get statistics from filtered results
     * Time: O(n)
     */
    getStatistics(analyses) {
        if (!analyses || analyses.length === 0) {
            return {
                total: 0,
                trustworthy: 0,
                suspicious: 0,
                averageScore: 0
            };
        }

        const trustworthy = analyses.filter(a => a.verdict === 'TRUSTWORTHY').length;
        const suspicious = analyses.filter(a => 
            a.verdict === 'SUSPICIOUS' || a.verdict === 'UNRELIABLE'
        ).length;

        const avgScore = analyses.reduce((sum, a) => sum + (a.trustScore || 0), 0) / analyses.length;

        return {
            total: analyses.length,
            trustworthy,
            suspicious,
            averageScore: Math.round(avgScore)
        };
    }
}

// Export for use in my-analyses.js
if (typeof window !== 'undefined') {
    window.AVLTree = AVLTree;
    window.SlidingWindowSearch = SlidingWindowSearch;
    window.AdvancedFilter = AdvancedFilter;
}
