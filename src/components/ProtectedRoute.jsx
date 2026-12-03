import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Só deixa passar quem está logado; quem não está vai para /login.
// (O trancamento de verdade fica no banco: supabase/trancar_acesso.sql.)
export default function ProtectedRoute() {
  const { session, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy-950 text-gold-500">
        Carregando...
      </div>
    )
  }

  if (!session) return <Navigate to="/login" replace />

  return <Outlet />
}
