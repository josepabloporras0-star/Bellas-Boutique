import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Campo from '../components/Campo'
import { useAuth } from '../context/AuthContext'
import { obtenerPedidos } from '../data/pedidos'
import { AVATAR_BASE, COLORES_AVATAR } from '../utils/avatar'
import { claseEstado, dinero, fechaCorta } from '../utils/Formato'
import { fotoDePerfil } from '../utils/imagen'
import './Perfil.css'
import { useNavigate } from 'react-router-dom'

const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL']
const TALLAS_CALZADO = ['36', '37', '38', '39', '40', '41', '42']

function claveValida(texto) {
  return texto.length >= 8 && /[A-Z]/.test(texto) && /\d/.test(texto)
}

function Perfil() {
  const { usuario, actualizarPerfil, cambiarContrasena } = useAuth()
  const entradaFoto = useRef(null)
  const navigate = useNavigate()

  const [datos, setDatos] = useState(() => ({
    nombre: usuario.nombre,
    apellidos: usuario.apellidos,
    apodo: usuario.apodo ?? '',
    telefono: usuario.telefono,
    direccion: usuario.direccion,
    avatar: usuario.avatar ?? AVATAR_BASE,
    tallaRopa: usuario.tallas?.ropa ?? '',
    tallaCalzado: usuario.tallas?.calzado ?? '',
  }))
  const [errores, setErrores] = useState({})
  const [errorGeneral, setErrorGeneral] = useState('')
  const [errorFoto, setErrorFoto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [procesandoFoto, setProcesandoFoto] = useState(false)

  const [clave, setClave] = useState({ actual: '', nueva: '', confirmar: '' })
  const [erroresClave, setErroresClave] = useState({})
  const [mensajeClave, setMensajeClave] = useState('')
  const [cambiando, setCambiando] = useState(false)

  const pedidos = obtenerPedidos()
    .filter((p) => p.cliente.correo === usuario.correo)
    .reverse()

  const vista = {
    ...usuario,
    nombre: datos.nombre,
    apellidos: datos.apellidos,
    avatar: datos.avatar,
  }

  function cambiar(e) {
    const { name, value } = e.target
    setDatos({ ...datos, [name]: value })
    setMensaje('')
  }

  function elegirColor(color) {
    setDatos({ ...datos, avatar: { tipo: 'color', color } })
    setMensaje('')
  }

  async function elegirFoto(e) {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return

    setErrorFoto('')
    setProcesandoFoto(true)
    try {
      const foto = await fotoDePerfil(archivo)
      setDatos((d) => ({
        ...d,
        avatar: { tipo: 'foto', color: d.avatar.color ?? 'azul', foto },
      }))
      setMensaje('')
    } catch (err) {
      setErrorFoto(err.message)
    }
    setProcesandoFoto(false)
  }

  function quitarFoto() {
    setDatos({
      ...datos,
      avatar: { tipo: 'color', color: datos.avatar.color ?? 'azul' },
    })
    setMensaje('')
  }

  function guardar(e) {
    e.preventDefault()
    setErrorGeneral('')

    const nuevos = {}
    if (!datos.nombre.trim()) nuevos.nombre = 'Escribe tu nombre.'
    if (!datos.apellidos.trim()) nuevos.apellidos = 'Escribe tus apellidos.'
    if (datos.apodo.trim().length > 20) nuevos.apodo = 'Máximo 20 caracteres.'
    if (datos.telefono.replace(/\D/g, '').length < 8) {
      nuevos.telefono = 'Escribe un teléfono de al menos 8 dígitos.'
    }
    if (!datos.direccion.trim()) nuevos.direccion = 'Escribe tu dirección.'

    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const resultado = actualizarPerfil({
      nombre: datos.nombre.trim(),
      apellidos: datos.apellidos.trim(),
      apodo: datos.apodo.trim(),
      telefono: datos.telefono.trim(),
      direccion: datos.direccion.trim(),
      avatar: datos.avatar,
      tallas: { ropa: datos.tallaRopa, calzado: datos.tallaCalzado },
    })

    if (!resultado.ok) {
      setErrorGeneral(resultado.error)
      return
    }
    setMensaje('Cambios guardados.')
  }

  async function actualizarClave(e) {
    e.preventDefault()
    setMensajeClave('')

    const nuevos = {}
    if (!clave.actual) nuevos.actual = 'Escribe tu contraseña actual.'
    if (!claveValida(clave.nueva)) {
      nuevos.nueva = 'Mínimo 8 caracteres, una mayúscula y un número.'
    }
    if (clave.confirmar !== clave.nueva) {
      nuevos.confirmar = 'Las contraseñas no coinciden.'
    }

    setErroresClave(nuevos)
    if (Object.keys(nuevos).length > 0) return

    setCambiando(true)
    const resultado = await cambiarContrasena(clave.actual, clave.nueva)
    setCambiando(false)

    if (!resultado.ok) {
      setErroresClave({ actual: resultado.error })
      return
    }

    setClave({ actual: '', nueva: '', confirmar: '' })
    setMensajeClave('Contraseña actualizada.')
  }

  return (
    <section className="perfil">
      <p className="perfil__migas">MI CUENTA / PERFIL</p>

<div className="perfil__encabezado">
  <Avatar usuario={vista} tamano={88} />
    <div>
        <h1 className="perfil__titulo">
        Hola, {usuario.apodo || usuario.nombre}.
        </h1>
            <p className="perfil__sub">
         {usuario.correo} · {usuario.rol}
        </p>
     </div>
  <button
    type="button"
    className="perfil__salir"
    onClick={() => navigate('/salir')}
  >
    Cerrar sesión
  </button>
</div>

      <div className="perfil__contenido">
        <form className="perfil__form" onSubmit={guardar} noValidate>
          <section className="perfil__panel">
            <h2 className="perfil__seccion">Tu imagen</h2>

            <div className="perfil__imagen">
              <Avatar usuario={vista} tamano={96} />

              <div>
                <p className="perfil__etiqueta">Elige un color o sube una foto</p>

                <div className="perfil__colores" role="radiogroup" aria-label="Color del avatar">
                  {Object.entries(COLORES_AVATAR).map(([id, c]) => {
                    const activo =
                      datos.avatar.tipo === 'color' && datos.avatar.color === id
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={activo}
                        aria-label={c.nombre}
                        title={c.nombre}
                        className={
                          activo ? 'perfil__color perfil__color--activo' : 'perfil__color'
                        }
                        style={{ background: c.fondo }}
                        onClick={() => elegirColor(id)}
                      />
                    )
                  })}
                </div>

                <div className="perfil__acciones">
                  <input
                    ref={entradaFoto}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={elegirFoto}
                  />
                  <button
                    type="button"
                    className="perfil__btn perfil__btn--secundario"
                    disabled={procesandoFoto}
                    onClick={() => entradaFoto.current.click()}
                  >
                    {procesandoFoto ? 'Procesando...' : 'Subir foto'}
                  </button>
                  {datos.avatar.tipo === 'foto' && (
                    <button
                      type="button"
                      className="perfil__btn perfil__btn--secundario"
                      onClick={quitarFoto}
                    >
                      Quitar foto
                    </button>
                  )}
                </div>

                {errorFoto && <p className="campo__error">{errorFoto}</p>}
              </div>
            </div>
          </section>

          <section className="perfil__panel">
            <h2 className="perfil__seccion">Tus datos</h2>

            <div className="perfil__campos">
              <Campo
                etiqueta="Nombre"
                nombre="nombre"
                value={datos.nombre}
                onChange={cambiar}
                error={errores.nombre}
                autoComplete="given-name"
              />
              <Campo
                etiqueta="Apellidos"
                nombre="apellidos"
                value={datos.apellidos}
                onChange={cambiar}
                error={errores.apellidos}
                autoComplete="family-name"
              />
              <Campo
                completo
                etiqueta="¿Cómo quieres que te llamemos? (opcional)"
                nombre="apodo"
                value={datos.apodo}
                onChange={cambiar}
                error={errores.apodo}
                maxLength={20}
                placeholder="Ej. Pau"
              />
              <Campo
                etiqueta="Teléfono"
                nombre="telefono"
                type="tel"
                value={datos.telefono}
                onChange={cambiar}
                error={errores.telefono}
                autoComplete="tel"
              />
              <Campo
                etiqueta="Correo electrónico"
                nombre="correo"
                value={usuario.correo}
                readOnly
              />
              <Campo
                completo
                etiqueta="Dirección de entrega"
                nombre="direccion"
                value={datos.direccion}
                onChange={cambiar}
                error={errores.direccion}
                autoComplete="street-address"
              />
            </div>
          </section>

          <section className="perfil__panel">
            <h2 className="perfil__seccion">Tus tallas</h2>
            <p className="perfil__ayuda">
              Las usaremos para elegir tu talla automáticamente cuando esté disponible.
            </p>

            <div className="perfil__campos">
              <div className="campo">
                <label htmlFor="tallaRopa">Talla de ropa</label>
                <select
                  id="tallaRopa"
                  name="tallaRopa"
                  value={datos.tallaRopa}
                  onChange={cambiar}
                >
                  <option value="">Sin preferencia</option>
                  {TALLAS_ROPA.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label htmlFor="tallaCalzado">Talla de calzado</label>
                <select
                  id="tallaCalzado"
                  name="tallaCalzado"
                  value={datos.tallaCalzado}
                  onChange={cambiar}
                >
                  <option value="">Sin preferencia</option>
                  {TALLAS_CALZADO.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {errorGeneral && (
            <p className="perfil__error" role="alert">
              {errorGeneral}
            </p>
          )}
          {mensaje && (
            <p className="perfil__ok" role="status">
              {mensaje}
            </p>
          )}

          <div className="perfil__guardar">
            <button type="submit" className="perfil__btn">
              Guardar cambios
            </button>
          </div>
        </form>

        <form className="perfil__panel" onSubmit={actualizarClave} noValidate>
          <h2 className="perfil__seccion">Cambiar contraseña</h2>

          <div className="perfil__campos">
            <Campo
              completo
              etiqueta="Contraseña actual"
              nombre="clave-actual"
              type="password"
              value={clave.actual}
              onChange={(e) => setClave({ ...clave, actual: e.target.value })}
              error={erroresClave.actual}
              autoComplete="current-password"
            />
            <Campo
              etiqueta="Nueva contraseña"
              nombre="clave-nueva"
              type="password"
              value={clave.nueva}
              onChange={(e) => setClave({ ...clave, nueva: e.target.value })}
              error={erroresClave.nueva}
              autoComplete="new-password"
            />
            <Campo
              etiqueta="Confirmar contraseña"
              nombre="clave-confirmar"
              type="password"
              value={clave.confirmar}
              onChange={(e) => setClave({ ...clave, confirmar: e.target.value })}
              error={erroresClave.confirmar}
              autoComplete="new-password"
            />
          </div>

          {mensajeClave && (
            <p className="perfil__ok" role="status">
              {mensajeClave}
            </p>
          )}

          <div className="perfil__guardar">
            <button type="submit" className="perfil__btn" disabled={cambiando}>
              {cambiando ? 'Actualizando...' : 'Actualizar contraseña'}
            </button>
          </div>
        </form>

        <section className="perfil__panel">
          <h2 className="perfil__seccion">Mis pedidos</h2>

          {pedidos.length === 0 ? (
            <p className="perfil__vacio">
              Todavía no tienes pedidos. <Link to="/catalogo">Ir al catálogo →</Link>
            </p>
          ) : (
            <ul className="perfil__pedidos">
              {pedidos.map((p) => (
                <li key={p.id} className="perfil__pedido">
                  <div>
                    <Link to={`/factura/${p.id}`} className="perfil__pedido-id">
                      {p.id}
                    </Link>
                    <span className="perfil__pedido-fecha">{fechaCorta(p.fecha)}</span>
                  </div>
                  <span>
                    {p.lineas.reduce((suma, l) => suma + l.cantidad, 0)} artículos
                  </span>
                  <strong>{dinero(p.total)}</strong>
                  <span className={`estado ${claseEstado(p.estado)}`}>{p.estado}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  )
}

export default Perfil