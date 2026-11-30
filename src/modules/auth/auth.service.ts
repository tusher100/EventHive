import bcrypt from "bcryptjs";
import { pool } from "../../config/db.js";
import type { IUser } from "./auth.interface.js";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../../config/env.js";

const signupUserIntoDB = async (payLoad: IUser) => {
  const { name, email, password, role } = payLoad;
  const emailFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  if (!name || !email || !password) {
    throw new Error("Name, email, and password are required");
  }

  if (!emailFormat.test(email)) {
    throw new Error("Invalid email format");
  }

  if (role && role !== "attendee" && role !== "organizer") {
    throw new Error("Role must be attendee or organizer");
  }

  if (existingUser.rows.length > 0) {
    throw new Error("Email already registered");
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES($1, $2,$3, COALESCE($4, 'attendee')) RETURNING *
        `,
    [name, email, hashPassword, role],
  );

  delete result.rows[0].password;

  return result;
};

const loginUserIntoDB = async (payLoad: {
  email: string;
  password: string;
}) => {
  const { email, password } = payLoad;

  const user = await pool.query(
    `
        SELECT * FROM users WHERE email=$1`,
    [email],
  );

  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  if (user.rowCount === 0) {
    throw new Error("Invalid email or password!!");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword) {
    throw new Error("Invalid email or password!!");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.secret_key, {
    expiresIn: "1d",
  });

  return {
    token: accessToken,
    user: {
      id: user.rows[0].id,
      name: user.rows[0].name,
      email: user.rows[0].email,
      role: user.rows[0].role,
    },
  };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
};
