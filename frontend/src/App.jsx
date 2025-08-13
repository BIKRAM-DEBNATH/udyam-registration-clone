import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import Header from "./components/Header"
import StepIndicator from "./components/StepIndicator"
import FormStep from "./components/FormStep"
import SuccessPage from "./components/SuccessPage"
import { FormProvider } from "./context/FormContext"
import "./index.css"

function App() {
  return (
    <FormProvider>
      <Router>
        <div className="App">
          <Header />
          <main style={{ minHeight: "100vh", padding: "2rem 0" }}>
            <Routes>
              <Route path="/" element={<Navigate to="/step/1" replace />} />
              <Route path="/step/:stepNumber" element={<FormStepPage />} />
              <Route path="/success" element={<SuccessPage />} />
            </Routes>
          </main>
        </div>
      </Router>
    </FormProvider>
  )
}

function FormStepPage() {
  return (
    <div className="container">
      <StepIndicator />
      <FormStep />
    </div>
  )
}

export default App
