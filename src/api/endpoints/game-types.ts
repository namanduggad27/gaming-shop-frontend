import api from "../client";
export const gameTypesApi = {
  list: (page=1,limit=50) => api.get(`/game-types?page=${page}&limit=${limit}`).then(r=>r.data),
  get: (id:string) => api.get(`/game-types/${id}`).then(r=>r.data),
  create: (data:any) => api.post("/game-types",data).then(r=>r.data),
  update: (id:string,data:any) => api.put(`/game-types/${id}`,data).then(r=>r.data),
  delete: (id:string) => api.delete(`/game-types/${id}`).then(r=>r.data),
};
