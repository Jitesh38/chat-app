import jwt from "jsonwebtoken";

export const generateToken = (data) => {
  const token = jwt.sign({userId:data}, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
  return token;
};
