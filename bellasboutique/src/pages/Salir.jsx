import { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Salir() {
  const { cerrarSesion } = useAuth()

  useEffect(() => {
    cerrarSesion()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <Navigate to="/catalogo" replace />
}

export default Salir