import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import { passwordHelper } from "../../utils/passwordHelper";
import type { IRegisterUser } from "./auth.interface";
import { jwtHelper } from "../../utils/jwtHelper";

const registerUserIntoDB = async (payload: IRegisterUser) => {
  const { name, email, password, role } = payload;

  // Check existing user
  const existingUser = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new Error("Email already exists!");
  }

  const hashPassword = await passwordHelper.hashPassword(password);

  const result = await pool.query(
    `  
      INSERT INTO users (name, email, password, role)
      VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      RETURNING *
      `,
    [name, email, hashPassword, role ?? null],
  );

  delete result.rows[0].password;

  return result;
};

const loginUserIntoDB = async (email: string, password: string) => {
  const isUserExists = await pool.query(
    `
            SELECT id, name, email, password, role FROM users 
            WHERE email = $1
        `,
    [email],
  );

  const user = isUserExists.rows[0];

  const matchPassword = await bcrypt.compare(password, user.password);

  if (!isUserExists || !matchPassword) {
    throw new Error(" invalid email or password ");
  }

  const jwtPayload = {
    id: isUserExists.rows[0].id,
    name: isUserExists.rows[0].name,
    email: isUserExists.rows[0].email,
    role: isUserExists.rows[0].role,
  };

  const token = jwtHelper.generateToken(jwtPayload);

  delete user.password;

  return { user, token };
};

export const authService = {
  registerUserIntoDB,
  loginUserIntoDB,
};
