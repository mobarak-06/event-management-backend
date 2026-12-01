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

const loginUser = async (email: string, password: string) => {
  const isUserExists = await pool.query(
    `
            SELECT * FROM user 
            WHERE email = $1
        `,
    [email],
  );

  const user = isUserExists.rows[0].password;

  const matchPassword = await bcrypt.compare(password, user);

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

  return { user, token };
};

export const authService = {
  registerUserIntoDB,
  loginUser,
};
