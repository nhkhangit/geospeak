import axios from 'axios'

// ── Endpoint registry ──────────────────────────────────────────
const EP = {
  // AUTH
  authMe:          import.meta.env.VITE_EP_AUTH_ME,
  authGoogleInit:  import.meta.env.VITE_EP_AUTH_GOOGLE_INIT,
  authExchange:    import.meta.env.VITE_EP_AUTH_EXCHANGE,

  // GEOSPEAK — User
  gsTopics:   import.meta.env.VITE_EP_GS_TOPICS,
  gsLessons:  import.meta.env.VITE_EP_GS_LESSONS,
  gsProgress: import.meta.env.VITE_EP_GS_PROGRESS,

  // GEOSPEAK — Admin
  gsAdminTopics:   import.meta.env.VITE_EP_GS_ADMIN_TOPICS,
  gsAdminLessons:  import.meta.env.VITE_EP_GS_ADMIN_LESSONS,
  gsAdminVocabs:   import.meta.env.VITE_EP_GS_ADMIN_VOCABS,
  gsAdminGrammars: import.meta.env.VITE_EP_GS_ADMIN_GRAMMARS,
}

// ── Axios instance ─────────────────────────────────────────────
const api = axios.create({ timeout: 20000 })

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gs_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 → redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gs_token')
      window.location.replace('/geospeak/#/login')
    }
    return Promise.reject(err)
  }
)

// ── Auth ───────────────────────────────────────────────────────
export const authApi = {
  getMe:      ()            => api.get(EP.authMe),
  initGoogle: ()            => api.get(EP.authGoogleInit, { params: { app: 'geospeak' } }),
  exchange:   (loginToken)  => api.post(`${EP.authExchange}?login_token=${loginToken}`),
}

// ── GeoSpeak — Topics ──────────────────────────────────────────
export const topicApi = {
  getAll: () => api.get(EP.gsTopics),
  getLessons: (topicId, tense) =>
    api.get(`${EP.gsTopics}/${topicId}/lessons`, { params: tense ? { tense } : {} }),
}

// ── GeoSpeak — Lessons ─────────────────────────────────────────
export const lessonApi = {
  getDetail:  (lessonId)        => api.get(`${EP.gsLessons}/${lessonId}`),
  submit:     (lessonId, data)  => api.post(`${EP.gsLessons}/${lessonId}/submit`, data),
  complete:   (lessonId)        => api.post(`${EP.gsLessons}/${lessonId}/complete`),
}

// ── GeoSpeak — Progress ────────────────────────────────────────
export const progressApi = {
  getMyProgress: () => api.get(EP.gsProgress),
}

// ── Admin — Topics ─────────────────────────────────────────────
export const adminTopicApi = {
  getAll:   ()              => api.get(EP.gsAdminTopics),
  create:   (data)          => api.post(EP.gsAdminTopics, data),
  update:   (id, data)      => api.put(`${EP.gsAdminTopics}/${id}`, data),
  delete:   (id)            => api.delete(`${EP.gsAdminTopics}/${id}`),
  getLessons: (topicId, tense) =>
    api.get(`${EP.gsAdminTopics}/${topicId}/lessons`, { params: tense ? { tense } : {} }),
}

// ── Admin — Lessons ────────────────────────────────────────────
export const adminLessonApi = {
  create:    (data)         => api.post(EP.gsAdminLessons, data),
  update:    (id, data)     => api.put(`${EP.gsAdminLessons}/${id}`, data),
  delete:    (id)           => api.delete(`${EP.gsAdminLessons}/${id}`),
  getDetail: (id)           => api.get(`${EP.gsAdminLessons}/${id}/detail`),
  getExercise: (id)         => api.get(`${EP.gsAdminLessons}/${id}/exercise`),
  upsertExercise: (id, data) => api.post(`${EP.gsAdminLessons}/${id}/exercise`, data),
  getVocabs:   (id)         => api.get(`${EP.gsAdminLessons}/${id}/vocabularies`),
  addVocab:    (id, data)   => api.post(`${EP.gsAdminLessons}/${id}/vocabularies`, data),
  getGrammars: (id)         => api.get(`${EP.gsAdminLessons}/${id}/grammars`),
  addGrammar:  (id, data)   => api.post(`${EP.gsAdminLessons}/${id}/grammars`, data),
}

export const adminVocabApi = {
  update: (id, data) => api.put(`${EP.gsAdminVocabs}/${id}`, data),
  delete: (id)       => api.delete(`${EP.gsAdminVocabs}/${id}`),
}

export const adminGrammarApi = {
  update: (id, data) => api.put(`${EP.gsAdminGrammars}/${id}`, data),
  delete: (id)       => api.delete(`${EP.gsAdminGrammars}/${id}`),
}

export default api
