const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const swaggerDocs = require('./config/swagger');

// Load env vars
dotenv.config();

const app = express();

// Security Middlewares
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());

// Serve local uploaded images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Body Parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const brandRoutes = require('./routes/brandRoutes');
const unitRoutes = require('./routes/unitRoutes');
const warehouseRoutes = require('./routes/warehouseRoutes');
const productRoutes = require('./routes/productRoutes');
const customerRoutes = require('./routes/customerRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const expenseCategoryRoutes = require('./routes/expenseCategoryRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const saleRoutes = require('./routes/saleRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const settingRoutes = require('./routes/settingRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reportRoutes = require('./routes/reportRoutes');

const rateLimit = require('express-rate-limit');

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5000, // Allow up to 5000 requests per 15 minutes for POS and polling
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/units', unitRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/expense-categories', expenseCategoryRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);

// Serve static client frontend build if available
const fs = require('fs');
const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/api-docs')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  // Root Landing Route fallback
  app.get('/', (req, res) => {
    res.status(200).send(`
      <div style="font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; padding: 60px 20px; background-color: #0f172a; color: #ffffff; min-height: 100vh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <div style="background-color: rgba(30, 41, 59, 0.8); border: 1px solid rgba(51, 65, 85, 1); padding: 40px; border-radius: 24px; max-w: 600px; shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.5);">
          <h1 style="color: #38bdf8; font-size: 28px; margin-bottom: 10px;">🚀 Carwo Diiriye Backend API</h1>
          <p style="color: #4ade80; font-size: 18px; font-weight: bold; margin-bottom: 10px;">Status: 100% Live & Running Successfully!</p>
          <p style="color: #94a3b8; font-size: 14px; margin-bottom: 30px;">Node.js Express API Server and PostgreSQL Database are active.</p>
          <div style="display: flex; gap: 12px; justify-content: center;">
            <a href="/api-docs" style="background-color: #0284c7; color: white; padding: 10px 20px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 14px;">Swagger API Docs</a>
            <a href="/api/health" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 14px;">API Health Check</a>
          </div>
        </div>
      </div>
    `);
  });
}

// Test Route
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running' });
});

// Centralized Error Handler
const errorHandler = require('./middlewares/errorHandler');
app.use(errorHandler);

const https = require('https');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);

  // Keep-alive self-ping every 10 minutes to keep Render free instance active
  setInterval(() => {
    https.get('https://carwo-diiriye.onrender.com/api/health', (res) => {
      console.log('Keep-alive ping status:', res.statusCode);
    }).on('error', (err) => {
      console.error('Keep-alive ping error:', err.message);
    });
  }, 10 * 60 * 1000);
});
