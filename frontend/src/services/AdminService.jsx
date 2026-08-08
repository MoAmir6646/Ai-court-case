import api from './api'

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAllLawyers: (params) => api.get('/admin/lawyers', { params }),
  verifyLawyer: (lawyerId) => api.put(`/admin/verify-lawyer/${lawyerId}`),
  rejectLawyer: (lawyerId, reason) => api.put(`/admin/reject-lawyer/${lawyerId}`, { reason }),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  blockUser: (userId) => api.put(`/admin/block-user/${userId}`),
  unblockUser: (userId) => api.put(`/admin/unblock-user/${userId}`),
}