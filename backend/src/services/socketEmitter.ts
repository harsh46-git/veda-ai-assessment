import { Server as SocketIOServer } from "socket.io";
import type { Server as HTTPServer } from "http";
import { redisSubscriber, CHANNELS } from "./redis";
import { config } from "../config";

let io: SocketIOServer | null = null;

export function initSocketServer(httpServer: HTTPServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: [config.frontendUrl, "http://localhost:3000", "http://localhost:5173"],
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  io.on("connection", (socket) => {
    console.log(`[socket] client connected: ${socket.id}`);

    // Client subscribes to a specific assignment's progress
    socket.on("subscribe", ({ assignmentId }: { assignmentId: string }) => {
      if (!assignmentId) return;
      socket.join(`assignment:${assignmentId}`);
      console.log(`[socket] ${socket.id} joined assignment:${assignmentId}`);
    });

    socket.on("unsubscribe", ({ assignmentId }: { assignmentId: string }) => {
      if (!assignmentId) return;
      socket.leave(`assignment:${assignmentId}`);
    });

    socket.on("disconnect", () => {
      console.log(`[socket] client disconnected: ${socket.id}`);
    });
  });

  // Bridge: Redis pub/sub → Socket.io rooms
  // The worker process (possibly different from API process) publishes to Redis.
  // The API process forwards messages to the right Socket.io room.
  redisSubscriber.subscribe(
    CHANNELS.PROGRESS,
    CHANNELS.COMPLETE,
    CHANNELS.ERROR,
    (err, count) => {
      if (err) {
        console.error("[socket] failed to subscribe Redis channels:", err);
      } else {
        console.log(`[socket] subscribed to ${count} Redis channels`);
      }
    }
  );

  redisSubscriber.on("message", (channel, payload) => {
    try {
      const data = JSON.parse(payload);
      const assignmentId = data.assignmentId;
      if (!assignmentId || !io) return;
      const room = `assignment:${assignmentId}`;

      if (channel === CHANNELS.PROGRESS) {
        io.to(room).emit("job:progress", data);
      } else if (channel === CHANNELS.COMPLETE) {
        io.to(room).emit("job:complete", data);
      } else if (channel === CHANNELS.ERROR) {
        io.to(room).emit("job:error", data);
      }
    } catch (e) {
      console.error("[socket] failed to relay redis message:", e);
    }
  });

  console.log("[socket] server initialized");
  return io;
}

export function getIO(): SocketIOServer | null {
  return io;
}
