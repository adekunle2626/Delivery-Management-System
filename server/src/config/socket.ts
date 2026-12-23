import { Server } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { User } from "../models/User";
import { env } from "./env";

let io: Server;

// attaches Socket.IO to HTTP server.
export const initializeSocket = (server: HttpServer) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token || typeof token !== "string") {
        return next(new Error("Unauthorized"));
      }

      const payload = jwt.verify(token, env.accessTokenSecret) as {
        userId: string;
      };

      const user = await User.findById(payload.userId);

      if (!user || !user.isActive) {
        return next(new Error("Unauthorized"));
      }

      socket.data.user = user;

      next();
    } catch (error) {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(socket.data.user._id.toString());
    console.log(`User connected: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });

  return io;
};

// lets other parts of the backend access that instance to emit notifications.
export const getIO = () => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

export const sendNotification = (
  userId: string,
  event: string,
  data: unknown,
) => {
  if (!io) return;

  io.to(userId).emit(event, data);
};
// userId: whose room receives the notification.
// event: what happened
// data: information sent with the notification.
