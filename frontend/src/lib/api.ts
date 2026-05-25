import axios from "axios";
import type { Assignment, AssignmentFormData } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
});

export const assignmentsApi = {
  list: async (): Promise<Assignment[]> => {
    const { data } = await api.get<Assignment[]>("/assignments");
    return data;
  },

  get: async (id: string): Promise<Assignment> => {
    const { data } = await api.get<Assignment>(`/assignments/${id}`);
    return data;
  },

  create: async (form: AssignmentFormData): Promise<Assignment> => {
    const { data } = await api.post<Assignment>("/assignments", form);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/assignments/${id}`);
  },

  regenerate: async (id: string): Promise<Assignment> => {
    const { data } = await api.post<Assignment>(`/assignments/${id}/regenerate`);
    return data;
  },
};
