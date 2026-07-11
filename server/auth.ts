import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

// Lazy-loaded or fallback JWT Secret
const getJwtSecret = (): string => {
  return process.env.JWT_SECRET || "sandbox_default_jwt_secret_key_2026";
};

// Types for authenticated requests
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// Compare password with hashed version
export async function comparePasswords(password: string, hashed: string): Promise<boolean> {
  return bcrypt.compare(password, hashed);
}

// Generate JWT Token
export function generateToken(user: { id: string; email: string; name: string }): string {
  const secret = getJwtSecret();
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    secret,
    { expiresIn: "7d" } // Valid for 7 days
  );
}

// Middleware to verify JWT Token
export function authenticateToken(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <TOKEN>

  if (!token) {
    res.status(401).json({ error: "Access token missing. Please log in." });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as { id: string; email: string; name: string };
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: "Invalid or expired token. Access denied." });
    return;
  }
}
