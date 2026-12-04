import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function RutaProtegida({ roles }) {
  const { usuario } = useAuth()
  const location = useLocation()

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location }} />
  }

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/catalogo" replace />
  }

  return <Outlet />
}

export default RutaProtegida