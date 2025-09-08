import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import ApiResponse from "../lib/ApiResponse.js";

export const varifyJWT = async (req, res, next) => {
  try {
    const token =
      req.cookies?.token ||
      req.header("Authorization")?.replace("Bearer ", "") ||
      req.header("token");

    if (!token) {
      return res.json(new ApiResponse(401, "Access token is required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.json(new ApiResponse(404, "User not found!"));
    }
    req.user = user;
    next()
  } catch (error) {
    console.log(error);
    return res.json(new ApiResponse(400, 'Unauthorized user'))
  }
};
