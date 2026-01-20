const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { authProxy, productProxy, stockProxy } = require('./middleware/proxyMiddleware');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'api-gateway',
    timestamp: new Date().toISOString()
  });
});

// Auth routes - no authentication required
app.use('/auth', authProxy);

// Product routes - authentication required
app.use('/products', authMiddleware, productProxy);

// Stock update route - authentication required
app.use('/stock', authMiddleware, stockProxy);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Gateway Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    service: 'api-gateway'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested endpoint does not exist'
  });
});

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
  console.log(`Auth Service: ${process.env.AUTH_SERVICE_URL || 'http://localhost:3001'}`);
  console.log(`Product Service: ${process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002'}`);
});
