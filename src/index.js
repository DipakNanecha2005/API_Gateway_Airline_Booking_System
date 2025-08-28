import express from "express";
import {
  AUTH_SERVICE_PATH,
  BOOKING_SERVICE_PATH,
  FLIGHT_SERVICE_PATH,
  PORT,
  REMINDER_SERVICE_PATH,
} from "./config/serverConfig.js";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";
import rateLimit from "express-rate-limit";
import { formatDuration } from "./utils/helper.js";

const app = express();

// rate limit
const limiter = (() => {
  const RATE_LIMIT_MAX_REQUEST = 5,
    RATE_LIMIT_TIME = 2 * 60 * 1000, // 2 minutes
    RATE_LIMIT_RETRY_AFTER = formatDuration(RATE_LIMIT_TIME);

  return rateLimit({
    windowMs: RATE_LIMIT_TIME,
    limit: (req, res) => {
      return RATE_LIMIT_MAX_REQUEST;
    },
    handler: (req, res, next, options) => {
      res.status(429).json({
        message: "Too many requests from this IP, please try again later.",
        retryAfter: RATE_LIMIT_RETRY_AFTER,
      });
    },
  });
})();

app.use(morgan("combined"));
app.use(limiter);

// Flight Service
app.use(
  "/flightService",
  createProxyMiddleware({
    target: FLIGHT_SERVICE_PATH,
    changeOrigin: true,
    pathRewrite: {
      "^/flightService": "",
    },
  })
);

// Auth Service
app.use(
  "/authService",
  createProxyMiddleware({
    target: AUTH_SERVICE_PATH,
    changeOrigin: true,
    pathRewrite: {
      "^/authService": "",
    },
  })
);

// Booking Service
app.use(
  "/bookingService",
  createProxyMiddleware({
    target: BOOKING_SERVICE_PATH,
    changeOrigin: true,
    pathRewrite: {
      "^/bookingService": "",
    },
  })
);

// Reminder Service
app.use(
  "/reminderService",
  createProxyMiddleware({
    target: REMINDER_SERVICE_PATH,
    changeOrigin: true,
    pathRewrite: {
      "^/reminderService": "",
    },
  })
);

app.get("/health-check", (_, res) => {
  res.status(200).json({ check: true, service: "API Gateway" });
});

app.listen(PORT, () => {
  console.log(`API Gateway - running on http://localhost:${PORT}`);
});
