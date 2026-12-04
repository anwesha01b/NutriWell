import api from './client';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (body) => data(api.post('/auth/login', body)),
  register: (body) => data(api.post('/auth/register', body)),
  me: () => data(api.get('/auth/me')),
  updateProfile: (body) => data(api.put('/users/profile', body)),
  changePassword: (body) => data(api.put('/users/password', body)),
};

export const catalogApi = {
  meta: () => data(api.get('/meta')),
  ingredients: () => data(api.get('/ingredients')),
};

export const planApi = {
  generate: (body) => data(api.post('/plans/generate', body)),
  latest: () => data(api.get('/plans/latest')),
  active: () => data(api.get('/plans/active')),
  select: (id) => data(api.post(`/plans/${id}/select`)),
  substitutes: (id, mealIndex, itemIndex) =>
    data(api.get(`/plans/${id}/substitutes`, { params: { mealIndex, itemIndex } })),
  substitute: (id, body) => data(api.patch(`/plans/${id}/substitute`, body)),
};

export const groceryApi = {
  compare: () => data(api.get('/grocery/compare')),
  shoppingList: (params) => data(api.get('/grocery/shopping-list', { params })),
};

export const logApi = {
  forDate: (date) => data(api.get('/logs', { params: { date } })),
  create: (body) => data(api.post('/logs', body)),
  fromPlan: (body) => data(api.post('/logs/from-plan', body)),
  remove: (id) => data(api.delete(`/logs/${id}`)),
  summary: (params) => data(api.get('/logs/summary', { params })),
};
