import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import UserDashboard from './pages/UserDashboard'
import LawyerDashboard from './pages/LawyerDashboard'
import AdminDashboard from './pages/AdminDashboard'
import CaseUpload from './pages/CaseUpload'
import CaseDetail from './pages/CaseDetail'
import LawyerList from './pages/LawyerList'
import LawyerProfile from './pages/LawyerProfile'
import Chat from './pages/Chat'
import NotFound from './pages/NotFound'
import LawyerResearch from './pages/LawyerResearch'

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/lawyers" element={<LawyerList />} />
          <Route path="/lawyers/:id" element={<LawyerProfile />} />

          <Route path="/dashboard" element={
            <ProtectedRoute roles={['user']}><UserDashboard /></ProtectedRoute>
          } />
          <Route path="/cases/new" element={
            <ProtectedRoute roles={['user']}><CaseUpload /></ProtectedRoute>
          } />
          <Route path="/cases/:id" element={
            <ProtectedRoute roles={['user', 'lawyer', 'admin']}><CaseDetail /></ProtectedRoute>
          } />
          <Route path="/lawyer/dashboard" element={
            <ProtectedRoute roles={['lawyer']}><LawyerDashboard /></ProtectedRoute>
          } />
          <Route path="/admin/dashboard" element={
            <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
          } />
          <Route path="/chat/:consultationId" element={
            <ProtectedRoute roles={['user', 'lawyer']}><Chat /></ProtectedRoute>
          } />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}