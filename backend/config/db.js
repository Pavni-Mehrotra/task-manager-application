const mongoose = require("mongoose");

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 3000;

/** Log MongoDB URI without exposing the password (development only). */
function maskMongoUri(uri) {
  if (!uri || typeof uri !== "string") return "(not set)";
  return uri.replace(/\/\/([^:]+):([^@]+)@/, "//$1:***@");
}

const connectDB = async () => {
  const isDev = process.env.NODE_ENV !== "production";

  if (isDev) {
    const uri = process.env.MONGO_URI;
    if (!uri) {
      console.warn(
        "[db] MONGO_URI is not set. Add MONGO_URI to your .env file to connect to MongoDB."
      );
    } else {
      console.log(`[db] MONGO_URI is loaded: ${maskMongoUri(uri)}`);
    }
  }

  if (!process.env.MONGO_URI) {
    console.error(
      "[db] Skipping mongoose.connect — set MONGO_URI in .env when ready."
    );
    console.error(
      "[db] Server will keep running; API routes that use the DB will fail until configured."
    );
    return;
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(
        `[db] Connection attempt ${attempt}/${MAX_RETRIES} — connecting to MongoDB...`
      );

      const conn = await mongoose.connect(process.env.MONGO_URI);

      console.log(`[db] MongoDB connected successfully: ${conn.connection.host}`);
      console.log(`[db] Database name: ${conn.connection.name}`);

      mongoose.connection.on("error", (err) => {
        console.error("[db] Mongoose connection error after connect:", err.message);
      });

      mongoose.connection.on("disconnected", () => {
        console.warn("[db] Mongoose disconnected from MongoDB.");
      });

      return;
    } catch (error) {
      console.error(
        `[db] Connection failed (attempt ${attempt}/${MAX_RETRIES}):`,
        error.message
      );
      if (error.code) {
        console.error(`[db] Error code: ${error.code}`);
      }
      if (isDev && error.message?.includes("querySrv")) {
        console.error(
          "[db] Hint: querySrv issues are often DNS/network or Atlas SRV host problems. Check VPN, firewall, and MONGO_URI."
        );
      }

      if (attempt < MAX_RETRIES) {
        console.log(
          `[db] Retrying in ${RETRY_DELAY_MS / 1000}s... (check Atlas IP allowlist, MONGO_URI, and network)`
        );
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
      } else {
        console.error(
          "[db] All MongoDB connection attempts failed. The server will keep running."
        );
        console.error(
          "[db] Suggestions: Network Access in Atlas (allow 0.0.0.0/0 for dev), correct password in URI, try another network, or use local mongodb://."
        );
        console.error(
          "[db] Database operations will error until MongoDB is reachable; restart the server after fixing the connection."
        );
      }
    }
  }
};

module.exports = connectDB;
