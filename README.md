# Jackson App - Third-party Integrations

A comprehensive Node.js Express server that provides REST API integrations for 22 third-party services used in the Jackson mobile application.

## 🚀 Features

### Analytics & Tracking
- **Adjust SDK** - Mobile measurement platform with fraud prevention
- **Firebase Analytics** - Google's analytics solution
- **Tune** - Analytics and tracking with admin panel integration
- **ByteBrew** (Optional) - App analytics with API reporting

### Fraud Prevention & Security
- **Google Play Integrity API** - App integrity verification
- **Verisoul.ai** - Face verification, geolocation, VPN/proxy detection, bot detection
- **Cloudflare** - Bot detection and fraud prevention

### Payment Solutions
- **Tipalti** (Worldwide) - Bank transfer for rewards/cashout
- **Papaya Pay** (USA only) - Utility bill payment solution
- **PayPay** (Japan only) - Mobile payment solution
- **Line Pay** (Japan only) - LINE's payment service
- **Kakao Pay** (Korea only) - Korean mobile payment solution

### Gaming & Offers
- **BitLabs** - Surveys and game offers
- **Besitos** - Gaming offers API
- **Adgem** - Games integration SDK
- **Tapjoy** - Mobile advertising and monetization
- **Adjoe** - Playtime rewards and offerwall
- **Appsamurai** - Gaming offers and user acquisition

### Advertising
- **AppLovin Max SDK** - Ad mediation and delivery
- **Google User Consent** - Privacy compliance for ad delivery

### Marketing & Engagement
- **MoEngage** - Push notifications, personalization, user journey analysis
- **Apache Superset** - Data visualization and revenue analytics

## 📋 Prerequisites

