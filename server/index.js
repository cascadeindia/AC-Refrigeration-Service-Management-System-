const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const errorMiddleware = require('./middleware/errorMiddleware');
const healthRoutes = require('./routes/healthRoutes');
const userRoutes = require('./routes/userRoutes');
const dbRoutes = require('./routes/dbRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const pool = require('./Database/db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routing
app.use('/api/health', healthRoutes);
app.use('/api/users', userRoutes);
app.use('/api/db', dbRoutes);
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Root route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// 404 Handler for undefined routes
app.use((req, res, next) => {
  res.status(404);
  const error = new Error(`Not Found - ${req.originalUrl}`);
  next(error);
});

// Custom Error Middleware
app.use(errorMiddleware);

// Start server
app.listen(PORT, async () => {
  console.log('-------------------------------------------');
  console.log(`🚀 Server is flying on port ${PORT}`);
  console.log(`🔗 Local: http://localhost:${PORT}`);
  
  try {
    await pool.query('SELECT NOW()');
    console.log(`✅ Database: Connected to Neon PostgreSQL`);
  } catch (err) {
    console.log(`❌ Database: Connection failed! (${err.message})`);
  }
  
  console.log(`📍 Health Check: http://localhost:${PORT}/api/health`);
  console.log('-------------------------------------------');
});
