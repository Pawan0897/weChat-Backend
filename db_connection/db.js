
const mongoose = require("mongoose");
const { logger } = require("../Midleware/logger");

const db_connection = async () => {
  // Read and clean the connection string
  const connectionUrl = process.env.db_url?.trim();

  if (!connectionUrl) {
    logger.error("❌ MongoDB Error: db_url environment variable is missing");
    process.exit(1);
  }

  const mongoConfig = {
    autoIndex: true,
    minPoolSize: 5,
    maxPoolSize: 50,
    serverSelectionTimeoutMS: 150000000,
    socketTimeoutMS: 450000000,
    connectTimeoutMS: 100000000,
    heartbeatFrequencyMS: 100000000,
    waitQueueTimeoutMS: 50000000,
  };

  try {
    console.log("Checking MongoDB configuration...");
    console.log("MongoDB URL configured:", !!connectionUrl);

    await mongoose.connect(connectionUrl, mongoConfig);

    logger.info("✅ MongoDB Connected Successfully");
    console.log("✅ MongoDB Atlas Connected Successfully");

  } catch (error) {
    console.error("❌ MongoDB Connection Failed");
    console.error("Error name:", error.name);
    console.error("Error message:", error.message);
    console.error("Error code:", error.code || "Not provided");

    logger.error("MongoDB Connection Failed", {
      name: error.name,
      message: error.message,
      code: error.code,
    });

    process.exit(1);
  }

  mongoose.connection.on("disconnected", () => {
    logger.warn("⚠️ MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    logger.info("✅ MongoDB reconnected successfully");
  });

  mongoose.connection.on("error", (error) => {
    logger.error("MongoDB runtime error", {
      message: error.message,
    });
  });

  process.on("SIGINT", async () => {
    await mongoose.connection.close();
    console.log("🛑 MongoDB connection closed");
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    await mongoose.connection.close();
    console.log("🛑 MongoDB connection closed");
    process.exit(0);
  });
};

module.exports = { db_connection };
