
// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const { rateLimit } = require("express-rate-limit");

// const authRoutes = require("./routes/auth.routes");
// const ticketRoutes = require("./routes/ticket.routes");
// const dashboardRoutes = require("./routes/dashboard.routes");
// const agentRoutes = require("./routes/agent.routes");
// const notificationRoutes = require("./routes/notification.routes");

// const notFoundMiddleware = require("./middlewares/notFound.middleware");
// const errorMiddleware = require("./middlewares/error.middleware");

// const app = express();

// const allowedOrigins = [
//   "https://support-ticket-system-r4bi.vercel.app",
//   "https://support-ticket-system-r4bi-bgonru9dj.vercel.app",
//   ...(process.env.CLIENT_URL || "")
//     .split(",")
//     .map((origin) => origin.trim())
//     .filter(Boolean),
// ];

// const isAllowedDevelopmentOrigin = (origin) => {
//   if (process.env.NODE_ENV === "production") return false;

//   try {
//     const url = new URL(origin);
//     return (
//       url.protocol === "http:" &&
//       ["localhost", "127.0.0.1"].includes(url.hostname)
//     );
//   } catch {
//     return false;
//   }
// };

// app.use(helmet());

// app.use(
//   cors({
//     origin(origin, callback) {
//       if (
//         !origin ||
//         allowedOrigins.includes(origin) ||
//         isAllowedDevelopmentOrigin(origin)
//       ) {
//         return callback(null, true);
//       }

//       return callback(new Error("CORS origin not allowed"));
//     },
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

// app.use(express.json({ limit: "10kb" }));
// app.use(express.urlencoded({ extended: true }));

// if (process.env.NODE_ENV !== "production") {
//   app.use(morgan("dev"));
// }

// const apiLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 200,
//   standardHeaders: "draft-8",
//   legacyHeaders: false,
// });

// app.use("/api", apiLimiter);

// app.get("/api/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Support Ticket API is running",
//     environment: process.env.NODE_ENV || "development",
//     timestamp: new Date().toISOString(),
//   });
// });

// app.use("/api/auth", authRoutes);
// app.use("/api/tickets", ticketRoutes);
// app.use("/api/dashboard", dashboardRoutes);
// app.use("/api/agents", agentRoutes);
// app.use("/api/notifications", notificationRoutes);

// app.use(notFoundMiddleware);
// app.use(errorMiddleware);

// module.exports = app;


// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const { rateLimit } = require("express-rate-limit");

// const authRoutes = require("./routes/auth.routes");
// const ticketRoutes = require("./routes/ticket.routes");
// const dashboardRoutes = require("./routes/dashboard.routes");
// const agentRoutes = require("./routes/agent.routes");
// const notificationRoutes = require("./routes/notification.routes");

// const notFoundMiddleware = require("./middlewares/notFound.middleware");
// const errorMiddleware = require("./middlewares/error.middleware");

// const app = express();

// const allowedOrigins = [
//   "https://support-ticket-system-r4bi.vercel.app",
//   "https://support-ticket-system-r4bi-bgonru9dj.vercel.app",
//   ...(process.env.CLIENT_URL || "")
//     .split(",")
//     .map((origin) => origin.trim())
//     .filter(Boolean),
// ];

// app.use(helmet());

// app.use(
//   cors({
//     origin(origin, callback) {
//       if (
//         !origin ||
//         allowedOrigins.includes(origin) ||
//         (process.env.NODE_ENV !== "production" &&
//           /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin))
//       ) {
//         return callback(null, true);
//       }

//       return callback(new Error("CORS origin not allowed"));
//     },
//     credentials: true,
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

// app.use(express.json({ limit: "10kb" }));
// app.use(express.urlencoded({ extended: true }));

// if (process.env.NODE_ENV !== "production") {
//   app.use(morgan("dev"));
// }

// const apiLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 200,
//   standardHeaders: "draft-8",
//   legacyHeaders: false,
// });

// app.use("/api", apiLimiter);

// app.get("/api/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Support Ticket API is running",
//     environment: process.env.NODE_ENV || "development",
//     timestamp: new Date().toISOString(),
//   });
// });

// app.use("/api/auth", authRoutes);
// app.use("/api/tickets", ticketRoutes);
// app.use("/api/dashboard", dashboardRoutes);
// app.use("/api/agents", agentRoutes);
// app.use("/api/notifications", notificationRoutes);

// app.use(notFoundMiddleware);
// app.use(errorMiddleware);

// module.exports = app;



const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { rateLimit } = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const ticketRoutes = require("./routes/ticket.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const agentRoutes = require("./routes/agent.routes");
const notificationRoutes = require("./routes/notification.routes");

const notFoundMiddleware = require("./middlewares/notFound.middleware");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Support Ticket Backend is running",
    environment: process.env.NODE_ENV,
  });
});
const allowedOrigins = [
  "http://localhost:3000",
  "https://support-ticket-system-r4bi.vercel.app",
  "https://support-ticket-system-r4bi-bgonru9dj.vercel.app",
];

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/support-ticket-system-r4bi-[a-z0-9-]+\.vercel\.app$/.test(origin)
      ) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Support Ticket API is running",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/notifications", notificationRoutes);

// Error handling
app.use(notFoundMiddleware);
app.use(errorMiddleware);

module.exports = app;
