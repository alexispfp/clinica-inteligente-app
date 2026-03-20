import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { httpError } from "../utils/httpError.js";
import { getEmail, getPassword, getRole, getString } from "../utils/validation.js";

// Gera JWT com role e email para autenticar o usuario.
function generateToken(user) {
  return jwt.sign({ role: user.role, email: user.email }, env.jwtSecret, {
    subject: String(user._id),
    expiresIn: "8h"
  });
}

// Registra usuario e devolve token de acesso.
export async function register(req, res, next) {
  try {
    const name = getString(req.body.name, "Nome", { max: 120 });
    const email = getEmail(req.body.email);
    const password = getPassword(req.body.password);
    const role = getRole(req.body.role);
    const phone = getString(req.body.phone, "Telefone", { required: false, max: 25 });
    const specialty =
      role === "doctor"
        ? getString(req.body.specialty, "Especialidade", { max: 120 })
        : "";

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw httpError(409, "Já existe um usuário com este e-mail.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      phone,
      specialty
    });

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        specialty: user.specialty
      }
    });
  } catch (error) {
    next(error);
  }
}

// Valida credenciais e devolve token de acesso.
export async function login(req, res, next) {
  try {
    const email = getEmail(req.body.email);
    const password = getPassword(req.body.password);

    const user = await User.findOne({ email });
    if (!user) {
      throw httpError(401, "Credenciais inválidas.");
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      throw httpError(401, "Credenciais inválidas.");
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        specialty: user.specialty
      }
    });
  } catch (error) {
    next(error);
  }
}

// Retorna o usuario autenticado pelo middleware.
export async function me(req, res) {
  res.json({ user: req.user });
}
