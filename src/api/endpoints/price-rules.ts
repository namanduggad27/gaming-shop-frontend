import api from "../client";
export const priceRulesApi = {
  list: (page=1,limit=20) => api.get(`/price-rules?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/price-rules/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/price-rules",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/price-rules/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/price-rules/${id}`).then(r=>r.data),
};
