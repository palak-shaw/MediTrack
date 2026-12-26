const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const dashboardRoutes = require("./routes/dashboardRoutes");
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const availabilityRoutes = require("./routes/availabilityRoutes");

const app = express();

// Render proxy ke peeche chalta hai (rate limit aur cookies ke liye zaroori)
app.set("trust proxy", 1);

// Security headers (images https/data allow, warna Cloudinary/QR images block ho sakti hain)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": ["'self'", "data:", "blob:", "https:"],
      },
    },
  })
);

// CORS (production me sirf CLIENT_URL, local dev me 5173 bhi allowed)
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.NODE_ENV !== "production" && "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Request parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// General API rate limit
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
  })
);

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "MediTrack API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/availability", availabilityRoutes);

// Unknown API routes ke liye 404
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});

// Frontend (React build) serve karo
const distPath = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(distPath));

// React Router ke liye: baaki sab GET/HEAD requests par index.html
app.use((req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD") {
    return res.sendFile(path.join(distPath, "index.html"));
  }
  next();
});

// Central error handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.statusCode || 500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

module.exports = app;











// const path = require("path");
// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const cookieParser = require("cookie-parser");
// const morgan = require("morgan");
// const rateLimit = require("express-rate-limit");
// const dashboardRoutes = require("./routes/dashboardRoutes");
// const authRoutes = require("./routes/authRoutes");
// const patientRoutes = require("./routes/patientRoutes");
// const appointmentRoutes = require("./routes/appointmentRoutes");
// const doctorRoutes = require("./routes/doctorRoutes");
// const availabilityRoutes = require("./routes/availabilityRoutes");

// const app = express();

// // Render proxy ke peeche chalta hai (rate limit aur cookies ke liye zaroori)
// app.set("trust proxy", 1);

// // Security headers (images https/data allow, warna Cloudinary/QR images block ho sakti hain)
// app.use(
//   helmet({
//     contentSecurityPolicy: {
//       directives: {
//         ...helmet.contentSecurityPolicy.getDefaultDirectives(),
//         "img-src": ["'self'", "data:", "blob:", "https:"],
//       },
//     },
//   })
// );

// // CORS
// app.use(
//   cors({
//     origin: process.env.CLIENT_URL,
//     credentials: true,
//   })
// );

// // Request parsing
// app.use(express.json({ limit: "10kb" }));
// app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());

// // Logging
// // if (process.env.NODE_ENV === "development") {
// //   app.use(morgan("dev"));
// // }
// // Logging
// app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// // General API rate limit
// app.use(
//   "/api",
//   rateLimit({
//     windowMs: 15 * 60 * 1000,
//     limit: 200,
//     standardHeaders: "draft-8",
//     legacyHeaders: false,
//   })
// );

// // Health check
// app.get("/api/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "MediTrack API is running",
//     timestamp: new Date().toISOString(),
//   });
// });

// app.use("/api/dashboard", dashboardRoutes);
// app.use("/api/auth", authRoutes);
// app.use("/api/patients", patientRoutes);
// app.use("/api/appointments", appointmentRoutes);
// app.use("/api/doctors", doctorRoutes);
// app.use("/api/availability", availabilityRoutes);

// // Unknown API routes ke liye 404
// app.use("/api", (req, res) => {
//   res.status(404).json({
//     success: false,
//     message: "API route not found",
//   });
// });

// // Frontend (React build) serve karo
// const distPath = path.join(__dirname, "..", "frontend", "dist");
// app.use(express.static(distPath));

// // React Router ke liye: baaki sab GET requests par index.html
// app.use((req, res, next) => {
//   if (req.method === "GET") {
//     return res.sendFile(path.join(distPath, "index.html"));
//   }
//   next();
// });

// // Central error handler
// app.use((err, req, res, next) => {
//   console.error(err);

//   res.status(err.statusCode || 500).json({
//     success: false,
//     message:
//       process.env.NODE_ENV === "production"
//         ? "Internal server error"
//         : err.message,
//   });
// });

// module.exports = app;