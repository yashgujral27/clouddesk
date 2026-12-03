import { prisma } from "./lib/prisma.ts";
import authRouter from "./routes/auth.ts";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import "dotenv/config";

const app = express();

const PORT = Number(process.env.PORT) || 5001;

// Allow requests from React
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
}));

// Parse JSON requests
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CloudDesk API is running"
    });
});

app.get("/api/db-check", async (_req, res) => {
  try {
    // Ask PostgreSQL how many users exist
    const userCount = await prisma.user.count();

    res.status(200).json({
      success: true,
      message: "PostgreSQL connected successfully!",
      userCount,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
    console.log(
        `CloudDesk Backend running on port ${PORT}`
    );
});
