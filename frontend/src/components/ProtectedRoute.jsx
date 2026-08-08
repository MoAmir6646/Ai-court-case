import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="protected-route-loader">
        <style>{`
          .protected-route-loader {
            --pr-gold: #d4a95a;
            --pr-gold-light: #eecd8f;
            --pr-text: #a89bc4;

            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 14px;
            height: 60vh;
          }

          .protected-route-loader__ring {
            width: 30px;
            height: 30px;
            border: 2.5px solid var(--pr-gold-light);
            border-top-color: transparent;
            border-radius: 50%;
            animation: protected-route-spin 0.8s linear infinite;
          }

          .protected-route-loader__text {
            font-size: 0.85rem;
            color: var(--pr-text);
          }

          @keyframes protected-route-spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        <span className="protected-route-loader__ring" />
        <span className="protected-route-loader__text">Loading…</span>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />

  return children
}