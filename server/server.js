require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const { startEscrowReleaseJob, runEscrowRelease } = require('./jobs/releaseEscrow');
const csrf = require('./middleware/csrf');
const clientOrigins = require('./config/clientOrigins');

const app = express();

app.set('trust proxy', 1);

const cached = global.mongooseConnection || (global.mongooseConnection = {
  conn: null,
  promise: null
});

async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI, { bufferCommands: false })
      .then((connection) => {
        console.log('MongoDB connected');
        return connection;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

app.use(cors({
  origin: clientOrigins,
  credentials: true
}));

app.get('/api/cron/release-escrow', async (req, res) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.get('authorization') !== `Bearer ${secret}`) {
    return res.status(401).json({ success: false });
  }

  try {
    await connectDB();
    await runEscrowRelease();
    return res.json({ success: true });
  } catch (err) {
    console.error('Escrow release failed:', err);
    return res.status(500).json({ success: false });
  }
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

app.use('/api/webhooks', require('./routes/webhook.routes'));
app.use(express.json());
app.use(cookieParser());

app.use('/api', csrf.protect);

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/products', require('./routes/product.routes'));
app.use('/api/vendors', require('./routes/vendor.routes'));
app.use('/api/orders', require('./routes/order.routes'));
app.use('/api/reviews', require('./routes/review.routes'));

app.get('/', (req, res) => res.send('API running'));

if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  connectDB()
    .then(() => {
      startEscrowReleaseJob();
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err.message);
      process.exit(1);
    });
}

module.exports = app;
