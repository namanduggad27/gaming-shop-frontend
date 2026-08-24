import api from "../client";
export const offlineEntriesApi = {
  list: (page=1,limit=20) => api.get(`/offline-entries?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/offline-entries/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/offline-entries",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/offline-entries/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/offline-entries/${id}`).then(r=>r.data),
};
