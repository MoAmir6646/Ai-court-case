import api from './api'

export const legalGuideService = {
  getCategories: () => api.get('/legal-guide/categories'),
  getByCategory: (category, lang) => api.get(`/legal-guide/${category}`, { params: lang ? { lang } : {} }),
}