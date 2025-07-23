const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');

const adjustRoutes = require('./routes/adjustRoutes');
const firebaseRoutes = require('./routes/firebaseRoutes');
const fraudRoutes = require('./routes/fraudRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const gamingRoutes = require('./routes/gamingRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adsRoutes = require('./routes/adsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP'
});

app.use(helmet());
app.use(cors());
app.use(limiter);
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/adjust', adjustRoutes);
app.use('/api/firebase', firebaseRoutes);
app.use('/api/fraud', fraudRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/gaming', gamingRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ads', adsRoutes);
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

app.listen(PORT, () => {
  logger.info(`Jackson Integrations Server running on port ${PORT}`);
});

module.exports = app;