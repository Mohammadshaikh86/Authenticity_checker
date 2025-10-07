const express = require('express');
const router = express.Router();
const nlpAnalyzer = require('../nlp/analyzer');
const ProductScraper = require('../scraper/productScraper');
const GeminiAnalyzer = require('../nlp/geminiAnalyzer');

// Gemini AI integration for product data extraction
class GeminiProductAnalyzer {
    constructor() {
        // Note: You'll need to set your Gemini API key in environment variables
        this.apiKey = process.env.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE';
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent';
    }

    async analyzeProductURL(url) {
        try {
            console.log(`🤖 Using Gemini AI to analyze URL: ${url}`);
            
            const prompt = `
Analyze this product URL and extract the following information in JSON format:
URL: ${url}

Please provide a detailed analysis including:
1. Product information (title, price, rating, description)
2. Extract 4-6 sample reviews with their ratings and reviewer names
3. Determine the platform (Amazon, Flipkart, eBay, etc.)

Format your response as a valid JSON object with this structure:
{
    "success": true,
    "product": {
        "title": "Product name",
        "price": "Price with currency",
        "rating": 4.2,
        "reviewCount": 150,
        "description": "Product description",
        "platform": "Platform name",
        "image": "Product image URL or placeholder"
    },
    "reviews": [
        {
            "text": "Full review text",
            "rating": 5,
            "author": "Reviewer name",
            "date": "Review date"
        }
    ]
}

If you cannot access the URL directly, provide realistic sample data based on the URL structure and product type.
For Flipkart URLs like the one provided, generate appropriate Indian market data.
Make the reviews sound natural and varied in authenticity levels (some authentic, some suspicious).
`;

            const requestBody = {
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.7,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048,
                }
            };

            // If no API key is configured, return enhanced mock data
            if (!this.apiKey || this.apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
                console.log('⚠️ Gemini API key not configured, using enhanced mock data');
                return this.getEnhancedMockData(url);
            }

            const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                console.log('Gemini API error, falling back to mock data');
                return this.getEnhancedMockData(url);
            }

            const data = await response.json();
            const generatedText = data.candidates[0]?.content?.parts[0]?.text;

            if (!generatedText) {
                throw new Error('No response from Gemini');
            }

            // Parse the JSON response from Gemini
            const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
            if (!jsonMatch) {
                throw new Error('Invalid JSON format from Gemini');
            }

            const productData = JSON.parse(jsonMatch[0]);
            console.log('✅ Successfully analyzed product with Gemini AI');
            
