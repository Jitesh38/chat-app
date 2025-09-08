import express from 'express';

const router = express.Router();

router.get('/status', (req, res) => res.send("server is live"));

// user routes
import userRouter from './user.routes.js';
router.use('/user', userRouter);

// message routes
import messageRoute from './message.router.js';
router.use('/message', messageRoute);

// not found route
router.use('', (req, res) => res.json({ success: false, message: "Route not found" }));

export default router;