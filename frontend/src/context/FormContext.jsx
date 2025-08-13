"use client"

import { createContext, useContext, useReducer, useCallback } from "react"
import axios from "axios"

const api = axios.create({
  baseURL: process.env.NODE_ENV === "production" ? "" : "",
  timeout: 10000,
})

const FormContext = createContext()

const initialState = {
  currentStep: 1,
  formData: {
    step1: {},
    step2: {},
  },
  schemas: {},
  loading: false,
  errors: {},
  submissionStatus: null,
}

function formReducer(state, action) {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload }

    case "SET_CURRENT_STEP":
      return { ...state, currentStep: action.payload }

    case "SET_SCHEMA":
      return {
        ...state,
        schemas: {
          ...state.schemas,
          [action.step]: action.payload,
        },
      }

    case "UPDATE_FORM_DATA":
      return {
        ...state,
        formData: {
          ...state.formData,
          [action.step]: {
            ...state.formData[action.step],
            ...action.payload,
          },
        },
      }

    case "SET_ERRORS":
      return { ...state, errors: action.payload }

    case "CLEAR_ERRORS":
      return { ...state, errors: {} }

    case "SET_SUBMISSION_STATUS":
      return { ...state, submissionStatus: action.payload }

    default:
      return state
  }
}

export function FormProvider({ children }) {
  const [state, dispatch] = useReducer(formReducer, initialState)

  const loadSchema = useCallback(async (step) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const response = await api.get(`/api/forms/schema/${step}`)
      dispatch({ type: "SET_SCHEMA", step: `step${step}`, payload: response.data })
    } catch (error) {
      console.error("Failed to load schema:", error)
      const fallbackSchema = {
        title: `Step ${step} - Udyam Registration`,
        description: `Please fill out the required information for step ${step}`,
        fields: [
          {
            name: "businessName",
            label: "Business Name",
            type: "text",
            required: true,
            validation: { minLength: 2, maxLength: 100 },
          },
        ],
      }
      dispatch({ type: "SET_SCHEMA", step: `step${step}`, payload: fallbackSchema })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }, [])

  const validateForm = useCallback(async (step, data) => {
    try {
      const response = await api.post(`/api/forms/validate/${step}`, data)
      return response.data
    } catch (error) {
      console.error("Validation failed:", error)
      return { isValid: false, errors: [{ field: "general", message: "Validation failed" }] }
    }
  }, [])

  const submitForm = useCallback(async (step, data) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const response = await api.post(`/api/forms/submit/${step}`, data)
      dispatch({ type: "SET_SUBMISSION_STATUS", payload: response.data })
      return response.data
    } catch (error) {
      console.error("Submission failed:", error)
      const errorData = error.response?.data || { success: false, error: "Submission failed" }
      dispatch({ type: "SET_SUBMISSION_STATUS", payload: errorData })
      return errorData
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }, [])

  const updateFormData = useCallback((step, data) => {
    dispatch({ type: "UPDATE_FORM_DATA", step: `step${step}`, payload: data })
  }, [])

  const setCurrentStep = useCallback((step) => {
    dispatch({ type: "SET_CURRENT_STEP", payload: step })
  }, [])

  const setErrors = useCallback((errors) => {
    dispatch({ type: "SET_ERRORS", payload: errors })
  }, [])

  const clearErrors = useCallback(() => {
    dispatch({ type: "CLEAR_ERRORS" })
  }, [])

  const value = {
    ...state,
    loadSchema,
    validateForm,
    submitForm,
    updateFormData,
    setCurrentStep,
    setErrors,
    clearErrors,
  }

  return <FormContext.Provider value={value}>{children}</FormContext.Provider>
}

export function useForm() {
  const context = useContext(FormContext)
  if (!context) {
    throw new Error("useForm must be used within a FormProvider")
  }
  return context
}
