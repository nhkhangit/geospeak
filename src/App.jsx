import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import BottomNav from './components/BottomNav'
import LoginPage from './pages/LoginPage'
import TopicsPage from './pages/TopicsPage'
import LessonsPage from './pages/LessonsPage'
import LessonFlowPage from './pages/LessonFlowPage'
import ResultPage from './pages/ResultPage'
import ProgressPage from './pages/ProgressPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminTopicsPage from './pages/admin/AdminTopicsPage'
import AdminLessonsPage from './pages/admin/AdminLessonsPage'
import AdminLessonDetailPage from './pages/admin/AdminLessonDetailPage'

function FullScreenLoader() {
  return (
    <div style={{
      minHeight: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      background: 'var(--bg-base)',
    }}>
      <div style={{
        fontSize: '2.5rem',
        animation: 'float 2s ease-in-out infinite',
      }}>🌍</div>
      <div className="loader loader-lg" />
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '8px' }}>
        GeoSpeak đang khởi động...
      </p>
    </div>
  )
}

function ProtectedLayout() {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (!user) return <Navigate to="/login" replace />

  return (
    <div className="app-shell">
      <div className="app-content">
        <Routes>
          <Route path="/"               element={<TopicsPage />} />
          <Route path="/topics/:id"     element={<LessonsPage />} />
          <Route path="/lesson/:id"     element={<LessonFlowPage />} />
          <Route path="/result/:id"     element={<ResultPage />} />
          <Route path="/progress"       element={<ProgressPage />} />
          <Route path="*"               element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}

function LoginRoute() {
  const { user, loading } = useAuth()
  if (loading) return <FullScreenLoader />
  if (user) return <Navigate to="/app" replace />
  return <LoginPage />
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            <Route path="/login"  element={<LoginRoute />} />
            <Route path="/app/*"  element={<ProtectedLayout />} />
            <Route path="/admin"  element={<AdminLayout />}>
              <Route index         element={<Navigate to="/admin/topics" replace />} />
              <Route path="topics"                    element={<AdminTopicsPage />} />
              <Route path="topics/:topicId/lessons"   element={<AdminLessonsPage />} />
              <Route path="lessons/:lessonId"         element={<AdminLessonDetailPage />} />
            </Route>
            <Route path="*"       element={<Navigate to="/app" replace />} />
          </Routes>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
