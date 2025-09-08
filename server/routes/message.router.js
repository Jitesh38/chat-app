import express from "express";
import { varifyJWT } from "../middleware/auth.middleware.js";
import {
  getMessages,
  getUsersForSidebar,
  markMessageAsSeen,
  sendMessage,
} from "../controllers/message.controller.js";

const router = express.Router();

router.get("/users", varifyJWT, getUsersForSidebar);
router.get("/:id", varifyJWT, getMessages);
router.put('/mark/:id',varifyJWT,markMessageAsSeen);
router.post('/send/:id',varifyJWT,sendMessage);


export default router