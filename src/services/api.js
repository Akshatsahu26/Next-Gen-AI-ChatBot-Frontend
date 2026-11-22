import axios from 'axios'
import { getToken } from '../utils/authStorage'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 45000,
})

api.interceptors.request.use((config) => {
  const token = getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export const loginUser = async (payload) => {
  const { data } = await api.post('/auth/login', payload)
  return data
}

export const logoutUser = async () => {
  const { data } = await api.post('/auth/logout')
  return data
}

export const getProtectedDashboard = async () => {
  const { data } = await api.get('/protected/dashboard')
  return data
}

export const getTransactions = async (accountNumber) => {
  const params = accountNumber ? { params: { account: accountNumber } } : undefined

  try {
    const { data } = await api.get('/transaction', params)
    return data.data
  } catch {
    const { data } = await api.get('/transactions', params)
    return data.data
  }
}

export const generateTransferOtp = async (payload) => {
  const { data } = await api.post('/transaction/generate-otp', payload)
  return data
}

export const sendBankTransfer = async (payload) => {
  const { data } = await api.post('/transaction/send', payload)
  return data
}

export const sendMoney = async (payload) => {
  const { data } = await api.post('/transactions/send', payload)
  return data.data
}

export const getInsights = async () => {
  const { data } = await api.get('/transactions/insights')
  return data.data
}

export const fraudCheck = async (payload) => {
  const { data } = await api.post('/fraud-check', payload)
  return data.data
}

export const calculateLoan = async (payload) => {
  const { data } = await api.post('/loan/calculate', payload)
  return data.data
}

export const applyLoan = async (payload) => {
  const { data } = await api.post('/loan/apply', payload)
  return data.data
}

export const getUserLoans = async (userId) => {
  const { data } = await api.get(`/loan/user/${userId}`)
  return data.data
}

export const createComplaint = async (payload) => {
  const { data } = await api.post('/complaint', payload)
  return data.data
}

export const getComplaints = async () => {
  const { data } = await api.get('/complaint')
  return data.data
}

export const getNotifications = async () => {
  const { data } = await api.get('/notifications')
  return data.data
}

export const markNotificationRead = async (id) => {
  const { data } = await api.patch(`/notifications/${id}/read`)
  return data.data
}

export const chatWithAI = async (payload) => {
  const response = await api.post('/chat', payload)
  console.log('API RAW RESPONSE:', response.data)
  console.log('API RAW RESPONSE TYPE:', typeof response.data)
  console.log('API RAW RESPONSE KEYS:', Object.keys(response.data || {}))
  return response.data
}

export const executeAgentLoan = async (payload) => {
  const { data } = await api.post('/banking/loan', payload)
  return data
}

export const executeAgentTransfer = async (payload) => {
  const { data } = await api.post('/banking/transfer', payload)
  return data
}

export const executeAgentBalance = async (payload) => {
  const { data } = await api.post('/banking/balance', payload)
  return data
}

export const executeAgentComplaint = async (payload) => {
  const { data } = await api.post('/banking/fraud', payload)
  return data
}

export default api


//hdbchsdbchbdahcbdhbc