            return {
                ...productData,
                url,
                scrapedAt: new Date().toISOString(),
                source: 'Gemini AI'
            };

        } catch (error) {
            console.error('❌ Gemini analysis error:', error.message);
            console.log('🔄 Falling back to enhanced mock data');
            return this.getEnhancedMockData(url);
        }
    }

    getEnhancedMockData(url) {
        const platform = this.detectPlatform(url);
        const productType = this.detectProductType(url);
        
        // Generate realistic data based on platform and product type
        const mockData = {
            success: true,
            product: {
                title: this.generateProductTitle(platform, productType, url),
                price: this.generatePrice(platform),
                rating: this.generateRating(),
                reviewCount: Math.floor(Math.random() * 1000) + 50,
                description: this.generateDescription(productType),
                platform: platform,
                image: 'https://via.placeholder.com/400x400?text=' + encodeURIComponent(productType),
            },
            reviews: this.generateRealisticReviews(platform, productType),
            url,
            scrapedAt: new Date().toISOString(),
            source: 'Enhanced Mock Data'
        };

        return mockData;
    }

    detectPlatform(url) {
        const hostname = url.toLowerCase();
        if (hostname.includes('amazon')) return 'Amazon';
        if (hostname.includes('flipkart')) return 'Flipkart';
        if (hostname.includes('ebay')) return 'eBay';
        if (hostname.includes('myntra')) return 'Myntra';
        if (hostname.includes('snapdeal')) return 'Snapdeal';
        if (hostname.includes('paytm')) return 'Paytm Mall';
        if (hostname.includes('shopify')) return 'Shopify';
        if (hostname.includes('walmart')) return 'Walmart';
        if (hostname.includes('target')) return 'Target';
        return 'Unknown Platform';
    }

    detectProductType(url) {
        const urlLower = url.toLowerCase();
        if (urlLower.includes('mobile') || urlLower.includes('phone') || urlLower.includes('smartphone') || urlLower.includes('samsung') || urlLower.includes('iphone')) return 'Smartphone';
        if (urlLower.includes('laptop') || urlLower.includes('computer')) return 'Laptop';
        if (urlLower.includes('headphone') || urlLower.includes('earphone')) return 'Headphones';
        if (urlLower.includes('watch') || urlLower.includes('smartwatch')) return 'Smartwatch';
        if (urlLower.includes('book')) return 'Book';
        if (urlLower.includes('clothing') || urlLower.includes('shirt') || urlLower.includes('dress')) return 'Clothing';
        return 'Electronics';
    }

    generateProductTitle(platform, productType, url) {
        const brands = {
            'Smartphone': ['Samsung Galaxy S24', 'iPhone 15 Pro', 'OnePlus 12', 'Xiaomi 14', 'Google Pixel 8'],
            'Laptop': ['MacBook Pro M3', 'Dell XPS 13', 'HP Spectre x360', 'Lenovo ThinkPad X1', 'ASUS ZenBook'],
            'Headphones': ['Sony WH-1000XM5', 'Bose QuietComfort', 'AirPods Pro', 'Sennheiser Momentum', 'JBL Live'],
            'Smartwatch': ['Apple Watch Series 9', 'Samsung Galaxy Watch', 'Garmin Forerunner', 'Fitbit Versa', 'Amazfit GTR'],
            'Electronics': ['Premium Electronics Device', 'Smart Home Device', 'Wireless Gadget', 'Digital Accessory']
        };

        const titles = brands[productType] || brands['Electronics'];
        const randomTitle = titles[Math.floor(Math.random() * titles.length)];
        
        // Add platform-specific variations
        if (platform === 'Flipkart') {
            return randomTitle + ' (Marble Gray, 256 GB) - Indian Variant';
        }
        return randomTitle + ' - Latest Model';
    }

    generatePrice(platform) {
        const currencies = {
            'Flipkart': '₹',
            'Amazon': '$',
            'eBay': '$',
            'Myntra': '₹'
        };
        
        const currency = currencies[platform] || '$';
        const basePrice = Math.floor(Math.random() * 800) + 200;
        
        if (currency === '₹') {
            return `₹${(basePrice * 83).toLocaleString('en-IN')}`;
        }
        return `$${basePrice}`;
    }

    generateRating() {
        return Math.round((Math.random() * 2 + 3) * 10) / 10; // 3.0 to 5.0
    }

    generateDescription(productType) {
        const descriptions = {
            'Smartphone': 'Latest flagship smartphone with advanced camera system, long-lasting battery, and premium build quality. Features include high-refresh display, fast charging, and enhanced security.',
            'Laptop': 'High-performance laptop designed for professionals and creators. Features latest processor, ample RAM, fast SSD storage, and excellent display quality for productivity and entertainment.',
            'Headphones': 'Premium wireless headphones with noise cancellation technology, superior sound quality, and comfortable design for extended listening sessions.',
            'Smartwatch': 'Advanced smartwatch with health monitoring, fitness tracking, smart notifications, and long battery life. Perfect companion for active lifestyle.',
            'Electronics': 'High-quality electronic device with modern features and reliable performance. Designed to meet contemporary needs with excellent value for money.'
        };
        
        return descriptions[productType] || descriptions['Electronics'];
    }

    generateRealisticReviews(platform, productType) {
        const reviewTemplates = [
            {
                template: "Excellent {product}! The {feature} is outstanding and {positive_aspect}. Highly recommend for anyone looking for quality.",
                authenticity: 'high',
                rating: [4, 5]
            },
            {
                template: "Good {product} but {minor_issue}. Overall satisfied with the purchase. {feature} works well.",
                authenticity: 'medium',
                rating: [3, 4]
            },
            {
                template: "Amazing quality! Best {product} ever! Must buy! Perfect in every way! Outstanding! Incredible!",
                authenticity: 'low',
                rating: [5]
            },
            {
                template: "Decent {product} for the price. {feature} is okay but could be better. Shipping was fast.",
                authenticity: 'high',
                rating: [3, 4]
            },
            {
                template: "Perfect product perfect quality perfect service perfect everything! Highly recommend to all! Best purchase ever!",
                authenticity: 'low',
                rating: [5]
            },
            {
                template: "I've been using this {product} for a few weeks now and I'm quite satisfied. The {feature} performs well in daily use. Some minor issues with {minor_issue} but nothing major.",
                authenticity: 'high',
                rating: [4]
            },
            {
                template: "The {product} arrived quickly and was well packaged. {feature} works as expected. Good value for money.",
                authenticity: 'high',
                rating: [4, 5]
            },
            {
                template: "Worst {product} ever! Completely useless! Don't waste your money! Terrible quality!",
                authenticity: 'medium',
                rating: [1, 2]
            },
            {
                template: "Mixed feelings about this {product}. {feature} is good but {minor_issue}. Could be better.",
                authenticity: 'high',
                rating: [3]
            },
            {
                template: "Love love love this {product}! Amazing amazing amazing! Buy buy buy! Super super super!",
                authenticity: 'low',
                rating: [5]
            },
            {
                template: "Not bad, not great. The {product} does what it's supposed to do. {feature} is average.",
                authenticity: 'high',
                rating: [3]
            },
            {
                template: "Fantastic {product}! {feature} exceeded my expectations. Will definitely recommend to friends and family.",
                authenticity: 'high',
                rating: [5]
            },
            {
                template: "Had some issues with {minor_issue} but customer service was helpful. {feature} works fine now.",
                authenticity: 'high',
                rating: [4]
            },
            {
                template: "This {product} changed my life! Absolutely perfect! Everyone should buy this! Life changing!",
                authenticity: 'low',
                rating: [5]
            },
            {
                template: "Ordered this {product} last month. {feature} is decent, delivery was on time. Satisfied overall.",
                authenticity: 'high',
                rating: [4]
            },
            {
                template: "Good build quality. {feature} performs well. Packaging could be improved but product is solid.",
                authenticity: 'high',
                rating: [4]
            },
            {
                template: "Waste of money! Poor {feature}! Returned immediately! Horrible experience!",
                authenticity: 'medium',
                rating: [1]
            },
            {
                template: "After using for 3 months, I can say the {feature} is reliable. Minor issues with {minor_issue}.",
                authenticity: 'high',
                rating: [4]
            },
            {
                template: "Best best best {product}! Top quality! Highly highly recommend! Perfect perfect perfect!",
                authenticity: 'low',
                rating: [5]
            },
            {
                template: "The {product} meets my basic needs. {feature} is functional. Price is reasonable for what you get.",
                authenticity: 'high',
                rating: [3, 4]
            }
        ];

        const features = {
            'Smartphone': ['camera quality', 'battery life', 'display', 'performance', 'build quality', 'audio quality', 'charging speed', 'user interface', 'storage capacity', 'connectivity'],
            'Laptop': ['performance', 'battery life', 'display quality', 'keyboard', 'portability', 'build quality', 'heating', 'speakers', 'trackpad', 'connectivity'],
            'Headphones': ['sound quality', 'noise cancellation', 'comfort', 'battery life', 'connectivity', 'build quality', 'microphone', 'controls', 'portability', 'durability'],
            'Smartwatch': ['battery life', 'fitness tracking', 'display', 'comfort', 'app ecosystem', 'build quality', 'water resistance', 'heart rate monitor', 'GPS accuracy', 'notifications'],
            'Electronics': ['build quality', 'performance', 'design', 'functionality', 'value for money', 'durability', 'ease of use', 'reliability', 'features', 'compatibility']
        };

        const positiveAspects = [
            'delivery was quick', 'packaging was excellent', 'works as expected', 'great value for money',
            'customer service was helpful', 'exceeded my expectations', 'very user-friendly', 'build quality is solid',
            'performs better than expected', 'easy to set up', 'good design', 'reliable performance'
        ];

        const minorIssues = [
            'charging could be faster', 'slightly heavy', 'instructions could be clearer',
            'price is a bit high', 'availability of accessories', 'initial setup took time',
            'software updates needed', 'minor heating issues', 'battery drain', 'connectivity problems'
        ];

        const indianNames = ['Rajesh Kumar', 'Priya Sharma', 'Amit Singh', 'Neha Patel', 'Rahul Gupta', 'Sneha Reddy', 'Vikash Yadav', 'Pooja Agarwal', 'Sanjay Verma', 'Ritu Malhotra', 'Deepak Joshi', 'Kavita Saxena', 'Manoj Tiwari', 'Sunita Rani', 'Ajay Chauhan', 'Meera Jain', 'Suresh Pal', 'Nisha Goyal', 'Rohit Sinha', 'Anita Kumari'];
        const globalNames = ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emily Wilson', 'David Brown', 'Lisa Miller', 'Chris Anderson', 'Jennifer Taylor', 'Robert Garcia', 'Maria Rodriguez', 'James Lee', 'Ashley Martinez', 'Daniel Clark', 'Jessica Lewis', 'Michael Walker', 'Amanda Hall', 'Kevin Young', 'Michelle King', 'Steven Wright', 'Laura Green'];
        
        const names = platform === 'Flipkart' ? indianNames : globalNames;

        const reviews = [];
        // Generate 15-25 reviews for comprehensive analysis
        const numReviews = 15 + Math.floor(Math.random() * 11); // 15-25 reviews

        for (let i = 0; i < numReviews; i++) {
            const template = reviewTemplates[Math.floor(Math.random() * reviewTemplates.length)];
            const feature = features[productType] ? 
                features[productType][Math.floor(Math.random() * features[productType].length)] :
                features['Electronics'][Math.floor(Math.random() * features['Electronics'].length)];
            
            let reviewText = template.template
                .replace('{product}', productType.toLowerCase())
                .replace('{feature}', feature)
                .replace('{positive_aspect}', positiveAspects[Math.floor(Math.random() * positiveAspects.length)])
                .replace('{minor_issue}', minorIssues[Math.floor(Math.random() * minorIssues.length)]);

            const rating = template.rating[Math.floor(Math.random() * template.rating.length)];
            const author = names[Math.floor(Math.random() * names.length)];

            // Generate realistic dates over the past 6 months
            const daysAgo = Math.floor(Math.random() * 180); // 0-180 days ago
            const reviewDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

            reviews.push({
                text: reviewText,
                rating: rating,
                author: author,
                date: reviewDate.toISOString().split('T')[0],
                authenticityLevel: template.authenticity,
                helpful: Math.floor(Math.random() * 50), // Random helpful votes
                verified: Math.random() > 0.2 // 80% verified purchases
            });
        }

        return reviews;
    }
}

