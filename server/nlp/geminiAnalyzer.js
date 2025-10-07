const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiAnalyzer {
    constructor(apiKey) {
        if (!apiKey) {
            throw new Error('Gemini API key is required');
        }
        
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    }

    /**
     * Analyzes product reviews using Gemini 2.0 Flash
     * @param {Object} scrapedData - Complete page data from scraper
     * @returns {Object} Analysis results with authenticity scores and insights
     */
    async analyzeProductReviews(scrapedData) {
        try {
            console.log('🤖 Starting Gemini AI analysis...');

            // Prepare the prompt for Gemini
            const prompt = this.buildAnalysisPrompt(scrapedData);

            // Generate content using Gemini
            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const analysisText = response.text();

            console.log('✅ Gemini analysis completed');

            // Parse the response (expecting JSON format)
            let parsedAnalysis;
            try {
                // Extract JSON from markdown code blocks if present
                const jsonMatch = analysisText.match(/```json\n?([\s\S]*?)\n?```/) || 
                                 analysisText.match(/\{[\s\S]*\}/);
                
                if (jsonMatch) {
                    parsedAnalysis = JSON.parse(jsonMatch[1] || jsonMatch[0]);
                } else {
                    parsedAnalysis = JSON.parse(analysisText);
                }
            } catch (parseError) {
                console.warn('⚠️ Could not parse JSON response, using text format');
                parsedAnalysis = {
                    rawAnalysis: analysisText,
                    error: 'Failed to parse structured response'
                };
            }

            return {
                success: true,
                timestamp: new Date().toISOString(),
                analysis: parsedAnalysis,
                rawResponse: analysisText,
                model: 'gemini-2.0-flash-exp'
            };

        } catch (error) {
            console.error('❌ Gemini analysis error:', error.message);
            
            return {
                success: false,
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }

    /**
     * Builds a comprehensive prompt for Gemini to analyze reviews
     */
    buildAnalysisPrompt(scrapedData) {
        const { pageTitle, pageText, productInfo, reviews, url } = scrapedData;

        return `You are an expert product review authenticity analyzer. Analyze the following product page and its reviews to determine authenticity and provide insights.

**PRODUCT URL:** ${url}

**PAGE TITLE:** ${pageTitle}

**PRODUCT INFORMATION:**
- Title: ${productInfo?.title || 'Not found'}
- Price: ${productInfo?.price || 'Not found'}
- Rating: ${productInfo?.rating || 'Not found'}

**COMPLETE PAGE CONTENT:**
${pageText}

${reviews && reviews.length > 0 ? `
**EXTRACTED REVIEWS (${reviews.length}):**
${reviews.map((r, i) => `
Review ${i + 1}:
${r.text}
---
`).join('\n')}
` : ''}

**YOUR TASK:**
Analyze the product page and reviews comprehensively. Provide a detailed JSON response with the following structure:

{
  "overallAuthenticityScore": <number 0-100>,
  "verdict": "<AUTHENTIC | SUSPICIOUS | FAKE | MIXED>",
  "productSummary": {
    "productName": "<extracted product name>",
    "category": "<product category>",
    "priceRange": "<price if available>",
    "overallRating": "<rating if available>"
  },
  "reviewAnalysis": {
    "totalReviewsFound": <number>,
    "authenticReviews": <estimated number>,
    "suspiciousReviews": <estimated number>,
    "fakeReviews": <estimated number>,
    "confidence": "<HIGH | MEDIUM | LOW>"
  },
  "authenticityIndicators": {
    "positiveSignals": [
      "<list of indicators suggesting authentic reviews>"
    ],
    "negativeSignals": [
      "<list of red flags suggesting fake/suspicious reviews>"
    ]
  },
  "detailedFindings": {
    "languagePatterns": "<analysis of review language and patterns>",
    "reviewerBehavior": "<analysis of reviewer patterns if visible>",
    "contentQuality": "<assessment of review substance and detail>",
    "temporalPatterns": "<analysis of review timing if dates visible>",
    "suspiciousPatterns": "<any bot-like or coordinated review patterns>"
  },
  "statistics": {
    "averageReviewLength": <number>,
    "uniqueLanguageUsage": "<percentage or description>",
    "emotionalTone": "<POSITIVE | NEGATIVE | NEUTRAL | MIXED>",
    "specificityScore": <0-100, how specific/detailed are reviews>
  },
  "recommendations": {
    "trustworthiness": "<HIGH | MEDIUM | LOW>",
    "buyerAdvice": "<advice for potential buyers>",
    "flaggedConcerns": [
      "<list of specific concerns buyers should be aware of>"
    ]
  },
  "keyInsights": [
    "<3-5 bullet points with key findings>"
  ],
  "topReviews": [
    {
      "reviewText": "<full review text>",
      "reviewerName": "<reviewer name if available, else 'Anonymous'>",
      "rating": <1-5>,
      "authenticityScore": <0-100>,
      "isAuthentic": <true|false>,
      "highlights": "<why this review is notable>"
    }
  ]
}

**IMPORTANT:**
- Be thorough in your analysis
- Look for patterns like repetitive language, generic praise, unusual review timing
- Consider review depth, specificity, and balanced opinions as positive signals
- Flag obvious fake patterns like "Perfect product! Must buy now!" type reviews
- Provide actionable insights
- Extract and include the TOP 5-7 most notable reviews (mix of authentic and suspicious for comparison)
- For each top review, extract the reviewer name if visible in the page content
- Return ONLY valid JSON, no additional text outside the JSON structure

Analyze now:`;
    }

    /**
     * Quick authenticity check for a single review
     */
    async analyzeReviewText(reviewText) {
        try {
            const prompt = `Analyze this product review for authenticity. Rate it 0-100 (100 = definitely authentic, 0 = definitely fake) and explain why.

Review: "${reviewText}"

Respond in JSON format:
{
  "authenticityScore": <0-100>,
  "verdict": "<AUTHENTIC | SUSPICIOUS | FAKE>",
  "reasoning": "<brief explanation>",
  "redFlags": ["<list any red flags>"]
}`;

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const analysisText = response.text();

            const jsonMatch = analysisText.match(/\{[\s\S]*\}/);
            return jsonMatch ? JSON.parse(jsonMatch[0]) : { rawAnalysis: analysisText };

        } catch (error) {
            console.error('Error analyzing review:', error);
            return { success: false, error: error.message };
        }
    }
}

module.exports = GeminiAnalyzer;
