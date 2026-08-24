import api from "../client";
export const membershipsApi = {
  list: (page=1,limit=20) => api.get(`/memberships?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/memberships/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/memberships",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/memberships/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/memberships/${id}`).then(r=>r.data),
};
