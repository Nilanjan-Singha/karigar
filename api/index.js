import express from 'express';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import passportRoutes from './routes/passport.routes.js';
import orderRoutes from './routes/order.routes.js';
import rfqRoutes from './routes/rfq.routes.js';

const PORT = Number(process.env.PORT || 5000);
const app = express();

app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'karigar-api', framework: 'express' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/passports', passportRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/rfqs', rfqRoutes);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Karigar Express API running on http://127.0.0.1:${PORT}`);
});
