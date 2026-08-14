const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const authRoutes = require('../server/routes/authRoutes');
const userRoutes = require('../server/routes/userRoutes');
const categoryRoutes = require('../server/routes/categoryRoutes');
const brandRoutes = require('../server/routes/brandRoutes');
const unitRoutes = require('../server/routes/unitRoutes');
const warehouseRoutes = require('../server/routes/warehouseRoutes');
const productRoutes = require('../server/routes/productRoutes');
const customerRoutes = require('../server/routes/customerRoutes');
const supplierRoutes = require('../server/routes/supplierRoutes');
const expenseCategoryRoutes = require('../server/routes/expenseCategoryRoutes');
const expenseRoutes = require('../server/routes/expenseRoutes');
const purchaseRoutes = require('../server/routes/purchaseRoutes');
const saleRoutes = require('../server/routes/saleRoutes');
const dashboardRoutes = require('../server/routes/dashboardRoutes');
const settingRoutes = require('../server/routes/settingRoutes');
const paymentRoutes = require('../server/routes/paymentRoutes');
const reportRoutes = require('../server/routes/reportRoutes');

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

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running on Vercel Serverless' });
});

const errorHandler = require('../server/middlewares/errorHandler');
app.use(errorHandler);

module.exports = app;
