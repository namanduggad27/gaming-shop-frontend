import api from "../client";
export const usersApi = {
  list: (page=1,limit=20) => api.get(`/users?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/users/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/users",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/users/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/users/${id}`).then(r=>r.data),
};
