import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { IUser } from "./auth.interface";

const signupUserIntoDB = async (payLoad: IUser) =>{
    const {name,email,password,role} = payLoad;
    const hashPassword = await bcrypt.hash(password, 10)

    const result = await pool.query(`
        INSERT INTO users (name, email, password, role) VALUES($1, $2,$3, COALESCE($4, 'role')) RETURNING *
        `,[name,email,hashPassword,role]);

    delete result.rows[0].password

    return result;
};

export const authService = {
    signupUserIntoDB,
}