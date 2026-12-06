import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import config from "../config";

const generateToken = (payload: JwtPayload) => {
  return jwt.sign(payload, config.jwt_secret, {
    expiresIn: config.JWT_EXPIRES_IN,
  } as SignOptions);
};

const verifyToken = (token: string) => {
  return jwt.verify(token, config.jwt_secret);
};

export const jwtHelper = {
  generateToken,
  verifyToken,
};
