import api from './api'

export const lawyerService = {
  getAll: (params) => api.get('/lawyers', { params }),
  getById: (id) => api.get(`/lawyers/${id}`),
  getMyCases: () => api.get('/lawyers/my-cases'),
  acceptCase: (caseId) => api.post(`/lawyers/accept-case/${caseId}`),
  rejectCase: (caseId) => api.post(`/lawyers/reject-case/${caseId}`),
}