    // backend/src/controllers/authController.ts
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User } from "../entities/User";
import logger from "../utils/logger";

const userRepository = AppDataSource.getRepository(User);

export const register = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validaciones básicas
    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña requeridos" });
    }

    // Verificar si el usuario ya existe
    const existingUser = await userRepository.findOneBy({ email });
    if (existingUser) {
      return res.status(400).json({ error: "El email ya está registrado" });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear y guardar usuario
    const user = userRepository.create({ email, password: hashedPassword });
    await userRepository.save(user);

    logger.info({ message: "Usuario registrado", email, ip: req.ip });
    res.status(201).json({ message: "Usuario creado exitosamente" });
  } catch (error) {
    logger.error({ message: "Error en registro", error, ip: req.ip });
    res.status(500).json({ error: "Error interno del servidor" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const ip = req.ip;

    if (!email || !password) {
      return res.status(400).json({ error: "Email y contraseña requeridos" });
    }

    const user = await userRepository.findOneBy({ email });
    if (!user) {
      logger.warn({ message: "Intento de login: usuario no existe", email, ip });
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      logger.warn({ message: "Intento de login: contraseña incorrecta", email, ip });
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // Generar token JWT
    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: "2h" }
    );

    logger.info({ message: "Login exitoso", email, ip });
    res.json({ token });
  } catch (error) {
    logger.error({ message: "Error en login", error, ip: req.ip });
    res.status(500).json({ error: "Error interno del servidor" });
  }
};



