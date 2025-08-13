import { render, screen } from "@testing-library/react"
import App from "../App"
import jest from "jest" // Import jest to fix the undeclared variable error

// Mock the FormContext
jest.mock("../context/FormContext", () => ({
  FormProvider: ({ children }) => <div data-testid="form-provider">{children}</div>,
  useForm: () => ({
    schemas: {},
    formData: { step1: {}, step2: {} },
    loading: false,
    errors: {},
    loadSchema: jest.fn(),
    validateForm: jest.fn(),
    submitForm: jest.fn(),
    updateFormData: jest.fn(),
    setCurrentStep: jest.fn(),
    setErrors: jest.fn(),
    clearErrors: jest.fn(),
  }),
}))

test("renders header with title", () => {
  render(<App />)
  const headerElement = screen.getByText(/Udyam Registration Portal/i)
  expect(headerElement).toBeInTheDocument()
})

test("renders form provider", () => {
  render(<App />)
  const formProvider = screen.getByTestId("form-provider")
  expect(formProvider).toBeInTheDocument()
})
