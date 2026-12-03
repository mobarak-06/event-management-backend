import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import { passwordHelper } from "../../utils/passwordHelper";
import type { IRegisterUser } from "./auth.interface";
import { jwtHelper } from "../../utils/jwtHelper";
import AppError from "../../errors/AppError";

const registerUserIntoDB = async (payload: IRegisterUser) => {
  let { name, email, password, role } = payload;

  name = name?.trim();

  if (!name) {
    throw new AppError(400, "Name is required");
  }

  email = email?.trim().toLowerCase();

  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  if (!email || !emailRegex.test(email)) {
    throw new AppError(400, "Please provide a valid email");
  }

  if (!password) {
    throw new AppError(400, " Password is required");
  }

  if (role && !["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid user role");
  }

  const existingUser = await pool.query(
    `SELECT id FROM users WHERE email = $1`,
    [email],
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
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
  email = email?.trim().toLowerCase();

  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  if (!email || !emailRegex.test(email)) {
    throw new AppError(400, "Please provide a valid email");
  }

  if (!password || !password.trim()) {
    throw new AppError(400, "Password is required");
  }

  const isUserExists = await pool.query(
    `
            SELECT id, name, email, password, role FROM users 
            WHERE email = $1
        `,
    [email],
  );

  const user = isUserExists.rows[0];

   if (!user) {
     throw new AppError(401, "Invalid email or password");
   }

  const matchPassword = await bcrypt.compare(password, user.password);

 if (!matchPassword) {
   throw new AppError(401, "Invalid email or password");
 }

  const jwtPayload = {
    id: isUserExists.rows[0].id,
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
