import api from "../client";
export const rolesApi = {
  list: (page=1,limit=50) => api.get(`/roles?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/roles/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/roles",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/roles/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/roles/${id}`).then(r=>r.data),
};
