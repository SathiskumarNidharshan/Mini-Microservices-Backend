const { createProxyMiddleware } = require('http-proxy-middleware');
require('dotenv').config();

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const PRODUCT_SERVICE_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';

// Error handler for proxy errors
const handleProxyError = (err, req, res) => {
  console.error('Proxy error:', err.message);
  
  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      error: 'Service unavailable',
      message: 'The requested service is currently unavailable. Please try again later.'
    });
  }

  res.status(500).json({
    error: 'Internal server error',
    message: 'An error occurred while processing your request'
  });
};

// Auth service proxy
const authProxy = createProxyMiddleware({
  target: AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/auth': '/auth'
  },
  onError: handleProxyError,
  onProxyReq: (proxyReq, req, res) => {
    // Forward original headers
    if (req.headers['content-type']) {
      proxyReq.setHeader('Content-Type', req.headers['content-type']);
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    // Clean up response if needed
    if (proxyRes.statusCode >= 500) {
      // Don't expose internal service errors
      res.status(503).json({
        error: 'Service unavailable',
        message: 'The authentication service is currently unavailable'
      });
    }
  }
});

// Product service proxy
const productProxy = createProxyMiddleware({
  target: PRODUCT_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/products': '/products'
  },
  onError: handleProxyError,
  onProxyReq: (proxyReq, req, res) => {
    // Forward user info from JWT to product service
    if (req.user) {
      proxyReq.setHeader('X-User-Id', req.user.user_id);
      proxyReq.setHeader('X-Company-Id', req.user.company_id);
      proxyReq.setHeader('X-User-Role', req.user.role);
    }
    if (req.headers['content-type']) {
      proxyReq.setHeader('Content-Type', req.headers['content-type']);
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    // Clean up response if needed
    if (proxyRes.statusCode >= 500) {
      // Don't expose internal service errors
      res.status(503).json({
        error: 'Service unavailable',
        message: 'The product service is currently unavailable'
      });
    }
  }
});

// Stock service proxy (maps /stock/* to /products/stock/*)
const stockProxy = createProxyMiddleware({
  target: PRODUCT_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/stock': '/products/stock'
  },
  onError: handleProxyError,
  onProxyReq: (proxyReq, req, res) => {
    // Forward user info from JWT to product service
    if (req.user) {
      proxyReq.setHeader('X-User-Id', req.user.user_id);
      proxyReq.setHeader('X-Company-Id', req.user.company_id);
      proxyReq.setHeader('X-User-Role', req.user.role);
    }
    if (req.headers['content-type']) {
      proxyReq.setHeader('Content-Type', req.headers['content-type']);
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    // Clean up response if needed
    if (proxyRes.statusCode >= 500) {
      // Don't expose internal service errors
      res.status(503).json({
        error: 'Service unavailable',
        message: 'The product service is currently unavailable'
      });
    }
  }
});

module.exports = {
  authProxy,
  productProxy,
  stockProxy
};
