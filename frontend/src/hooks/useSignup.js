import { useState } from 'react'
import { useAuthContext } from './useAuthContext'
import { buildApiUrl } from '../utils/api'

export const useSignup = () => {
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(null)
  const { dispatch } = useAuthContext()

  const signup = async (email, password) => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await fetch(buildApiUrl('/auth/signup'), {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password })
      })

      let json = null
      try {
        json = await response.json()
      } catch {
        json = null
      }

      if (!response.ok) {
        setIsLoading(false)
        setError(json?.error || 'Signup failed. Check API URL/CORS settings.')
        return
      }

      localStorage.setItem('user', JSON.stringify(json))
      dispatch({type: 'LOGIN', payload: json})
      setIsLoading(false)
    } catch {
      setIsLoading(false)
      setError('Unable to reach server. Check Render API URL and CORS.')
    }
  }

  return { signup, isLoading, error }
}