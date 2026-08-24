import api from "../client";
export const stationsApi = {
  list: (page=1,limit=50) => api.get(`/stations?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/stations/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/stations",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/stations/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/stations/${id}`).then(r=>r.data),
};
