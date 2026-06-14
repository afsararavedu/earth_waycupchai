import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '' })

export const getArticles = (params) =>
  api.get('/api/articles', { params }).then(r => r.data)

export const getFeatured = () =>
  api.get('/api/articles/featured').then(r => r.data)

export const getArticle = (id) =>
  api.get(`/api/articles/${id}`).then(r => r.data)

export const getStats = () =>
  api.get('/api/articles/stats').then(r => r.data)

export const getSources = () =>
  api.get('/api/sources').then(r => r.data)

export const sendChat = (message, history) =>
  api.post('/api/chat', { message, history }).then(r => r.data)

export const triggerRefresh = () =>
  api.post('/api/refresh').then(r => r.data)