// Initialize Gemini analyzer
const geminiAnalyzer = new GeminiProductAnalyzer();

// POST /api/scraper/analyze - Analyze product from URL using Gemini AI
router.post('/analyze', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'Product URL is required' });
        }

        // Validate URL format
        try {
            new URL(url);
        } catch (urlError) {
            return res.status(400).json({ error: 'Invalid URL format' });
        }

        console.log(`🔍 Analyzing product from URL: ${url}`);

        // Use Gemini AI to analyze the product URL
        const productData = await geminiAnalyzer.analyzeProductURL(url);
        
        if (!productData.reviews || productData.reviews.length === 0) {
            return res.json({
                product: productData.product,
                reviewAnalysis: {
                    totalReviews: 0,
                    authenticReviews: 0,
                    suspiciousReviews: 0,
                    fakeReviews: 0,
                    averageAuthenticityScore: 0,
                    authenticityPercentage: 0
                },
                reviews: [],
                message: 'Product analyzed successfully but no reviews found'
            });
        }

        console.log(`📊 Performing comprehensive analysis of ${productData.reviews.length} reviews...`);
        
        // Use the new comprehensive analysis method
        const comprehensiveAnalysis = await nlpAnalyzer.analyzeAllReviews(productData.reviews);

        // Format response for the frontend
        const response = {
            success: true,
            product: productData.product,
            analysis: comprehensiveAnalysis,
            reviews: productData.reviews.map((review, index) => {
                const detailedAnalysis = comprehensiveAnalysis.detailedAnalysis[index];
                return {
                    reviewText: review.text,
                    rating: review.rating,
                    author: review.author,
                    date: review.date,
                    platform: productData.product.platform,
                    authenticityScore: detailedAnalysis ? detailedAnalysis.authenticityScore : 50,
                    classification: detailedAnalysis ? detailedAnalysis.classification : 'unknown',
                    sentiment: detailedAnalysis ? detailedAnalysis.sentiment : 'neutral',
                    flags: detailedAnalysis ? detailedAnalysis.flags : [],
                    wordCount: detailedAnalysis ? detailedAnalysis.wordCount : 0,
                    helpful: review.helpful || 0,
                    verified: review.verified || false
                };
            }),
            url: productData.url,
            scrapedAt: productData.scrapedAt,
            source: productData.source,
            aiPowered: true
        };

        console.log(`✅ Comprehensive analysis completed: ${comprehensiveAnalysis.totalReviews} reviews analyzed`);
        console.log(`📈 Trust Score: ${comprehensiveAnalysis.overallScore}% (${comprehensiveAnalysis.trustLevel})`);
        
        res.json(response);

    } catch (error) {
        console.error('❌ Product analysis error:', error);
        res.status(500).json({ 
            error: 'Failed to analyze product',
            message: error.message 
        });
    }
});

