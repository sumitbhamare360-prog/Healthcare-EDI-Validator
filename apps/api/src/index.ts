import "dotenv/config";
import cors from "cors";
import rateLimit from "express-rate-limit";
import express from "express";
import { v4 as uuidv4 } from "uuid";

import { env } from "./config/env";
import { supabase } from "./config/supabase";
import { errorHandler } from "./middleware/errorHandler";
import { logger } from "./middleware/logger";
import { requireAuth } from "./middleware/auth";
import chatRoutes from "./routes/chat";
import dashboardRoutes from "./routes/dashboard";
import parseRoutes from "./routes/parse";
import providerRoutes from "./routes/provider";
import uploadRoutes from "./routes/upload";
import translateRoutes from "./routes/translate";
import validateRoutes from "./routes/validate";

const app = express();

// 1. CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? ['http://localhost:3000'],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
  credentials: true,
}));

// 2. Request correlation ID
app.use((req, _res, next) => {
  req.headers['x-request-id'] = (req.headers['x-request-id'] as string) ?? uuidv4();
  next();
});

// 3. Rate limiters
const globalLimiter = rateLimit({ windowMs: 60_000, max: 120 });
const uploadLimiter = rateLimit({
  windowMs: 60_000, max: 20,
  message: { error: 'Too many uploads. Try again in a minute.' },
});
const chatLimiter = rateLimit({
  windowMs: 60_000, max: 30,
  message: { error: 'Too many AI requests. Please slow down.' },
});

app.use(globalLimiter);

app.use(express.json({ limit: "5mb" }));
app.use(logger);

app.get("/health", (_req, res) => res.json({ status: "ok", service: "api-gateway" }));
app.get("/config/storage-mode", (_req, res) => {
  res.json({ mode: process.env.SUPABASE_URL ? 'supabase' : 'memory' });
});

app.use("/upload", requireAuth, uploadLimiter, uploadRoutes);
app.use("/parse", requireAuth, parseRoutes);
app.use("/validate", requireAuth, validateRoutes);
app.use("/chat", requireAuth, chatLimiter, chatRoutes);
app.use("/translate", requireAuth, translateRoutes);
app.use("/dashboard", requireAuth, dashboardRoutes);
app.use("/ai-provider", requireAuth, providerRoutes);

app.use(errorHandler);

app.listen(env.port, () => {
  if (!process.env.SUPABASE_URL) {
    console.warn('⚠️  WARN: Supabase not configured — using ephemeral in-memory storage.');
  }
  console.log(`API gateway listening on ${env.port}`);
});