- Node.js (v16.0.0 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd jackson-integrations
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Setup**
```bash
cp .env.example .env
```

4. **Configure API Keys**
Edit `.env` file with your actual API keys and configuration values for each service.

5. **Create logs directory**
```bash
mkdir logs
```

## 🚀 Usage

### Development
```bash
# Backend
npm run dev

# Frontend (separate terminal)
cd admin-panel
npm install
npm run dev
```

### Production
```bash
npm start
```

## 🌐 **One-Click Deployment**

### Deploy to Vercel
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

1. Click deploy button above
2. Connect your GitHub repository
3. Add environment variables from `.env.example`
4. Deploy automatically!

### Deploy to Render
1. Go to [render.com](https://render.com)
2. Connect your GitHub repository  
3. Use included `render.yaml` configuration
4. Add environment variables
5. Deploy with one click!

### Deploy with Docker
```bash
# Build and run locally
docker build -t jackson-integrations .
docker run -p 5000:5000 --env-file .env jackson-integrations

# Or use docker-compose (if you create docker-compose.yml)
docker-compose up
```

### Testing
```bash
npm test
```

### Linting
```bash
npm run lint
```

## 📁 Project Structure

```
src/
├── app.js                      # Main Express application
├── controllers/                # Request handlers
│   ├── adjustController.js
│   ├── analyticsController.js
│   ├── adsController.js
│   ├── fraudController.js
│   ├── gamingController.js
│   └── paymentController.js
├── integrations/               # Third-party service integrations
│   ├── adjust/
│   ├── ads/
│   ├── analytics/
│   ├── fraud/
│   ├── gaming/
│   └── payments/
├── middleware/                 # Express middleware
│   └── errorHandler.js
├── routes/                     # API route definitions
│   ├── adjustRoutes.js
│   ├── analyticsRoutes.js
│   ├── adsRoutes.js
│   ├── fraudRoutes.js
│   ├── gamingRoutes.js
│   └── paymentRoutes.js
└── utils/                      # Utility functions
    └── logger.js
```

## 🔗 API Endpoints

### Health Check
```
GET /health
```

### Adjust SDK
```
POST /api/adjust/event          # Track events
POST /api/adjust/session        # Track sessions
GET  /api/adjust/fraud/:userId  # Get fraud prevention data
POST /api/adjust/callback       # Handle callbacks
```

### Firebase Analytics
```
POST /api/firebase/event        # Track events
POST /api/firebase/user-property # Set user properties
POST /api/firebase/purchase     # Track purchases
POST /api/firebase/custom-event # Track custom events
```

### Fraud Prevention
```
POST /api/fraud/google-play-integrity    # Verify Play Integrity
POST /api/fraud/verify-user              # Verisoul user verification
POST /api/fraud/verify-face              # Face verification
POST /api/fraud/check-geolocation        # Geolocation check
POST /api/fraud/detect-bot               # Bot detection
POST /api/fraud/check-vpn-proxy          # VPN/Proxy check
POST /api/fraud/cloudflare-bot           # Cloudflare bot check
GET  /api/fraud/threat-intelligence/:ip  # Threat intelligence
```

### Payments
```
POST /api/payments/tipalti/payee         # Create Tipalti payee
POST /api/payments/tipalti/payment       # Create payment
GET  /api/payments/tipalti/payment/:id   # Get payment status
POST /api/payments/papaya/bill-payment   # Create bill payment
POST /api/payments/paypay/payment        # Create PayPay payment
POST /api/payments/linepay/request       # Request Line Pay payment
POST /api/payments/kakaopay/ready        # Ready KakaoPay payment
```

### Gaming & Offers
```
GET  /api/gaming/bitlabs/surveys/:userId     # Get surveys
POST /api/gaming/bitlabs/survey/start        # Start survey
POST /api/gaming/bitlabs/survey/complete     # Complete survey
GET  /api/gaming/besitos/offers/:userId      # Get Besitos offers
GET  /api/gaming/adgem/offers/:userId        # Get Adgem offers
GET  /api/gaming/tapjoy/offers/:userId       # Get Tapjoy offers
POST /api/gaming/adjoe/init                  # Initialize Adjoe SDK
GET  /api/gaming/appsamurai/offers/:userId   # Get Appsamurai offers
```

### Advertising
```
POST /api/ads/applovin/init              # Initialize AppLovin SDK
POST /api/ads/applovin/interstitial      # Load interstitial ad
POST /api/ads/applovin/rewarded          # Load rewarded ad
POST /api/ads/applovin/banner            # Load banner ad
POST /api/ads/google-consent/init        # Initialize consent SDK
POST /api/ads/google-consent/show-form   # Show consent form
GET  /api/ads/privacy-policy             # Get privacy policy
```

### Analytics
```
POST /api/analytics/moengage/event           # Track MoEngage event
POST /api/analytics/moengage/push-notification # Send push notification
GET  /api/analytics/superset/dashboards     # Get Superset dashboards
POST /api/analytics/superset/query          # Execute Superset query
POST /api/analytics/tune/install            # Track Tune install
GET  /api/analytics/tune/stats              # Get Tune statistics
POST /api/analytics/bytebrew/event          # Track ByteBrew event
```

## 🔒 Security Features

- **Rate Limiting** - 100 requests per 15 minutes per IP
- **CORS** - Cross-origin resource sharing enabled
- **Helmet** - Security headers
- **Request Validation** - Input validation using express-validator
- **Signature Verification** - Webhook signature validation
- **Error Handling** - Centralized error handling middleware

## 🔧 Configuration

### Environment Variables

All configuration is done through environment variables. See `.env.example` for the complete list of required variables.

### Logging

The application uses Winston for logging with the following levels:
- `error` - Error messages
- `warn` - Warning messages
- `info` - General information
- `debug` - Debug information

Logs are written to:
- `logs/error.log` - Error logs only
- `logs/combined.log` - All logs
- Console - All logs in development

## 📊 Monitoring & Analytics

### Health Monitoring
The `/health` endpoint provides basic health check functionality.

### Error Tracking
All errors are logged with contextual information including:
- Error message and stack trace
- Request method and URL
- User IP address
- Timestamp

### Performance Monitoring
Response times and API usage can be monitored through the Winston logs.

## 🧪 Testing

The project includes comprehensive test coverage for:
- API endpoints
- Service integrations
- Error handling
- Validation

Run tests with:
```bash
npm test
```

## 📈 Scaling Considerations

### Horizontal Scaling
- Stateless design allows for easy horizontal scaling
- Load balancer friendly
- No session storage dependencies

### Caching
- Implement Redis caching for frequently accessed data
- Cache API responses where appropriate

### Database
- Consider adding database integration for:
  - User management
  - Transaction logging
  - Analytics data storage

## 🔄 CI/CD

### GitHub Actions
Example workflow for automated testing and deployment:

```yaml
name: CI/CD Pipeline
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm test
      - run: npm run lint
```

## 📝 API Documentation

### Request/Response Format

All API endpoints follow RESTful conventions:

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

**Error Response:**
```json
{
  "error": {
    "message": "Error description",
    "status": 400,
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-integration`)
3. Commit your changes (`git commit -am 'Add new integration'`)
4. Push to the branch (`git push origin feature/new-integration`)
5. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Important Notes

### Security
- **Never commit API keys** to version control
- Use environment variables for all sensitive configuration
- Implement proper authentication and authorization for production use
- Regularly rotate API keys and secrets

### Rate Limits
Each third-party service has its own rate limits. Monitor usage to avoid:
- API quota exhaustion
- Service interruptions
- Additional charges

### Data Privacy
- Ensure GDPR/CCPA compliance when handling user data
- Implement proper data retention policies
- Use secure connections (HTTPS) for all API communications

### Production Deployment
- Use process managers like PM2 for production deployment
- Set up proper monitoring and alerting
- Implement backup and recovery procedures
- Use environment-specific configurations

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the documentation for each third-party service
- Review the API logs for debugging information

---

**Built with ❤️ for the Jackson App**