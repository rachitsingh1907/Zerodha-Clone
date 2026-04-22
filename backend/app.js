require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const { userVerification } = require("./middlewares/authMiddleware");
const {
  getAllHoldings,
  getAllPositions,
  getAllOrders,
  createOrder,
} = require("./controllers/dataController");

const app = express();
const allowedLocalOrigins = new Set([
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3010",
]);
const allowedConfiguredOrigins = new Set(
  (process.env.CLIENT_URLS || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
);

const isAllowedOrigin = (origin) => {
  if (!origin) {
    return true;
  }

  if (allowedLocalOrigins.has(origin) || allowedConfiguredOrigins.has(origin)) {
    return true;
  }

  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.hostname.endsWith(".onrender.com");
  } catch (error) {
    return false;
  }
};

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(bodyParser.json());
app.use(cookieParser());

app.use("/", authRoutes);
app.get("/allHoldings", getAllHoldings);
app.get("/allPositions", getAllPositions);
app.get("/allOrders", getAllOrders);
app.post("/newOrder", userVerification, createOrder);

module.exports = app;
