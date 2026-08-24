import api from "../client";
export const bookingsApi = {
  list: (page=1,limit=20) => api.get(`/bookings?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/bookings/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/bookings",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/bookings/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/bookings/${id}`).then(r=>r.data),
  restore: (id:string) => api.post(`/bookings/${id}/restore`).then(r=>r.data),
};
