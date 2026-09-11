
import api from './index';

export const authApi = {
  login: (credentials: LoginCredentials) => 
    api.post('/auth/login', credentials),
  register: (data: RegisterData) =>
    api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  getCurrentUser: () => api.get('/user')
};