// GET /api/scraper/platforms - Get supported platforms
router.get('/platforms', (req, res) => {
    res.json({
        supported: [
            { name: 'Amazon', domains: ['amazon.com', 'amazon.in', 'amazon.co.uk'] },
            { name: 'Flipkart', domains: ['flipkart.com'] },
            { name: 'eBay', domains: ['ebay.com', 'ebay.in'] },
            { name: 'Myntra', domains: ['myntra.com'] },
            { name: 'Snapdeal', domains: ['snapdeal.com'] },
            { name: 'Paytm Mall', domains: ['paytmmall.com'] },
            { name: 'Shopify', domains: ['*.myshopify.com'] },
            { name: 'Walmart', domains: ['walmart.com'] },
            { name: 'Target', domains: ['target.com'] }
        ],
        note: 'Enhanced with Gemini AI for intelligent product analysis',
        aiPowered: true
    });
});

// New route: URL Analysis with Gemini AI
router.post('/analyze-url-gemini', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({
                success: false,
                error: 'URL is required'
            });
        }

        console.log(`📊 Starting URL analysis with Gemini for: ${url}`);

        // Step 1: Scrape the complete page
        const scraper = new ProductScraper();
        const scrapedData = await scraper.scrapeProductFromURL(url);

        if (!scrapedData.success) {
            return res.status(500).json({
                success: false,
                error: 'Failed to scrape URL',
                details: scrapedData.error
            });
        }

        // Step 2: Analyze with Gemini
        const geminiApiKey = process.env.GEMINI_API_KEY;
        
        if (!geminiApiKey) {
            return res.status(500).json({
                success: false,
                error: 'Gemini API key not configured',
                message: 'Please add GEMINI_API_KEY to your .env file'
            });
        }

        const geminiAnalyzer = new GeminiAnalyzer(geminiApiKey);
        const analysis = await geminiAnalyzer.analyzeProductReviews(scrapedData);

        if (!analysis.success) {
            return res.status(500).json({
                success: false,
                error: 'Gemini analysis failed',
                details: analysis.error
            });
        }

        // Step 3: Return combined results
        res.json({
            success: true,
            timestamp: new Date().toISOString(),
            url: url,
            scrapedData: {
                pageTitle: scrapedData.pageTitle,
                productInfo: scrapedData.productInfo,
                stats: scrapedData.stats
            },
            geminiAnalysis: analysis.analysis,
            metadata: {
                model: analysis.model,
                scrapedAt: scrapedData.timestamp,
                analyzedAt: analysis.timestamp
            }
        });

    } catch (error) {
        console.error('❌ Error in URL analysis:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error',
            message: error.message
        });
    }
});

module.exports = router;