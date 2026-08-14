require("dotenv").config();

const express = require("express");
const cors = require("cors");
const driver = require("./config/database");
const developerRoutes = require("./routes/developerRoutes");
const companyRoutes = require("./routes/companyRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/developers", developerRoutes);
app.use("/api/companies", companyRoutes);

// Home route
app.get("/", (req, res) => {
  res.json({
    message: "DevConnect API is running",
    status: "OK"
  });
});

// CognoDB health check
app.get("/api/health", async (req, res) => {
  const session = driver.session();

  try {
    console.log("Testing CognoDB connection...");

    const result = await session.run(
      "RETURN 1 AS connected"
    );

    const connected =
      result.records[0].get("connected").toNumber() === 1;

    console.log("✅ CognoDB connection successful");

    res.json({
      success: true,
      database: connected,
      message: "CognoDB connected successfully"
    });

  } catch (error) {
    console.error("❌ CognoDB connection error");
    console.error("Name:", error.name);
    console.error("Message:", error.message);
    console.error("Code:", error.code || "N/A");

    res.status(503).json({
      success: false,
      database: false,
      message: "CognoDB connection failed",
      error: error.message,
      code: error.code || null
    });

  } finally {
    await session.close();
  }
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 DevConnect API running on port ${PORT}`);
});