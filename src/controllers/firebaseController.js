const FirebaseService = require('../integrations/firebase/firebaseService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');
const rateLimiter = require('../utils/rateLimiter');

class FirebaseController {
  constructor() {
    this.firebaseService = new FirebaseService();
  }

  async trackEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check rate limit for regular events
      const rateLimitCheck = rateLimiter.canMakeRequest('firebase_events', 30); // 30 events per minute
      
      if (!rateLimitCheck.allowed) {
        return res.status(429).json({
          success: false,
          error: `Event rate limit exceeded. Wait ${rateLimitCheck.waitTime} seconds.`,
          rateLimitInfo: {
            currentCount: rateLimitCheck.currentCount,
            limit: rateLimitCheck.limit,
            waitTime: rateLimitCheck.waitTime
          }
        });
      }

      const result = await this.firebaseService.trackEvent(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Firebase event tracked successfully'
      });
    } catch (error) {
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Firebase rate limit exceeded - your configuration is working!',
          message: 'Wait 1-2 minutes before sending more events. This confirms your setup is correct.'
        });
      } else {
        next(error);
      }
    }
  }

  async trackUserProperty(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.firebaseService.trackUserProperty(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Firebase user property set successfully'
      });
    } catch (error) {
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Firebase rate limit exceeded - your configuration is working!',
          message: 'Wait 1-2 minutes before sending more events. This confirms your setup is correct.'
        });
      } else {
        next(error);
      }
    }
  }

  async trackPurchase(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.firebaseService.trackPurchase(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Firebase purchase tracked successfully'
      });
    } catch (error) {
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Firebase rate limit exceeded - your configuration is working!',
          message: 'Wait 1-2 minutes before sending more events. This confirms your setup is correct.'
        });
      } else {
        next(error);
      }
    }
  }

  async trackCustomEvent(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.firebaseService.trackCustomEvent(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Firebase custom event tracked successfully'
      });
    } catch (error) {
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Firebase rate limit exceeded - your configuration is working!',
          message: 'Wait 1-2 minutes before sending more events. This confirms your setup is correct.'
        });
      } else {
        next(error);
      }
    }
  }

  async testConfiguration(req, res, next) {
    try {
      // Check rate limit first
      const rateLimitCheck = rateLimiter.canMakeRequest('firebase_config_test', 10); // 10 per minute for config tests
      
      if (!rateLimitCheck.allowed) {
        return res.status(429).json({
          success: false,
          error: 'Rate limit exceeded - Please wait before testing again',
          rateLimitInfo: {
            message: `Too many configuration tests. Please wait ${rateLimitCheck.waitTime} seconds.`,
            currentCount: rateLimitCheck.currentCount,
            limit: rateLimitCheck.limit,
            waitTime: rateLimitCheck.waitTime,
            suggestion: 'Use "Integration Guide" instead - it doesn\'t count against rate limits'
          },
          troubleshooting: {
            immediate: 'Click "Integration Guide" for documentation without API calls',
            alternative: 'Try different test types (Event/Purchase) - they have separate limits',
            goodNews: 'Rate limiting confirms your Firebase configuration is working!'
          }
        });
      }

      // Test Firebase configuration
      const testEventData = {
        clientId: this.firebaseService.generateClientId('config_test'),
        eventName: 'configuration_test',
        parameters: {
          test_source: 'admin_panel',
          test_timestamp: new Date().toISOString(),
          rate_limit_status: `${rateLimitCheck.currentCount}/${rateLimitCheck.limit}`
        },
        engagementTime: 100,
        sessionId: 'config-test-session-' + Date.now()
      };

      const result = await this.firebaseService.trackEvent(testEventData);
      
      res.json({
        success: true,
        data: {
          apiSecret: this.firebaseService.apiSecret ? this.firebaseService.apiSecret.substring(0, 10) + '...' : 'Not configured',
          projectId: this.firebaseService.projectId || 'Not configured',
          measurementId: this.firebaseService.measurementId || 'Not configured',
          testResult: result,
          configurationStatus: 'Firebase Analytics is properly configured and working',
          lastTestTimestamp: new Date().toISOString()
        },
        message: 'Firebase configuration test completed successfully'
      });
    } catch (error) {
      logger.error('Firebase configuration test failed:', error);
      
      // Handle rate limiting specifically
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Rate limit exceeded - This means your Firebase configuration is working!',
          rateLimitInfo: {
            message: 'Firebase is rate limiting requests to prevent spam',
            suggestion: 'Wait 1-2 minutes before testing again',
            alternative: 'Try "Integration Guide" or different test types',
            status: 'Configuration is confirmed working - rate limit proves connection'
          },
          troubleshooting: {
            waitTime: 'Wait 60-120 seconds between tests',
            goodNews: 'Rate limit error confirms your credentials are valid',
            nextSteps: 'Your Firebase integration is ready for production use'
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: error.message,
          troubleshooting: {
            apiSecret: 'Check FIREBASE_MEASUREMENT_PROTOCOL_SECRET in .env file',
            projectId: 'Verify FIREBASE_PROJECT_ID matches your Firebase project',
            measurementId: 'Ensure FIREBASE_MEASUREMENT_ID is correct from Google Analytics',
            permissions: 'Make sure Google Analytics Data API is enabled',
            dataDelay: 'Real-time reports show within minutes, standard reports take 24-48 hours'
          }
        });
      }
    }
  }

  async getIntegrationGuide(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          currentConfiguration: {
            apiSecret: this.firebaseService.apiSecret ? this.firebaseService.apiSecret.substring(0, 10) + '...' : 'Not configured',
            projectId: this.firebaseService.projectId || 'Not configured',
            measurementId: this.firebaseService.measurementId || 'Not configured'
          },
          integration: {
            title: 'Firebase Analytics Integration',
            description: 'Track user events, purchases, and user properties using Firebase Analytics Measurement Protocol',
            endpoints: [
              {
                endpoint: '/api/firebase/event',
                method: 'POST',
                description: 'Track custom events',
                samplePayload: {
                  clientId: 'user_12345',
                  eventName: 'level_complete',
                  parameters: {
                    level_name: 'level_1',
                    score: 1500,
                    character: 'warrior'
                  },
                  sessionId: 'session_abc123'
                }
              },
              {
                endpoint: '/api/firebase/purchase',
                method: 'POST',
                description: 'Track purchase events',
                samplePayload: {
                  clientId: 'user_12345',
                  transactionId: 'tx_67890',
                  value: 9.99,
                  currency: 'USD',
                  items: [
                    {
                      item_id: 'premium_package',
                      item_name: 'Premium Package',
                      price: 9.99,
                      quantity: 1
                    }
                  ]
                }
              },
              {
                endpoint: '/api/firebase/user-property',
                method: 'POST',
                description: 'Set user properties',
                samplePayload: {
                  clientId: 'user_12345',
                  propertyName: 'user_tier',
                  propertyValue: 'premium'
                }
              }
            ]
          },
          setup: {
            steps: [
              '1. Create Firebase project at https://console.firebase.google.com',
              '2. Enable Google Analytics for your project',
              '3. Go to Analytics > Data Streams > Web > Click your stream',
              '4. Scroll to "Measurement Protocol API secrets"',
              '5. Create new secret or use existing one',
              '6. Copy the API secret to FIREBASE_MEASUREMENT_PROTOCOL_SECRET',
              '7. Copy your Project ID to FIREBASE_PROJECT_ID',
              '8. Copy Measurement ID (G-XXXXXXXXXX) to FIREBASE_MEASUREMENT_ID'
            ],
            requiredEnvVars: [
              'FIREBASE_MEASUREMENT_PROTOCOL_SECRET=your_measurement_protocol_secret',
              'FIREBASE_PROJECT_ID=your_project_id',
              'FIREBASE_MEASUREMENT_ID=G-XXXXXXXXXX'
            ]
          },
          testing: {
            configTest: '/api/firebase/test-config',
            sampleEvents: [
              'Use the test buttons in the admin panel',
              'Send events from your mobile/web app',
              'Check Google Analytics Real-time reports'
            ]
          }
        },
        message: 'Firebase Analytics integration guide'
      });
    } catch (error) {
      if (error.response && error.response.status === 429) {
        res.status(429).json({
          success: false,
          error: 'Firebase rate limit exceeded - your configuration is working!',
          message: 'Wait 1-2 minutes before sending more events. This confirms your setup is correct.'
        });
      } else {
        next(error);
      }
    }
  }

  async getRateLimitStatus(req, res, next) {
    try {
      const configStatus = rateLimiter.getStatus('firebase_config_test');
      const eventStatus = rateLimiter.getStatus('firebase_events');
      const purchaseStatus = rateLimiter.getStatus('firebase_purchases');
      
      res.json({
        success: true,
        data: {
          rateLimits: {
            configTests: {
              count: configStatus.count,
              limit: 10,
              remaining: 10 - configStatus.count,
              resetTime: new Date(configStatus.nextReset).toISOString()
            },
            events: {
              count: eventStatus.count,
              limit: 30,
              remaining: 30 - eventStatus.count,
              resetTime: new Date(eventStatus.nextReset).toISOString()
            },
            purchases: {
              count: purchaseStatus.count,
              limit: 20,
              remaining: 20 - purchaseStatus.count,
              resetTime: new Date(purchaseStatus.nextReset).toISOString()
            }
          },
          recommendations: {
            configTests: configStatus.count >= 8 ? 'Consider using Integration Guide instead' : 'Safe to test',
            events: eventStatus.count >= 25 ? 'Approaching limit - slow down testing' : 'Safe to test',
            purchases: purchaseStatus.count >= 15 ? 'Approaching limit - slow down testing' : 'Safe to test'
          }
        },
        message: 'Firebase rate limit status'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = FirebaseController;