const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

// Import database connection
const { testConnection } = require("./config/db");

// Import middleware
const { globalErrorHandler, notFound } = require("./middleware/errorHandler");

// Import routes
const authRoutes = require("./routes/auth");
const donorRoutes = require("./routes/donors");
const recipientRoutes = require("./routes/recipients");
const hospitalRoutes = require("./routes/hospitals");
const staffRoutes = require("./routes/staff");
const adminRoutes = require("./routes/admin");

// Create Express app
const app = express();

// ============================================================================
// SECURITY MIDDLEWARE
// ============================================================================

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use("/api/", limiter);

// CORS configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN || "http://localhost:3000",
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use(cors(corsOptions));

// ============================================================================
// GENERAL MIDDLEWARE
// ============================================================================

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Trust proxy (for rate limiting behind reverse proxy)
app.set("trust proxy", 1);

// ============================================================================
// API ROUTES
// ============================================================================

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "orgaNation API is running!",
    timestamp: new Date().toISOString(),
    version: process.env.APP_VERSION || "1.0.0",
    environment: process.env.NODE_ENV || "development",
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/donors", donorRoutes);
app.use("/api/recipients", recipientRoutes);
app.use("/api/hospitals", hospitalRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/admin", adminRoutes);

// Welcome message for root endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to orgaNation API",
    description: "Organ Transplant Management System - Local Development",
    version: process.env.APP_VERSION || "1.0.0",
    documentation: "/api/health",
    endpoints: {
      authentication: "/api/auth",
      donors: "/api/donors",
      recipients: "/api/recipients",
      hospitals: "/api/hospitals",
      staff: "/api/staff",
      admin: "/api/admin",
    },
  });
});

// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

// Handle 404 errors
app.use(notFound);

// Global error handler
app.use(globalErrorHandler);

// ============================================================================
// SERVER STARTUP
// ============================================================================

const PORT = process.env.PORT || 5000;
const HOST = process.env.HOST || "localhost";

// Start server function
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();

    // Start the server
    const server = app.listen(PORT, HOST, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════════════════════════╗
║                                                                               ║
║                          🏥 orgaNation Server Started 🏥                    ║
║                                                                               ║
║  Environment: ${
        process.env.NODE_ENV || "development"
      }                                                      ║
║  Server URL:  http://${HOST}:${PORT}                                          ║
║  API Health:  http://${HOST}:${PORT}/api/health                               ║
║  Frontend:    http://localhost:3000 (when React app is running)               ║
║                                                                               ║
║  📊 API Endpoints:                                                            ║
║    • Authentication: /api/auth                                                 ║
║    • Donors:        /api/donors                                               ║
║    • Recipients:    /api/recipients                                           ║
║    • Hospitals:     /api/hospitals                                            ║
║    • Medical Staff: /api/staff                                                ║
║    • Admin:         /api/admin                                                ║
║                                                                               ║
║  🔒 Security Features Enabled:                                                ║
║    • CORS Protection                                                          ║
║    • Rate Limiting                                                            ║
║    • Helmet Security Headers                                                  ║
║    • JWT Authentication                                                       ║
║                                                                               ║
║  📋 Remember to:                                                              ║
║    • Import database schema: database/schema.sql                              ║
║    • Copy .env.example to .env and configure                                 ║
║    • Start React frontend on port 3000                                       ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
            `);
    });

    // Graceful shutdown
    process.on("SIGTERM", () => {
      console.log("SIGTERM received, shutting down gracefully");
      server.close(() => {
        console.log("Process terminated");
        process.exit(0);
      });
    });

    process.on("SIGINT", () => {
      console.log("SIGINT received, shutting down gracefully");
      server.close(() => {
        console.log("Process terminated");
        process.exit(0);
      });
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

// Start the server
startServer();

module.exports = app;
