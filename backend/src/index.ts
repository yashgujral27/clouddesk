import express from "express";
import cors from "cors";
import "dotenv/config";

const app = express();

const PORT = Number(process.env.PORT) || 5001;

// Allow requests from React
app.use(cors({
    origin: "http://localhost:5173"
}));

// Parse JSON requests
app.use(express.json());

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "CloudDesk API is running"
    });
});

app.listen(PORT, () => {
    console.log(
        `CloudDesk Backend running on port ${PORT}`
    );
});