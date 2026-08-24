import api from "../client";
const TENANT_ID = import.meta.env.VITE_TENANT_ID;
export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password, tenantId: TENANT_ID }).then(r => r.data),
  me: () => api.get("/auth/me").then(r => r.data),
};
