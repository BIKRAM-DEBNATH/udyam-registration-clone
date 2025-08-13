"use client"

import { render, screen, fireEvent } from "@testing-library/react"
import DynamicFormField from "../../components/DynamicFormField"
import { jest } from "@jest/globals"

describe("DynamicFormField", () => {
  const mockOnChange = jest.fn()

  beforeEach(() => {
    mockOnChange.mockClear()
  })

  test("renders text input field", () => {
    const field = {
      name: "testField",
      label: "Test Field",
      type: "text",
      required: true,
      placeholder: "Enter text",
    }

    render(<DynamicFormField field={field} value="" onChange={mockOnChange} />)

    expect(screen.getByLabelText(/Test Field/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument()
  })

  test("renders select field with options", () => {
    const field = {
      name: "selectField",
      label: "Select Field",
      type: "select",
      options: [
        { value: "option1", label: "Option 1" },
        { value: "option2", label: "Option 2" },
      ],
    }

    render(<DynamicFormField field={field} value="" onChange={mockOnChange} />)

    expect(screen.getByLabelText(/Select Field/i)).toBeInTheDocument()
    expect(screen.getByText("Option 1")).toBeInTheDocument()
    expect(screen.getByText("Option 2")).toBeInTheDocument()
  })

  test("calls onChange when input value changes", () => {
    const field = {
      name: "testField",
      label: "Test Field",
      type: "text",
    }

    render(<DynamicFormField field={field} value="" onChange={mockOnChange} />)

    const input = screen.getByLabelText(/Test Field/i)
    fireEvent.change(input, { target: { value: "new value" } })

    expect(mockOnChange).toHaveBeenCalledWith("new value")
  })

  test("displays error message", () => {
    const field = {
      name: "testField",
      label: "Test Field",
      type: "text",
    }

    render(<DynamicFormField field={field} value="" onChange={mockOnChange} error="This field is required" />)

    expect(screen.getByText("This field is required")).toBeInTheDocument()
  })

  test("shows required indicator", () => {
    const field = {
      name: "testField",
      label: "Test Field",
      type: "text",
      required: true,
    }

    render(<DynamicFormField field={field} value="" onChange={mockOnChange} />)

    const label = screen.getByText(/Test Field/i)
    expect(label).toHaveClass("required")
  })
})
