import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./configs/db.js";
import authRoutes from "./routes/auth/authRoutes.js";
import residentRoutes from "./routes/resident/residentRoutes.js";
import adminRoutes from "./routes/admin/lguRoutes.js";
import dropOffRoutes from "./routes/dropOffAreaRoutes.js";
import collectorRoutes from "./routes/collector/collectorRoutes.js";
import { helmetConfig } from "./configs/helmetConfig.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import leaderboardRoutes from "./routes/leaderboardRoutes.js";
import { setIO } from "./utils/socket.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(helmetConfig);

// ADDED: PayMongo webhook needs raw body - please do not move this line above other middleware
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));

app.use(express.json());
app.use(cookieParser());

// =============================================
// UPDATED CORS to allow credentials and specify origin
const allowedOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_URL_PROD,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS not allowed for origin: ${origin}`));
  },
  credentials: true,
};

app.use(cors(corsOptions));
// END OF CORS UPDATE
// =============================================

app.get("/", (req, res) => {
  res.json({ message: "API is running" });
});

app.get("/api/route", async (req, res) => {
  const { fromLat, fromLng, toLat, toLng } = req.query;
  if (!fromLat || !fromLng || !toLat || !toLng)
    return res.status(400).json({ error: "Missing coordinates" });
  try {
    const r = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`,
      { headers: { "User-Agent": "GreenLoopApp/1.0" } }
    );
    const data = await r.json();
    if (data.code !== "Ok" || !data.routes?.length)
      return res.status(404).json({ error: "No route found" });
    const osrmRoute = data.routes[0];
    const coords = osrmRoute.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    res.json({ route: coords, distance: osrmRoute.distance, duration: osrmRoute.duration });
  } catch {
    res.status(500).json({ error: "Route fetch failed" });
  }
});

app.get("/api/geocode", async (req, res) => {
  const { address } = req.query;
  if (!address) return res.status(400).json({ error: "address required" });
  try {
    const queries = [address, address + ", Philippines"];
    for (const q of queries) {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=ph`,
        { headers: { "Accept-Language": "en", "User-Agent": "GreenLoopApp/1.0" } }
      );
      const data = await r.json();
      if (data.length > 0) return res.json({ lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
    }
    res.json(null);
  } catch {
    res.json(null);
  }
});

// AUTH
app.use("/api/auth", authRoutes);
app.use("/api/resident", residentRoutes);
app.use("/api/collector", collectorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/area", dropOffRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/leaderboard", leaderboardRoutes); // ADDED: payment routes

import http from "http"; // ADDED
import { Server } from "socket.io"; // ADDED

const server = http.createServer(app); // ADDED

// ADDED: initialize socket.io
const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin))
        return callback(null, true);
      callback(new Error(`Socket.IO CORS not allowed for origin: ${origin}`));
    },
    credentials: true,
  },
});

setIO(io); // very important

// ADDED: socket connection handler
io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  // ADDED: join rooms based on role
  socket.on("joinRoom", ({ role, residentId, collectorId }) => {
    if (role === "lgu") {
      socket.join("lgu");
      // console.log("Joined admins room");
    }

    if (role === "resident" && residentId) {
      socket.join(`resident:${residentId}`);
    }

    if (role === "collector" && collectorId) {
      socket.join(`collector:${collectorId}`);
    }
  });

  // Relay collector GPS to the resident's room
  socket.on("collector:location", ({ residentUserId, pickupId, lat, lng, distance, duration }) => {
    if (residentUserId && lat && lng) {
      io.to(`resident:${residentUserId}`).emit("collector:location", { pickupId, lat, lng, distance, duration });
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", socket.id);
  });
});

// CHANGED: use server.listen instead of app.listen
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
