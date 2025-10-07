const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const nlpAnalyzer = require('../nlp/analyzer');

// GET /api/reviews - Get all reviews with optional filtering
router.get('/', async (req, res) => {
    try {
        const {
            productId,
            minScore,
            maxScore,
            page = 1,
            limit = 10,
            sort = '-createdAt'
        } = req.query;
        
        // Build filter object
        const filter = {};
        if (productId) filter.productId = productId;
        if (minScore !== undefined) filter.authenticityScore = { $gte: parseInt(minScore) };
        if (maxScore !== undefined) {
            filter.authenticityScore = { ...filter.authenticityScore, $lte: parseInt(maxScore) };
        }
        
        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        // Execute query
        const reviews = await Review.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit))
            .lean();
        
        // Get total count for pagination
        const total = await Review.countDocuments(filter);
        
        res.json({
            reviews,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET /api/reviews/:id - Get specific review
router.get('/:id', async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        res.json(review);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/reviews - Submit new review for analysis
router.post('/', async (req, res) => {
    try {
        const { productId, reviewText, reviewerName, rating } = req.body;
        
        // Validate required fields
        if (!productId || !reviewText || !rating) {
            return res.status(400).json({ 
                error: 'Missing required fields: productId, reviewText, rating' 
            });
        }
        
        // Validate rating range
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ 
                error: 'Rating must be between 1 and 5' 
            });
        }
        
        // Validate review text length
        if (reviewText.length < 10) {
            return res.status(400).json({ 
                error: 'Review text must be at least 10 characters long' 
            });
        }
        
        if (reviewText.length > 2000) {
            return res.status(400).json({ 
                error: 'Review text must be less than 2000 characters' 
            });
        }
        
        console.log('🔍 Analyzing review for product:', productId);
        
        // Perform NLP analysis
        const startTime = Date.now();
        const analysisResult = await nlpAnalyzer.analyzeReview({
            productId,
            reviewText,
            reviewerName: reviewerName || 'Anonymous',
            rating
        });
        const processingTime = Date.now() - startTime;
        
        console.log('✅ Analysis complete. Score:', analysisResult.authenticityScore);
        
        // Create review document
        const review = new Review({
            productId: productId.trim(),
            reviewText: reviewText.trim(),
            reviewerName: reviewerName?.trim() || 'Anonymous',
            rating: parseInt(rating),
            authenticityScore: analysisResult.authenticityScore,
            analysis: analysisResult.analysis,
            nlpMetrics: analysisResult.nlpMetrics,
            explanation: analysisResult.explanation,
            metadata: {
                ipAddress: req.ip,
                userAgent: req.get('User-Agent'),
                processingTime
            }
        });
        
        // Save to database
        const savedReview = await review.save();
        console.log('💾 Review saved to database with ID:', savedReview._id);
        
        // Return analysis result
        res.status(201).json({
            _id: savedReview._id,
            productId: savedReview.productId,
            reviewText: savedReview.reviewText,
            reviewerName: savedReview.reviewerName,
            rating: savedReview.rating,
            authenticityScore: savedReview.authenticityScore,
            analysis: savedReview.analysis,
            explanation: savedReview.explanation,
            timestamp: savedReview.createdAt
        });
        
    } catch (error) {
        console.error('❌ Error processing review:', error);
        res.status(500).json({ 
            error: 'Failed to process review',
            message: error.message 
        });
    }
});

// GET /api/reviews/product/:productId - Get reviews for specific product
router.get('/product/:productId', async (req, res) => {
    try {
        const { productId } = req.params;
        const { page = 1, limit = 10 } = req.query;
        
        const skip = (parseInt(page) - 1) * parseInt(limit);
        
        const reviews = await Review.find({ productId })
            .sort('-createdAt')
            .skip(skip)
            .limit(parseInt(limit))
            .select('-metadata.ipAddress -metadata.userAgent')
            .lean();
        
        const total = await Review.countDocuments({ productId });
        const stats = await Review.getProductStats(productId);
        
        res.json({
            reviews,
            stats,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE /api/reviews/:id - Delete review (admin only)
router.delete('/:id', async (req, res) => {
    try {
        const review = await Review.findByIdAndDelete(req.params.id);
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        res.json({ message: 'Review deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/reviews/:id/verify - Verify review (admin only)
router.put('/:id/verify', async (req, res) => {
    try {
        const review = await Review.findByIdAndUpdate(
            req.params.id,
            { 
                'flags.isVerified': true,
                'flags.needsReview': false
            },
            { new: true }
        );
        
        if (!review) {
            return res.status(404).json({ error: 'Review not found' });
        }
        
        res.json(review);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;