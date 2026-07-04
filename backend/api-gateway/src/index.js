/**
 * API Gateway - Entry Point
 * Routes all requests to appropriate microservices
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/userRoutes');
const careerRoutes = require('./routes/careerRoutes');
const adminRoutes = require('./routes/adminRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const authMiddleware = require('./middleware/authMiddleware');
const errorHandler = require('./middleware/errorHandler');
const { runMigrations } = require('./config/migrations');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Gateway healthy', timestamp: new Date() });
});

// Public routes
app.use('/api/auth', require('./routes/authRoutes'));

// Assessment routes (assessment list available without auth, but submission requires auth)
app.use('/api/assessment', assessmentRoutes);

// Admin routes (no auth required for demo)
app.use('/api/admin', adminRoutes);

// Protected routes
app.use('/api/user', authMiddleware, userRoutes);
app.use('/api/career', authMiddleware, careerRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const startServer = async () => {
  try {
    await runMigrations();
  } catch (err) {
    console.warn('Migration process finished with issues:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 API Gateway running on port ${PORT}`);
  });
};

startServer();

module.exports = app;
