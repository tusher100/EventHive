import { type Request, type Response, type NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import type { Role } from "../utils/type.js";
import { config } from "../config/env.js";
import { pool } from "../config/db.js";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      let token = req.headers.authorization?.trim();
      if (!token) {
        return res.status(401).json({
          success: false,
          message: "missing/invalid token",
        });
      }

      if (token.toLowerCase().startsWith("bearer ")) {
        token = token.slice(7).trim();
      }

      if (!token) {
        return res.status(401).json({
          success: false,
          message: "missing/invalid token",
        });
      }

      let decode: JwtPayload;
      try {
        decode = jwt.verify(token, config.secret_key) as JwtPayload;
      } catch (err) {
        return res.status(401).json({
          success: false,
          message: "missing/invalid token",
        });
      }

      const userResult = await pool.query(
        `
        SELECT * FROM users WHERE id=$1`,
        [decode.id],
      );
      const user = userResult.rows[0];

      if (!user) {
        return res.status(401).json({
          success: false,
          message: "missing/invalid token",
        });
      }

      if (roles.length > 0 && !roles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: "caller is not an organizer",
        });
      }

      req.user = user;
      next();
    } catch (error) {
      next(error);
    }
  };
};
export default auth;