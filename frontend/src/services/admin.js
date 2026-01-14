import api from './api';

export const adminService = {
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  assignReviewer: async (assignmentData) => {
    const response = await api.post('/admin/assign-reviewer', assignmentData);
    return response.data;
  },

  assignPaper: async (paperId, assignmentData) => {
    const response = await api.post(`/admin/papers/${paperId}/assign`, assignmentData);
    return response.data;
  },
};
