require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
try {
if (!process.env.MONGODB_URI) {
throw new Error("MONGODB_URI is missing");
}

// Connect to MongoDB Atlas
await connectDB();

// Start Express server
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});

server.on("error", (error) => {
  console.error("Server error:", error);
  process.exit(1);
});

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  server.close(async () => {
    try {
      const mongoose = require("mongoose");

      await mongoose.connection.close();

      console.log("MongoDB connection closed");

      process.exit(0);
    } catch (error) {
      console.error("Shutdown error:", error.message);
      process.exit(1);
    }
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

} catch (error) {
console.error("Server startup failed:", error);
process.exit(1);
}
};

startServer();
