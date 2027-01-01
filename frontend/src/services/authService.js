import axios from 'axios'

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV ? 'http://localhost:5090' : ''),

  headers: {
    'Content-Type': 'application/json',
  },

  timeout: 15000,
})

// Handle authentication API responses
async function postAuth(endpoint, payload) {
  try {
    const response = await api.post(endpoint, payload)

    if (response.data?.success !== true || !response.data.data) {
      throw new Error(
        response.data?.message || 'Request failed'
      )
    }

    return response.data.data
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.title ||
        'Unable to connect to the server. Please try again.'

      throw new Error(message, { cause: error })
    }

    throw error
  }
}

// Register a student or property owner
export function registerUser(userData) {
  return postAuth('/api/auth/register', userData)
}

// Verify the registration OTP
export function verifyOtp(verificationData) {
  return postAuth('/api/auth/verify-otp', verificationData)
}

// Request a replacement OTP
export function resendOtp(verificationData) {
  return postAuth('/api/auth/resend-otp', verificationData)
}

// Login to an existing account
export function loginUser(credentials) {
  return postAuth('/api/auth/login', credentials)
}