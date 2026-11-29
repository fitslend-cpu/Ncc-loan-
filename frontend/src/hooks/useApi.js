import { useState, useCallback, useEffect } from 'react'
import api from '../utils/api'

export function useApi(endpoint, options = {}) {
  const { immediate = true, params = {}, onSuccess, onError } = options
  
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(immediate)
  const [error, setError] = useState(null)

  const execute = useCallback(async (overrideParams = {}) => {
    setLoading(true)
    setError(null)
    
    try {
      const response = await api.get(endpoint, { params: { ...params, ...overrideParams } })
      setData(response.data)
      onSuccess?.(response.data)
      return response.data
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred'
      setError(errorMessage)
      onError?.(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [endpoint, params, onSuccess, onError])

  const mutate = useCallback((newData) => {
    setData(newData)
  }, [])

  useEffect(() => {
    if (immediate) {
      execute()
    }
  }, [immediate, execute])

  return { data, loading, error, execute, mutate, setData }
}

export function useMutation(mutationFn, options = {}) {
  const { onSuccess, onError } = options
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [data, setData] = useState(null)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    
    try {
      const result = await mutationFn(...args)
      setData(result)
      onSuccess?.(result)
      return result
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred'
      setError(errorMessage)
      onError?.(errorMessage)
      throw err
    } finally {
      setLoading(false)
    }
  }, [mutationFn, onSuccess, onError])

  const reset = useCallback(() => {
    setData(null)
    setError(null)
    setLoading(false)
  }, [])

  return { execute, loading, error, data, reset }
}

/**
 * Hook for handling form submissions with API
 */
export function useFormSubmit(submitFn, options = {}) {
  const { onSuccess, onError, resetForm = false } = options
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [submitData, setSubmitData] = useState(null)

  const submit = useCallback(async (formData) => {
    setSubmitting(true)
    setSubmitError(null)
    
    try {
      const result = await submitFn(formData)
      setSubmitData(result)
      onSuccess?.(result)
      
      if (resetForm && typeof formData?.reset === 'function') {
        formData.reset()
      }
      
      return result
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Submission failed'
      setSubmitError(errorMessage)
      onError?.(errorMessage)
      throw err
    } finally {
      setSubmitting(false)
    }
  }, [submitFn, onSuccess, onError, resetForm])

  return { submit, submitting, submitError, submitData }
}