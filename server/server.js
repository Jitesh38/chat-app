import express from "express";
import { configDotenv } from "dotenv";
import cors from "cors";
import { Server } from "socket.io";
import connectDB from "./db/index.js";
import expressRateLimit from "express-rate-limit";
import helmet from "helmet";
import xssClean from "xss-clean";
import expressMongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import morgan from "morgan";


configDotenv();

// express app
const app = express();

// Middleware setup
app.use(express.json({ limit: "4mb" }));
app.use(cors(
  {
    allowedHeaders: "*",
    origin: "*",
    methods: "*",
  }
));

// rate limit to prevent ddos attacks
// const limiter = expressRateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 100, // limit each IP to 100 requests per windowMs
// });

// app.use(limiter);

//security headers
app.use(helmet());

//prevents cross site scripting attacks
// app.use(xssClean());

//prevents sql injection attacks
// app.use(expressMongoSanitize());

//prevents http parameter pollution attacks
app.use(hpp());

if(process.env.NODE_ENV === "development"){
  app.use(morgan("dev"));
}

app.use(express.urlencoded({ extended: true }));

// Database connection
await connectDB();

// Create HTTP server from Express app
const server = app.listen(process.env.PORT || 3000, () => {
  console.log("Server is running on PORT:", server.address().port);
});

// Initialize Socket.IO with the HTTP server
export const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

// Store online users
// { userId : socketId }
export const userSocketMap = {};

// Socket.io connection handler
io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log("User connected ", userId);

  if (userId) {
    userSocketMap[userId] = socket.id;
  }

  // Emit online users to all connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  socket.on("disconnect", () => {
    console.log("User Disconnected", userId);
    delete userSocketMap[userId];
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

// Routes
import routes from "./routes/index.js";
app.use('/api/v1',routes)



