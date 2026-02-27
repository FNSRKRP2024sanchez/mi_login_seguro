import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import { AppDataSource } from "./data-source";
import authRoutes from "./routes/authRoutes";
import logger from "./utils/logger";

dotenv.config();

const app = express();
// const PORT = process.env.PORT || 3001 ;
const PORT = parseInt(process.env.PORT || "4000", 10);

// Middlewares
app.use(helmet());
// app.use(cors());
app.use(cors({
  exposedHeaders: ['RateLimit-Remaining', 'RateLimit-Limit', 'RateLimit-Reset']
}));
app.use(express.json());
app.use(morgan("combined", { stream: { write: (message) => logger.info(message.trim()) } }));

// 🔥 RUTA DE PRUEBA (AQUÍ, NO ABAJO)
app.get("/", (req, res) => {
  res.send("Servidor activo");
});

// Rutas
app.use("/api/auth", authRoutes);

// Inicializar DB + servidor
AppDataSource.initialize()
  .then(() => {
    console.log("Base de datos conectada");

    const server = 
    app.listen(PORT, "127.0.0.1", () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

    // 👇 ESTO ES LA CLAVE
    server.on("error", (err) => {
      console.error("Error en servidor:", err);
    });

  })
  .catch((error) => {
    console.error("Error al conectar DB:", error);
  });

// 🔥 SOLO LOGS, SIN EXPRESS AQUÍ
process.on("uncaughtException", (err) => {
  console.error("Error no controlado:", err);
});

process.on("unhandledRejection", (err) => {
  console.error("Promesa rechazada:", err);
});


