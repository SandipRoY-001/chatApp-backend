import jwt from "jsonwebtoken";
import "dotenv/config";

export const generateToken = (payload: {
  name: string;
  id: string;
}): string => {
  const JWT_SECRET = process.env.JWT_SECRET || "my-secret";
  const JWT_EXP = process.env.JWT_EXP as jwt.SignOptions["expiresIn"];
  const option = { expiresIn: JWT_EXP };

  return jwt.sign(payload, JWT_SECRET, option);
};

export const verifyToken = (token: string) => {
  const JWT_SECRET = process.env.JWT_SECRET || "my-secret";

  return jwt.verify(token, JWT_SECRET);
};
