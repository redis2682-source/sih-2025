const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'config.env') });

const connectDB = require('./config/database');
const blockchainService = require('./config/blockchain');

const app = express();

connectDB();


blockchainService.initialize().catch(() => {
  console.warn('Blockchain service not initialized. Check RPC URL, PRIVATE_KEY, CONTRACT_ADDRESS');
});

app.use(helmet());


app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));


const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());


app.use(compression());


app.use(morgan('dev'));


app.get('/health', async (req, res) => {
  const dbState = require('mongoose').connection.readyState; // 1 connected
  const chain = await blockchainService.getNetworkStatus().catch(() => ({ connected: false }));
  res.status(200).json({
    success: true,
    service: 'POWERGRID IT Ticketing API',
    dbConnected: dbState === 1,
    blockchain: chain,
    timestamp: new Date().toISOString()
  });
});


const api = require('./routes');
app.use('/api', api);


app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` POWERGRID IT Ticketing API running on port ${PORT}`);
  console.log(` Health: http://localhost:${PORT}/health`);
});

module.exports = app;


