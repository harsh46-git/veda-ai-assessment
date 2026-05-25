"use client";

import { useEffect } from "react";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { assignmentsApi } from "@/lib/api";

export function StoreInitializer() {
  const setAssignments = useAssignmentStore((s) => s.setAssignments);

  useEffect(() => {
    let mounted = true;
    assignmentsApi
      .list()
      .then((list) => {
        if (mounted) setAssignments(list);
      })
      .catch((e) => {
        console.warn("Failed to load assignments:", e?.message);
      });
    return () => {
      mounted = false;
    };
  }, [setAssignments]);

  return null;
}
