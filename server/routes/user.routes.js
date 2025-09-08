import { Router } from "express";
import { signin, signup, updateUser, checkAuth } from "../controllers/user.controller.js";
import { varifyJWT } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", signup);
router.post("/signin", signin);
router.put("/update-profile", varifyJWT, updateUser);
router.get("/checkAuth", varifyJWT, checkAuth);

export default router;
