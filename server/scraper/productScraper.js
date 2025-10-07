const puppeteer = require('puppeteer');
const axios = require('axios');
const cheerio = require('cheerio');

class ProductScraper {
    constructor() {
        this.browser = null;
        this.headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
        };
    }

    /**
     * Fast axios-based scraper - tries this first
     */
    async scrapeWithAxios(productURL) {
        console.log(`📡 Trying fast HTTP scraping method...`);
        
        // Create axios instance with better configuration
        const axiosInstance = axios.create({
            timeout: 20000,
            maxRedirects: 5,
            validateStatus: (status) => status < 500,
            headers: {
                ...this.headers,
                'Referer': 'https://www.google.com/',
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache'
            }
        });

        const response = await axiosInstance.get(productURL);

        const html = response.data;
        
        // Check if we got actual HTML content
        if (typeof html !== 'string' || html.length < 100) {
            throw new Error('Insufficient HTML content received');
        }

        const $ = cheerio.load(html);

        // Remove scripts and styles
        $('script, style, noscript, iframe, svg').remove();

        // Get complete page text - try multiple methods
        let completePageText = $('body').text();
        
        // If body is empty, try getting all text
        if (!completePageText || completePageText.length < 100) {
            completePageText = $.root().text();
        }

        // Clean up whitespace
        completePageText = completePageText
            .replace(/\s+/g, ' ')
            .replace(/\n+/g, ' ')
            .trim();

        const pageTitle = $('title').text().trim() || 'No title';
        
        // Try multiple selectors for product title
        const h1 = $('h1').first().text().trim() ||
                   $('[class*="title"]').first().text().trim() ||
                   $('[class*="product"]').first().text().trim();
        
        const productInfo = {
            title: (h1 || pageTitle).substring(0, 200),
            price: 'Let AI extract',
            rating: 'Let AI extract'
        };

        console.log(`📊 Scraped ${completePageText.length} characters from page`);

        return {
            success: true,
            url: productURL,
            timestamp: new Date().toISOString(),
            pageTitle,
            pageText: completePageText,
            productInfo,
            reviews: [],
            stats: {
                totalTextLength: completePageText.length,
                reviewCount: 0,
                wordCount: completePageText.split(/\s+/).filter(w => w.length > 0).length,
                htmlSize: html.length
            }
        };
    }

    /**
     * Universal scraper - tries axios first, falls back to Puppeteer if needed
     */
    /**
     * Universal scraper - tries axios first, falls back to Puppeteer if needed
     */
    async scrapeProductFromURL(productURL, retryCount = 0) {
        // Try fast axios method first
        if (retryCount === 0) {
            try {
                const result = await this.scrapeWithAxios(productURL);
                
                // If we got substantial content, use it (lowered threshold)
                if (result.stats.totalTextLength > 200) {
                    console.log(`✅ Fast HTTP scraping successful (${result.stats.totalTextLength} chars)`);
                    return result;
                } else {
                    console.log(`⚠️ Insufficient content (${result.stats.totalTextLength} chars)`);
                    // Skip Puppeteer if it's causing issues, just return what we have
                    console.log(`⚠️ Returning available content (Puppeteer disabled due to connection issues)`);
                    return result;
                }
            } catch (axiosError) {
                console.log(`⚠️ HTTP scraping failed: ${axiosError.message}`);
                return {
                    success: false,
                    url: productURL,
                    error: axiosError.message,
                    errorType: 'HTTP_SCRAPING_ERROR',
                    timestamp: new Date().toISOString()
                };
            }
        }

        // If you want to re-enable Puppeteer, uncomment below
        // return this.scrapeWithPuppeteer(productURL, retryCount);
        
        // For now, return error since Puppeteer has connection issues
        return {
            success: false,
            url: productURL,
            error: 'Puppeteer disabled due to connection issues',
            errorType: 'SCRAPING_ERROR',
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Puppeteer-based scraper (fallback method)
     */
    async scrapeWithPuppeteer(productURL, retryCount = 0) {
        let browser = null;
        let page = null;

        try {
            console.log(`🔍 Scraping complete page from: ${productURL}`);
            if (retryCount > 0) {
                console.log(`🔄 Retry attempt ${retryCount}/3`);
            }
            
            // Launch headless browser (bypasses bot detection)
            browser = await puppeteer.launch({
                headless: 'new',
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--disable-gpu',
                    '--window-size=1920x1080',
                    '--disable-web-security',
                    '--disable-features=IsolateOrigins,site-per-process'
                ],
                timeout: 30000
            });

            page = await browser.newPage();

            // Set realistic viewport and user agent
            await page.setViewport({ width: 1920, height: 1080 });
            await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

            // Set extra headers
            await page.setExtraHTTPHeaders({
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8'
            });

            // Increase default timeout
            page.setDefaultNavigationTimeout(60000);
            page.setDefaultTimeout(60000);

            console.log(`🌐 Loading page with real browser...`);

            // Navigate to page with more lenient wait condition
            await page.goto(productURL, {
                waitUntil: 'domcontentloaded',
                timeout: 60000
            });

            // Wait for body to be present
            await page.waitForSelector('body', { timeout: 10000 });

            console.log(`⏳ Waiting for content to load...`);

            // Wait a bit for dynamic content to load
            await page.waitForTimeout(3000);

            // Scroll to load lazy content
            try {
                await page.evaluate(async () => {
                    await new Promise((resolve) => {
                        let totalHeight = 0;
                        const distance = 100;
                        const timer = setInterval(() => {
                            const scrollHeight = document.body.scrollHeight;
                            window.scrollBy(0, distance);
                            totalHeight += distance;

                            if(totalHeight >= scrollHeight){
                                clearInterval(timer);
                                resolve();
                            }
                        }, 100);
                    });
                });
            } catch (scrollError) {
                console.log(`⚠️ Scroll error (continuing anyway): ${scrollError.message}`);
            }

            await page.waitForTimeout(2000);

            console.log(`📦 Extracting complete page content...`);

            // Get COMPLETE raw page text (exactly as user requested)
            const completePageText = await page.evaluate(() => {
                // Remove scripts, styles, and hidden elements
                const scripts = document.querySelectorAll('script, style, noscript, iframe');
                scripts.forEach(s => s.remove());

                // Get all visible text from body
                return document.body.innerText || document.body.textContent || '';
            });

            // Get page title
            const pageTitle = await page.title() || 'No title';

            // Get basic product info (minimal extraction, let Gemini do the analysis)
            const productInfo = await page.evaluate(() => {
                // Try to find h1 or title
                const h1 = document.querySelector('h1');
                const title = h1 ? h1.innerText.trim() : document.title;

                return {
                    title: title ? title.substring(0, 200) : 'No title found',
                    price: 'Let AI extract',
                    rating: 'Let AI extract'
                };
            });

            // Get HTML length for stats
            const htmlContent = await page.content();

            console.log(`✅ Successfully scraped page`);
            console.log(`📄 Raw page text length: ${completePageText.length} characters`);
            console.log(`� Page title: ${pageTitle.substring(0, 60)}...`);
            console.log(`� HTML size: ${htmlContent.length} bytes`);

            await browser.close();

            // Return complete raw data for Gemini
            return {
                success: true,
                url: productURL,
                timestamp: new Date().toISOString(),
                pageTitle,
                pageText: completePageText, // Complete raw text - no modifications!
                productInfo,
                reviews: [], // Let Gemini extract reviews from pageText
                stats: {
                    totalTextLength: completePageText.length,
                    reviewCount: 0, // Gemini will count
                    wordCount: completePageText.split(/\s+/).filter(w => w.length > 0).length,
                    htmlSize: htmlContent.length
                }
            };

        } catch (error) {
            console.error(`❌ Error scraping page: ${error.message}`);
            
            // Close browser if open
            if (browser) {
                try {
                    await browser.close();
                } catch (closeError) {
                    console.log(`⚠️ Error closing browser: ${closeError.message}`);
                }
            }

            // Retry logic for network errors
            if (retryCount < 2 && 
                (error.message.includes('socket hang up') || 
                 error.message.includes('ECONNRESET') ||
                 error.message.includes('Navigation timeout') ||
                 error.message.includes('net::ERR'))) {
                
                console.log(`🔄 Retrying with browser method...`);
                await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3s before retry
                return this.scrapeWithPuppeteer(productURL, retryCount + 1);
            }

            // If Puppeteer keeps failing, try axios as last resort
            if (retryCount >= 2) {
                console.log(`⚠️ Puppeteer failed after retries, trying simple HTTP as last resort...`);
                try {
                    return await this.scrapeWithAxios(productURL);
                } catch (finalError) {
                    console.log(`❌ All methods failed`);
                }
            }

            return {
                success: false,
                url: productURL,
                error: error.message,
                errorType: error.code || 'SCRAPING_ERROR',
                timestamp: new Date().toISOString()
            };
        }
    }
}

module.exports = ProductScraper;
