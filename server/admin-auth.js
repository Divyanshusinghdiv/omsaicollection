import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { storage } from "./storage.js";

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-key-change-in-production";
const JWT_EXPIRES_IN = "24h";

/**
 * Hash a password using bcrypt
 * @param {string} password
 * @returns {Promise<string>}
 */
export async function hashPassword(password) {
  return await bcrypt.hash(password, 12);
}

/**
 * Compare a password with a hash
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function comparePassword(password, hash) {
  return await bcrypt.compare(password, hash);
}

/**
 * Generate a JWT token for admin user
 * @param {Object} adminUser
 * @param {string} adminUser.id
 * @param {string} adminUser.username
 * @param {string} adminUser.email
 * @param {string} adminUser.role
 * @returns {string}
 */
export function generateToken(adminUser) {
  return jwt.sign(
    {
      id: adminUser.id,
      username: adminUser.username,
      email: adminUser.email,
      role: adminUser.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * Verify a JWT token
 * @param {string} token
 * @returns {any}
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

/**
 * Middleware to require authentication
 */
export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : req.cookies?.adminToken || null;

    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const admin = await storage.getAdminById(decoded.id);
    if (!admin || !admin.isActive) {
      return res.status(401).json({ message: "Admin account not found or inactive" });
    }

    req.adminUser = {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    };

    next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    res.status(401).json({ message: "Authentication failed" });
  }
};

/**
 * Middleware to require specific admin role
 * @param {string[]} roles
 */
export const requireAdminRole = (roles = ["admin"]) => {
  return (req, res, next) => {
    if (!req.adminUser) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!roles.includes(req.adminUser.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }

    next();
  };
};
