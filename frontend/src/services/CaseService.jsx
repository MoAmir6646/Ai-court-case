
import api from './api'

export const caseService = {
  create: (data) => api.post('/cases', data),
  getMyCases: (params) => api.get('/cases/my-cases', { params }),
  getById: (id) => api.get(`/cases/${id}`),
  uploadDocuments: (id, formData) => api.post(`/cases/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  bookConsultation: (data) => api.post('/consultations', data),
  analyze: (id) => api.post(`/cases/${id}/analyze`),
  translate: (caseId, lang) => api.post(`/cases/${caseId}/translate`, { lang }),
  getLawyerMatches: (id) => api.get(`/cases/${id}/lawyer-matches`),
  selectLawyer: (id, lawyerId) => api.post(`/cases/${id}/select-lawyer`, { lawyerId }),
  researchAssist: (query, caseId) => api.post('/ai/research-assist', { query, caseId }),
  summarizeDocument: (caseId, docId) => api.post(`/cases/${caseId}/documents/${docId}/summarize`),
    delete: (id) => api.delete(`/cases/${id}`),
}

export const consultationService = {
  getMyConsultations: () => api.get('/consultations'),
  accept: (id) => api.put(`/consultations/${id}/accept`),
  reject: (id, reason) => api.put(`/consultations/${id}/reject`, { reason }),
  rate: (id, score, review) => api.post(`/consultations/${id}/rate`, { score, review }),
  complete: (id) => api.put(`/consultations/${id}/complete`),
  getLawyerReviews: () => api.get('/consultations/lawyer-reviews'), 
}