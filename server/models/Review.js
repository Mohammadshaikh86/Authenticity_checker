const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    reviewText: {
        type: String,
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 2000
    },
    reviewerName: {
        type: String,
        trim: true,
        default: 'Anonymous'
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    authenticityScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100
    },
    analysis: {
        sentiment: {
            score: Number,
            label: String,
            magnitude: Number
        },
        languageQuality: {
            score: Number,
            assessment: String
        },
        lengthAnalysis: {
            wordCount: Number,
            characterCount: Number,
            category: String
        },
        spamIndicators: [{
            type: String,
            severity: String,
            description: String
        }],
        grammarScore: Number,
        readabilityScore: Number,
        uniquenessScore: Number
    },
    nlpMetrics: {
        subjectivity: Number,
        polarity: Number,
        emotionalIntensity: Number,
        formalityScore: Number,
        complexityScore: Number
    },
    metadata: {
        ipAddress: String,
        userAgent: String,
        submissionTime: {
            type: Date,
            default: Date.now
        },
        processingTime: Number,
        version: {
            type: String,
            default: '1.0'
        }
    },
    flags: {
        isVerified: {
            type: Boolean,
            default: false
        },
        needsReview: {
            type: Boolean,
            default: false
        },
        isFlagged: {
            type: Boolean,
            default: false
        }
    },
    explanation: {
        type: String,
        required: true
    }
}, {
    timestamps: true,
    collection: 'reviews'
});

// Indexes for better query performance
reviewSchema.index({ productId: 1, createdAt: -1 });
reviewSchema.index({ authenticityScore: 1 });
reviewSchema.index({ 'metadata.submissionTime': -1 });
reviewSchema.index({ 'flags.needsReview': 1 });

// Virtual for timestamp compatibility
reviewSchema.virtual('timestamp').get(function() {
    return this.createdAt || this.metadata.submissionTime;
});

// Instance method to determine authenticity status
reviewSchema.methods.getAuthenticityStatus = function() {
    if (this.authenticityScore >= 70) {
        return { text: 'Authentic', class: 'authentic', color: '#27ae60' };
    } else if (this.authenticityScore >= 30) {
        return { text: 'Suspicious', class: 'suspicious', color: '#f39c12' };
    } else {
        return { text: 'Likely Fake', class: 'fake', color: '#e74c3c' };
    }
};

// Static method to get analytics
reviewSchema.statics.getAnalytics = async function() {
    const totalReviews = await this.countDocuments();
    const authenticReviews = await this.countDocuments({ authenticityScore: { $gte: 70 } });
    const suspiciousReviews = await this.countDocuments({ 
        authenticityScore: { $gte: 30, $lt: 70 } 
    });
    const fakeReviews = await this.countDocuments({ authenticityScore: { $lt: 30 } });
    
    const avgScore = await this.aggregate([
        { $group: { _id: null, avgScore: { $avg: '$authenticityScore' } } }
    ]);
    
    return {
        totalReviews,
        authenticReviews,
        suspiciousReviews,
        fakeReviews,
        averageAuthenticityScore: avgScore[0]?.avgScore || 0
    };
};

// Static method to get product statistics
reviewSchema.statics.getProductStats = async function(productId) {
    const reviews = await this.find({ productId }).select('authenticityScore rating');
    
    if (reviews.length === 0) {
        return null;
    }
    
    const avgAuthenticity = reviews.reduce((sum, r) => sum + r.authenticityScore, 0) / reviews.length;
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    return {
        totalReviews: reviews.length,
        averageAuthenticityScore: Math.round(avgAuthenticity * 100) / 100,
        averageRating: Math.round(avgRating * 100) / 100,
        authentic: reviews.filter(r => r.authenticityScore >= 70).length,
        suspicious: reviews.filter(r => r.authenticityScore >= 30 && r.authenticityScore < 70).length,
        fake: reviews.filter(r => r.authenticityScore < 30).length
    };
};

// Pre-save middleware to set flags based on score
reviewSchema.pre('save', function(next) {
    // Flag for review if score is borderline
    if (this.authenticityScore >= 25 && this.authenticityScore <= 75) {
        this.flags.needsReview = true;
    }
    
    // Flag as potentially fake if score is very low
    if (this.authenticityScore < 30) {
        this.flags.isFlagged = true;
    }
    
    next();
});

// Transform output to include virtual fields
reviewSchema.set('toJSON', {
    virtuals: true,
    transform: function(doc, ret) {
        // Remove internal fields
        delete ret.__v;
        delete ret.metadata.ipAddress; // Don't expose IP in API responses
        return ret;
    }
});

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;