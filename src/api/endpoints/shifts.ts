import api from "../client";
export const shiftsApi = {
  list: (page=1,limit=20) => api.get(`/shifts?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/shifts/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/shifts",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/shifts/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/shifts/${id}`).then(r=>r.data),
};
