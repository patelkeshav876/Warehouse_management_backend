const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
const corsOptions = {
  origin: 'https://niswarth-five.vercel.app',
  credentials: true,
};
app.use(cors(corsOptions));
app.use(express.json());

// Database Connection with proper error handling
const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/warehouse-management';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    console.log('✅ MongoDB Connected');
  } catch (err) {
    console.error('❌ MongoDB Connection Error:', err.message);
  }
};

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'WMS Backend API is running' });
});

// Health check
app.get('/api/health', (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.json({ 
    status: 'ok',
    mongodb: mongoStatus,
    timestamp: new Date().toISOString()
  });
});

// Metrics endpoint
const serverStart = new Date();
app.get('/api/metrics', (req, res) => {
  const uptimeSeconds = Math.floor((Date.now() - serverStart.getTime()) / 1000);
  res.json({
    startedAt: serverStart.toISOString(),
    uptimeSeconds,
    activeUsers: 123,
    warehouses: 50,
    itemsInward: 8400000,
    itemsOutward: 2100000
  });
});

// Import and mount all routes
try {
  const authRoutes = require('./routes/auth');
  app.use('/api/auth', authRoutes);
  console.log('✅ Auth routes loaded');
} catch (err) {
  console.log('⚠️ Auth routes not found:', err.message);
}

try {
  const transactionRoutes = require('./routes/transactions');
  app.use('/api/transactions', transactionRoutes);
  console.log('✅ Transaction routes loaded');
} catch (err) {
  console.log('⚠️ Transaction routes not found:', err.message);
}

try {
  const reportsRouter = require('./routes/reports');
  app.use('/api/reports', reportsRouter);
  console.log('✅ Reports routes loaded');
} catch (err) {
  console.log('⚠️ Reports routes not found:', err.message);
}

try {
  const userRoutes = require('./routes/userRoutes');
  app.use('/api/users', userRoutes);
  console.log('✅ User routes loaded');
} catch (err) {
  console.log('⚠️ User routes not found:', err.message);
}

try {
  const ordersRouter = require('./routes/orders');
  app.use('/api/orders', ordersRouter);
  console.log('✅ Orders routes loaded');
} catch (err) {
  console.log('⚠️ Orders routes not found:', err.message);
}

try {
  const productsRouter = require('./routes/products');
  app.use('/api/products', productsRouter);
  console.log('✅ Products routes loaded');
} catch (err) {
  console.log('⚠️ Products routes not found:', err.message);
}

try {
  const analyticsRouter = require('./routes/analytics');
  app.use('/api/analytics', analyticsRouter);
  console.log('✅ Analytics routes loaded');
} catch (err) {
  console.log('⚠️ Analytics routes not found:', err.message);
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(err.status || 500).json({ 
    message: err.message || 'Something went wrong!', 
    error: process.env.NODE_ENV === 'development' ? err : {} 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start server and connect to database
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
