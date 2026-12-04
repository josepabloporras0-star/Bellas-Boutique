import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Campo from '../components/Campo'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

function Login() {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [recordarme, setRecordarme] = useState(false)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const { iniciarSesion } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const desde = location.state?.desde?.pathname

  async function enviar(e) {
    e.preventDefault()
    setError('')

    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.')
      return
    }

    setEnviando(true)
    const resultado = await iniciarSesion({ correo, contrasena, recordarme })
    setEnviando(false)

    if (!resultado.ok) {
      setError(resultado.error)
      return
    }

    const destino = desde ?? (resultado.usuario.rol === 'Cliente' ? '/catalogo' : '/admin')
    navigate(destino, { replace: true })
  }

  return (
    <section className="auth">
      <aside className="auth__lateral">
        <p className="auth__sobretitulo">BELLAS BOUTIQUE</p>
        <h2 className="auth__lema">Un estilo muy tuyo.</h2>
        <p className="auth__pie">Tu próxima historia empieza aquí.</p>
      </aside>

      <div className="auth__panel">
        <p className="auth__sobretitulo">TU CUENTA</p>
        <h1 className="auth__titulo">Qué gusto verte.</h1>

        {desde && (
          <p className="auth__nota">
            Inicia sesión o crea una cuenta para continuar con tu compra.
          </p>
        )}

        <form className="auth__form" onSubmit={enviar} noValidate>
          <Campo
            etiqueta="Correo electrónico"
            nombre="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="tu@correo.com"
            autoComplete="email"
          />
          <Campo
            etiqueta="Contraseña"
            nombre="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            placeholder="Ingresa tu contraseña"
            autoComplete="current-password"
          />

          <label className="auth__recordar">
            <input
              type="checkbox"
              checked={recordarme}
              onChange={(e) => setRecordarme(e.target.checked)}
            />
            Recordarme
          </label>

          {error && (
            <p className="auth__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="auth__boton" disabled={enviando}>
            {enviando ? 'Ingresando...' : 'Ingresar →'}
          </button>
        </form>

        <p className="auth__alterno">
          ¿Primera vez aquí?{' '}
          <Link to="/registro" state={location.state}>
            Crear una cuenta
          </Link>
        </p>

        <div className="auth__aviso">
          <strong>Un solo acceso, todo en su lugar.</strong>
          Te dirigiremos a tu espacio de cliente o administración según el rol
          asociado a tu cuenta.
        </div>
      </div>
    </section>
  )
}

export default Login