import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { IUser } from "./auth.interface";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { config } from "../../config/env";

const signupUserIntoDB = async (payLoad: IUser) => {
  const { name, email, password, role } = payLoad;
  const hashPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
        INSERT INTO users (name, email, password, role) VALUES($1, $2,$3, COALESCE($4, 'role')) RETURNING *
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
  if (user.rowCount == 0) {
    throw new Error("User not found");
  }

  const matchPassword = await bcrypt.compare(password, user.rows[0].password);
  if (!matchPassword || !email) {
    throw new Error("invalid email or password");
  }

  const jwtPayLoad = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayLoad, config.secret_key, {
    expiresIn: "1h",
  });

  const refreshToken = jwt.sign(jwtPayLoad, config.refresh_key, {
    expiresIn: "10d",
  });

  delete user.rows[0].password;

  return { accessToken, refreshToken, user: user.rows[0] };
};

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized");
  }

  const decode = jwt.verify(token as string, config.refresh_key) as JwtPayload;

  const user = await pool.query(
    `
        SELECT * FROM users WHERE email=$1`,
    [decode.email],
  );
  if (user.rowCount === 0) {
    throw new Error("User not found");
  }

  if (!user.rows[0].is_active) {
    throw new Error("forbidden");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
    role: user.rows[0].role,
  };

  const accessToken = jwt.sign(jwtPayload, config.secret_key, {
    expiresIn: "1h",
  });

  return { accessToken };
};

export const authService = {
  signupUserIntoDB,
  loginUserIntoDB,
  generateAccessToken,
};
