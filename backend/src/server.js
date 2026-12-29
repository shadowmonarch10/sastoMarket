require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');

const { initSchema } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const assistantRoutes = require('./routes/assistantRoutes');

// Make sure tables exist even if `npm run seed` was never run.
initSchema();

const app = express();

app.use(helmet({ contentSecurityPolicy: false })); // CSP disabled for local dev simplicity; enable/tune for production
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5174';
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || origin === clientUrl || /^http:\/\/localhost:\d+$/.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(morgan('dev'));

// Serve static product/category images the seed script points to.
const publicDir = path.join(__dirname, '../public');
if (fs.existsSync(publicDir)) app.use(express.static(publicDir));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'SastoMarket API' }));

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/assistant', assistantRoutes);

// SEO helper files (kept simple; see README for how to extend per-product entries)
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${process.env.CLIENT_URL || 'http://localhost:5173'}/sitemap.xml\n`);
});

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🛒 SastoMarket API running on http://localhost:${PORT}`);
});
