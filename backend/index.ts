import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { prettyJSON } from "hono/pretty-json";

import auth from "./src/routes/auth";
import attractions from "./src/routes/attractions";
import accommodations from "./src/routes/accommodations";
import rooms from "./src/routes/rooms";
import bookings from "./src/routes/bookings";
import dashboard from "./src/routes/dashboard";

const app = new Hono();

// Middleware
app.use("*", logger());
app.use("*", prettyJSON());
app.use(
  "*",
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// Health check
app.get("/", (c) => c.json({ success: true, message: "TripStay API is running 🚀", version: "1.0.0" }));
app.get("/health", (c) => c.json({ success: true, status: "healthy", timestamp: new Date().toISOString() }));

// Routes
app.route("/api/auth", auth);
app.route("/api/attractions", attractions);
app.route("/api/accommodations", accommodations);
app.route("/api/rooms", rooms);
app.route("/api/bookings", bookings);
app.route("/api/dashboard", dashboard);

// 404 fallback
app.notFound((c) => c.json({ success: false, message: "Route not found" }, 404));

// Error handler
app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json({ success: false, message: "Internal server error" }, 500);
});

const PORT = Number(process.env.PORT) || 3001;

export default {
  port: PORT,
  fetch: app.fetch,
};

console.log(`🚀 TripStay API running at http://localhost:${PORT}`);