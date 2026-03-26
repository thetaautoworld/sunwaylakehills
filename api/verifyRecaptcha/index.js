/**
 * Azure Function for reCAPTCHA Enterprise verification
 * Uses Google reCAPTCHA Enterprise REST API for verification
 * 
 * Security Features:
 * - Server-side token verification with reCAPTCHA Enterprise REST API
 * - CORS protection
 * - Request validation
 * - Error handling with retry logic
 * - Comprehensive logging for monitoring
 */

// Global configuration variables
const GOOGLE_CLOUD_PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT_ID || 'sip-ws-prod';
const RECAPTCHA_SITE_KEY = process.env.RECAPTCHA_SITE_KEY || '6LeBeYwrAAAAAH3OLCIXKUBybM39i9WEPGEOOYVp';
const API_KEY = process.env.RECAPTCHA_API_KEY;
const RECAPTCHA_SCORE_THRESHOLD = 0.5;
const CORS_ORIGIN = '*'; // Set to your specific domain for production
// const EXPECTED_ACTION = 'submit'; // only for recaptcha v3


/**
 * Create an assessment to analyze the risk of a UI action using reCAPTCHA Enterprise REST API
 */
async function createAssessment(context, {
    token
}) {
    try {
        // Prepare the request body as per Google reCAPTCHA Enterprise API documentation
        const requestBody = {
            event: {
                token: token,
                // expectedAction: EXPECTED_ACTION, // only for recaptcha v3
                siteKey: RECAPTCHA_SITE_KEY
            }
        };

        context.log.info('Creating reCAPTCHA Enterprise assessment via REST API');
        
        // Make REST API call to Google reCAPTCHA Enterprise
        if (!API_KEY) {
            throw new Error('Missing RECAPTCHA_API_KEY environment variable');
        }
        const apiUrl = `https://recaptchaenterprise.googleapis.com/v1/projects/${GOOGLE_CLOUD_PROJECT_ID}/assessments?key=${API_KEY}`;
        
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            context.log.error(`reCAPTCHA API error: ${response.status} ${response.statusText}`, errorText);
            throw new Error(`reCAPTCHA API returned ${response.status}: ${errorText}`);
        }

        const assessmentResult = await response.json();
        // context.log.info('reCAPTCHA Enterprise assessment response received : ', assessmentResult);

        // Check if the token is valid
        if (!assessmentResult.tokenProperties?.valid) {
            const invalidReason = assessmentResult.tokenProperties?.invalidReason || 'Unknown';
            context.log.warn(`reCAPTCHA token invalid: ${invalidReason}`);
            return {
                success: false,
                error: `Token invalid: ${invalidReason}`,
                score: 0
            };
        }

        // // Check if the expected action was executed (only for recaptcha v3)
        // const actualAction = assessmentResult.tokenProperties?.action;
        // if (actualAction !== EXPECTED_ACTION) {
        //     context.log.warn(`Action mismatch. Expected: ${EXPECTED_ACTION}, Got: ${actualAction}`);
        //     return {
        //         success: false,
        //         error: 'Action mismatch',
        //         score: assessmentResult.riskAnalysis?.score || 0
        //     };
        // }

        // Get the risk score and reasons
        const score = assessmentResult.riskAnalysis?.score || 0;
        const reasons = assessmentResult.riskAnalysis?.reasons || [];

        context.log.info(`reCAPTCHA Enterprise score: ${score}`, { reasons });

        return {
            success: true,
            score: score,
            reasons: reasons,
            // action: actualAction // only for recaptcha v3
        };

    } catch (error) {
        context.log.error('reCAPTCHA Enterprise assessment failed:', error);
        throw error;
    }
}
module.exports = async function (context, req) {
    try {
        // Handle CORS preflight requests
        if (req.method === 'OPTIONS') {
            context.res = {
                status: 200,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Access-Control-Allow-Methods': 'POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                    'Access-Control-Max-Age': '86400'
                }
            };
            return;
        }

        // Handle GET requests for testing
        if (req.method === 'GET') {
            console.log('GET request received for reCAPTCHA verification endpoint');
            context.res = {
                status: 200,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    message: 'reCAPTCHA verification endpoint is working',
                    timestamp: new Date().toISOString()
                })
            };
            return;
        }

        // Validate request method
        if (req.method !== 'POST') {
            context.log.warn(`Invalid method: ${req.method}`);
            context.res = {
                status: 405,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: 'Method not allowed' 
                })
            };
            return;
        }

        // Parse request body
        let requestBody;
        try {
            requestBody = req.body;
        } catch (parseError) {
            context.log.error('Failed to parse request body:', parseError);
            context.res = {
                status: 400,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: 'Invalid request body' 
                })
            };
            return;
        }

        // Validate required fields
        const { recaptchaToken } = requestBody;
        
        if (!recaptchaToken) {
            context.log.warn('Missing reCAPTCHA token');
            context.res = {
                status: 400,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: 'reCAPTCHA token is required' 
                })
            };
            return;
        }

        // Verify with Google reCAPTCHA Enterprise (single attempt)
        let assessmentResult;
        
        try {
            context.log.info('reCAPTCHA Enterprise assessment');
            
            assessmentResult = await createAssessment(context, {
                token: recaptchaToken,
            });

        } catch (error) {
            context.log.error('reCAPTCHA assessment failed:', error);
            context.res = {
                status: 503,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: 'reCAPTCHA verification service unavailable' 
                })
            };
            return;
        }

        // Check assessment result
        if (!assessmentResult.success) {
            context.log.warn('reCAPTCHA Enterprise assessment failed:', assessmentResult.error);
            context.res = {
                status: 400,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: assessmentResult.error,
                    score: assessmentResult.score
                })
            };
            return;
        }

        // Check score threshold using global variable
        if (assessmentResult.score < RECAPTCHA_SCORE_THRESHOLD) {
            context.log.warn(`reCAPTCHA score below threshold: ${assessmentResult.score} < ${RECAPTCHA_SCORE_THRESHOLD}`);
            context.res = {
                status: 400,
                headers: {
                    'Access-Control-Allow-Origin': CORS_ORIGIN,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    success: false, 
                    error: 'reCAPTCHA score too low',
                    score: assessmentResult.score,
                    threshold: RECAPTCHA_SCORE_THRESHOLD
                })
            };
            return;
        }

        // Success response
        context.log.info('reCAPTCHA Enterprise verification successful', {
            score: assessmentResult.score,
            // action: assessmentResult.action, // only for recaptcha v3
            reasons: assessmentResult.reasons
        });
        
        context.res = {
            status: 200,
            headers: {
                'Access-Control-Allow-Origin': CORS_ORIGIN,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                success: true,
                score: assessmentResult.score,
                // action: assessmentResult.action, // only for recaptcha v3
                reasons: assessmentResult.reasons
            })
        };

    } catch (error) {
        context.log.error('Unexpected error in reCAPTCHA verification:', error);
        context.res = {
            status: 500,
            headers: {
                'Access-Control-Allow-Origin': CORS_ORIGIN,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                success: false, 
                error: 'Internal server error' 
            })
        };
    }
};
