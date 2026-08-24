import api from "../client";
export const paymentsApi = {
  list: (page=1,limit=20) => api.get(`/payments?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/payments/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/payments",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/payments/${id}`,data).then(r=>r.data),
};
