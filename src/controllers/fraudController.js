const GooglePlayIntegrityService = require('../integrations/fraud/googlePlayIntegrityService');
const VerisoulService = require('../integrations/fraud/verisoulService');
const CloudflareService = require('../integrations/fraud/cloudflareService');
const { validationResult } = require('express-validator');
const logger = require('../utils/logger');

class FraudController {
  constructor() {
    this.googlePlayIntegrityService = new GooglePlayIntegrityService();
    this.verisoulService = new VerisoulService();
    this.cloudflareService = new CloudflareService();
  }

  async verifyPlayIntegrity(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.googlePlayIntegrityService.verifyIntegrityToken(req.body.integrityToken);
      
      res.json({
        success: true,
        data: result,
        message: 'Google Play Integrity verification completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyUser(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.verisoulService.verifyUser(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'User verification completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyFace(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.verisoulService.performFaceVerification(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Face verification completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async checkGeolocation(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.verisoulService.checkGeolocation(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Geolocation check completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async detectBot(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.verisoulService.detectBot(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Bot detection completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async checkVpnProxy(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.verisoulService.checkVpnProxy(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'VPN/Proxy check completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async checkCloudflareBot(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const result = await this.cloudflareService.checkBotScore(req.body);
      
      res.json({
        success: true,
        data: result,
        message: 'Cloudflare bot check completed'
      });
    } catch (error) {
      next(error);
    }
  }

  async getThreatIntelligence(req, res, next) {
    try {
      const { ipAddress } = req.params;
      const result = await this.cloudflareService.getThreatIntelligence(ipAddress);
      
      res.json({
        success: true,
        data: result,
        message: 'Threat intelligence retrieved'
      });
    } catch (error) {
      next(error);
    }
  }

  // Test Google Play Integrity configuration
  async testPlayIntegrityConfig(req, res, next) {
    try {
      // Test if we can get an access token
      const accessToken = await this.googlePlayIntegrityService.getAccessToken();
      
      const serviceAccountKey = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
      
      res.json({
        success: true,
        data: {
          packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME,
          projectId: serviceAccountKey.project_id,
          serviceAccountEmail: serviceAccountKey.client_email,
          hasValidServiceAccount: true,
          canGetAccessToken: !!accessToken,
          accessTokenPreview: accessToken ? accessToken.substring(0, 20) + '...' : null,
          configurationStatus: 'Ready for integrity token verification'
        },
        message: 'Google Play Integrity API configuration is valid and ready to use'
      });
    } catch (error) {
      logger.error('Google Play Integrity config test failed:', error);
      res.status(500).json({
        success: false,
        error: error.message,
        troubleshooting: {
          serviceAccount: 'Verify GOOGLE_SERVICE_ACCOUNT_KEY is valid JSON',
          packageName: 'Check GOOGLE_PLAY_PACKAGE_NAME matches your Android app',
          permissions: 'Ensure service account has Play Integrity API permissions in Google Cloud Console',
          playConsole: 'App must be uploaded to Play Console for real tokens to work'
        }
      });
    }
  }

  // Generate sample test data for Google Play Integrity
  async getPlayIntegrityTestGuide(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          currentConfiguration: {
            packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME,
            projectId: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY).project_id,
            serviceAccountEmail: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY).client_email
          },
          testingSteps: {
            step1: {
              title: '1. Set up Android App',
              description: 'Add Play Integrity API to your Android app',
              code: `
// Add to app/build.gradle
implementation 'com.google.android.play:integrity:1.3.0'

// In your Android activity/service:
IntegrityManager integrityManager = IntegrityManagerFactory.create(getApplicationContext());

// Create nonce (get from your server)
String nonce = "server-generated-nonce-" + System.currentTimeMillis();

// Request integrity token
Task<IntegrityTokenResponse> task = integrityManager.requestIntegrityToken(
    IntegrityTokenRequest.builder()
        .setNonce(nonce)
        .build()
);

task.addOnSuccessListener(response -> {
    String integrityToken = response.token();
    // Send this token to your server endpoint: /api/fraud/google-play-integrity
    sendTokenToServer(integrityToken);
});

task.addOnFailureListener(exception -> {
    Log.e("PlayIntegrity", "Error getting integrity token", exception);
});
              `.trim()
            },
            step2: {
              title: '2. Upload App to Play Console',
              description: 'App must be uploaded to Play Console (even as internal testing)',
              requirements: [
                'Upload APK/AAB to Play Console',
                'Package name must match GOOGLE_PLAY_PACKAGE_NAME in .env',
                'Can be internal testing track - does not need to be published',
                'Wait for Play Console to process the upload (may take a few hours)'
              ]
            },
            step3: {
              title: '3. Test on Real Device',
              description: 'Install and test on a real Android device',
              requirements: [
                'Use real Android device (not emulator)',
                'Install app from Play Console or upload signed APK',
                'Ensure device has Google Play Services',
                'Test with the same package name and signing certificate'
              ]
            },
            step4: {
              title: '4. Send Token to API',
              description: 'Send the generated integrity token to your backend',
              endpoint: '/api/fraud/google-play-integrity',
              sampleRequest: {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: {
                  integrityToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...actual_token_from_android_app'
                }
              }
            }
          },
          alternativeTestingOptions: {
            configTest: {
              endpoint: '/api/fraud/google-play-integrity/test-config',
              description: 'Test if your service account configuration is correct'
            },
            mockTest: {
              endpoint: '/api/fraud/google-play-integrity/mock-test',
              description: 'Test the endpoint with simulated success response'
            }
          },
          commonIssues: [
            {
              issue: 'Package name mismatch',
              solution: 'Ensure GOOGLE_PLAY_PACKAGE_NAME exactly matches your Android app package name'
            },
            {
              issue: 'Service account permissions',
              solution: 'Enable Play Integrity API in Google Cloud Console and ensure service account has proper permissions'
            },
            {
              issue: 'App not in Play Console',
              solution: 'Upload your app to Play Console - even internal testing track works'
            },
            {
              issue: 'Testing on emulator',
              solution: 'Use real Android device - emulators may not work properly with Play Integrity'
            }
          ]
        },
        message: 'Complete guide for testing Google Play Integrity API'
      });
    } catch (error) {
      next(error);
    }
  }

  // Mock test to verify the endpoint works
  async mockPlayIntegrityTest(req, res, next) {
    try {
      // First verify configuration
      const accessToken = await this.googlePlayIntegrityService.getAccessToken();
      
      // Return mock successful response
      const mockResult = {
        isValid: true,
        details: {
          appIntegrity: {
            verdict: 'PLAY_RECOGNIZED',
            certificateSha256Digest: ['mock-certificate-digest']
          },
          deviceIntegrity: {
            verdict: ['MEETS_DEVICE_INTEGRITY']
          },
          accountDetails: {
            verdict: 'LICENSED'
          },
          requestDetails: {
            requestPackageName: process.env.GOOGLE_PLAY_PACKAGE_NAME,
            timestampMillis: Date.now().toString(),
            nonce: 'mock-nonce-for-testing'
          }
        },
        timestamp: new Date().toISOString()
      };
      
      res.json({
        success: true,
        data: {
          ...mockResult,
          configurationTest: {
            packageName: process.env.GOOGLE_PLAY_PACKAGE_NAME,
            projectId: JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY).project_id,
            canAuthenticate: !!accessToken,
            status: 'Configuration is valid - ready for real integrity tokens'
          }
        },
        message: 'Mock test passed - Google Play Integrity API is properly configured',
        nextSteps: [
          'Integrate Play Integrity API in your Android app',
          'Upload app to Play Console',
          'Test on real Android device',
          'Send real integrity token to /api/fraud/google-play-integrity'
        ]
      });
    } catch (error) {
      logger.error('Mock Google Play Integrity test failed:', error);
      res.status(500).json({
        success: false,
        error: 'Configuration test failed: ' + error.message,
        troubleshooting: {
          serviceAccount: 'Check GOOGLE_SERVICE_ACCOUNT_KEY format',
          packageName: 'Verify GOOGLE_PLAY_PACKAGE_NAME is set',
          googleCloud: 'Enable Play Integrity API in Google Cloud Console',
          permissions: 'Ensure service account has required permissions'
        }
      });
    }
  }
}

module.exports = FraudController;