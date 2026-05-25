"use client";

import { useEffect, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import type { CompleteEvent, ErrorEvent, ProgressEvent } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const updateAssignment = useAssignmentStore((s) => s.updateAssignment);
  const setProgress = useAssignmentStore((s) => s.setProgress);
  const setGeneratedPaper = useAssignmentStore((s) => s.setGeneratedPaper);

  useEffect(() => {
    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
    });
    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));

    socket.on("job:progress", (e: ProgressEvent) => {
      setProgress(e.progress, e.label);
      updateAssignment(e.assignmentId, {
        status: e.status,
        progress: e.progress,
        progressLabel: e.label,
      });
    });

    socket.on("job:complete", (e: CompleteEvent) => {
      setGeneratedPaper(e.paper);
      updateAssignment(e.assignmentId, {
        status: "completed",
        paper: e.paper,
        progress: 100,
      });
    });

    socket.on("job:error", (e: ErrorEvent) => {
      updateAssignment(e.assignmentId, {
        status: "failed",
        error: e.error,
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [setProgress, setGeneratedPaper, updateAssignment]);

  const subscribe = (assignmentId: string) => {
    socketRef.current?.emit("subscribe", { assignmentId });
  };

  return { connected, subscribe };
}
