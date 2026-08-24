import api from "../client";
export const couponsApi = {
  list: (page=1,limit=20) => api.get(`/coupons?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/coupons/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/coupons",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/coupons/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/coupons/${id}`).then(r=>r.data),
};
