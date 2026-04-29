import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import ChatWidget from './components/chatbot/ChatWidget'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Loan from './pages/Loan'
import Login from './pages/Login'
import Transactions from './pages/Transactions'

function App() {
  const location = useLocation()
  const showWidget = location.pathname !== '/'

  return (
    <div className="min-h-screen bg-zinc-950">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />
        <Route
          path="/loan"
          element={
            <ProtectedRoute>
              <Loan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <Transactions />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showWidget ? <ChatWidget /> : null}
    </div>
  )
}

export default App

