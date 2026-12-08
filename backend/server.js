require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

// Register event listeners once at server startup
require('./listeners/notificationListener');

const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Middleware pipeline: requestLogger -> cors & json -> routers -> 404 -> errorHandler
app.use(requestLogger);
app.use(cors());
app.use(express.json());

// REST API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 and global error handlers registered last
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[SERVER] SwiftParcel API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error(`[SERVER] Failed to start: ${err.message}`);
    process.exit(1);
  });
