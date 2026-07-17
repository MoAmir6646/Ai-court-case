
import api from './api'

export const caseService = {
  create: (data) => api.post('/cases', data),
  getMyCases: (params) => api.get('/cases', { params }),
  getById: (id) => api.get(`/cases/${id}`),
  uploadDocuments: (id, formData) => api.post(`/cases/${id}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  analyze: (id) => api.post(`/cases/${id}/analyze`),
  translate: (caseId, lang) => api.post(`/cases/${caseId}/translate`, { lang }),
  getLawyerMatches: (id) => api.get(`/cases/${id}/lawyer-matches`),
  selectLawyer: (id, lawyerId) => api.post(`/cases/${id}/select-lawyer`, { lawyerId }),
  researchAssist: (query, caseId) => api.post('/ai/research-assist', { query, caseId }),
  summarizeDocument: (caseId, docId) => api.post(`/cases/${caseId}/documents/${docId}/summarize`),
}