import "dotenv/config";

const parseOrigins = (rawOrigin) =>
  (rawOrigin || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/devsparks",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  adminApiKey: process.env.ADMIN_API_KEY || "",
  adminEmail: process.env.ADMIN_EMAIL?.trim().toLowerCase() || "",
  adminPassword: process.env.ADMIN_PASSWORD || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  smtp: {
    host: process.env.SMTP_HOST?.trim() || "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER?.trim() || "",
    pass: process.env.SMTP_PASS?.trim() || "",
    receiverEmail: process.env.CONTACT_RECEIVER_EMAIL?.trim() || "",
  },
};
