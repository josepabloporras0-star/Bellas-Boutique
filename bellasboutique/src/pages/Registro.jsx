import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Campo from '../components/Campo'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

const ROLES = ['Administrador', 'Vendedor', 'Cliente']

const vacio = {
  nombre: '',
  apellidos: '',
  cedula: '',
  correo: '',
  telefono: '',
  direccion: '',
  contrasena: '',
  confirmar: '',
  rol: 'Cliente',
}

function validar(d) {
  const e = {}
  if (!d.nombre.trim()) e.nombre = 'Escribe tu nombre.'
  if (!d.apellidos.trim()) e.apellidos = 'Escribe tus apellidos.'
  if (!d.cedula.trim()) e.cedula = 'Escribe tu número de identificación.'
  if (!/^\S+@\S+\.\S+$/.test(d.correo)) e.correo = 'Escribe un correo válido.'
  if (d.telefono.replace(/\D/g, '').length < 8) {
    e.telefono = 'Escribe un teléfono de al menos 8 dígitos.'
  }
  if (!d.direccion.trim()) e.direccion = 'Escribe tu dirección.'
  if (
    d.contrasena.length < 8 ||
    !/[A-Z]/.test(d.contrasena) ||
    !/\d/.test(d.contrasena)
  ) {
    e.contrasena = 'Mínimo 8 caracteres, una mayúscula y un número.'
  }
  if (d.confirmar !== d.contrasena) e.confirmar = 'Las contraseñas no coinciden.'
  return e
}

function Registro() {
  const [datos, setDatos] = useState(vacio)
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [enviando, setEnviando] = useState(false)

  const { registrar } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const desde = location.state?.desde?.pathname

  const requisitos = [
    ['Mínimo 8 caracteres', datos.contrasena.length >= 8],
    ['Una letra mayúscula', /[A-Z]/.test(datos.contrasena)],
    ['Un número', /\d/.test(datos.contrasena)],
  ]

  function cambiar(e) {
    const { name, value } = e.target
    setDatos({ ...datos, [name]: value })
  }

  async function enviar(e) {
    e.preventDefault()
    setErrorGeneral('')

    const encontrados = validar(datos)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    const resultado = await registrar(datos)
    setEnviando(false)

    if (!resultado.ok) {
      setErrorGeneral(resultado.error)
      return
    }

    const destino = desde ?? (resultado.usuario.rol === 'Cliente' ? '/catalogo' : '/admin')
    navigate(destino, { replace: true })
  }

  return (
    <section className="auth">
      <aside className="auth__lateral">
        <p className="auth__sobretitulo">HOLA, NUEVA HISTORIA</p>
        <h2 className="auth__lema">Tu estilo merece su propio espacio.</h2>
        <p className="auth__pie">Una cuenta, más posibilidades.</p>
      </aside>

      <div className="auth__panel">
        <p className="auth__sobretitulo">FORMA PARTE DE BELLAS</p>
        <h1 className="auth__titulo">Crea tu cuenta.</h1>

        <form className="auth__form auth__form--doble" onSubmit={enviar} noValidate>
          <Campo
            etiqueta="Nombre"
            nombre="nombre"
            value={datos.nombre}
            onChange={cambiar}
            error={errores.nombre}
            placeholder="Tu nombre"
            autoComplete="given-name"
          />
          <Campo
            etiqueta="Apellidos"
            nombre="apellidos"
            value={datos.apellidos}
            onChange={cambiar}
            error={errores.apellidos}
            placeholder="Tus apellidos"
            autoComplete="family-name"
          />
          <Campo
            etiqueta="Cédula"
            nombre="cedula"
            value={datos.cedula}
            onChange={cambiar}
            error={errores.cedula}
            placeholder="Número de identificación"
          />
          <Campo
            etiqueta="Teléfono"
            nombre="telefono"
            type="tel"
            value={datos.telefono}
            onChange={cambiar}
            error={errores.telefono}
            placeholder="Tu número de teléfono"
            autoComplete="tel"
          />
          <Campo
            completo
            etiqueta="Correo electrónico"
            nombre="correo"
            type="email"
            value={datos.correo}
            onChange={cambiar}
            error={errores.correo}
            placeholder="tu@correo.com"
            autoComplete="email"
          />
          <Campo
            completo
            etiqueta="Dirección"
            nombre="direccion"
            value={datos.direccion}
            onChange={cambiar}
            error={errores.direccion}
            placeholder="Provincia, cantón, distrito y dirección exacta"
            autoComplete="street-address"
          />
          <Campo
            etiqueta="Contraseña"
            nombre="contrasena"
            type="password"
            value={datos.contrasena}
            onChange={cambiar}
            error={errores.contrasena}
            placeholder="Crea una contraseña"
            autoComplete="new-password"
          />
          <Campo
            etiqueta="Confirmar contraseña"
            nombre="confirmar"
            type="password"
            value={datos.confirmar}
            onChange={cambiar}
            error={errores.confirmar}
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
          />

          <fieldset className="auth__roles">
            <legend>Selecciona tu rol</legend>
            <div className="auth__roles-fila">
              {ROLES.map((r) => (
                <label
                  key={r}
                  className={datos.rol === r ? 'auth__rol auth__rol--activo' : 'auth__rol'}
                >
                  <input
                    type="radio"
                    name="rol"
                    value={r}
                    checked={datos.rol === r}
                    onChange={cambiar}
                  />
                  {r}
                </label>
              ))}
            </div>
          </fieldset>

          <ul className="auth__requisitos">
            {requisitos.map(([texto, cumple]) => (
              <li key={texto} className={cumple ? 'cumple' : ''}>
                {cumple ? '✓' : '○'} {texto}
              </li>
            ))}
          </ul>

          {errorGeneral && (
            <p className="auth__error" role="alert">
              {errorGeneral}
            </p>
          )}

          <button type="submit" className="auth__boton" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>

        <p className="auth__alterno">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" state={location.state}>
            Iniciar sesión
          </Link>
        </p>
      </div>
    </section>
  )
}

export default Registro