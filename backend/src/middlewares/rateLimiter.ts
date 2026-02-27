// backend/src/middlewares/rateLimiter.ts
import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // máximo 5 intentos por IP
  message: { error: "Demasiados intentos fallidos. Intenta más tarde." },
  standardHeaders: true,
  legacyHeaders: false,
});




