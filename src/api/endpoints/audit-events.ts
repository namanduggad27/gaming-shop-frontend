import api from "../client";
export const auditEventsApi = {
  list: (page=1,limit=20) => api.get(`/audit-events?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/audit-events/${id}`).then(r=>r.data),
};
