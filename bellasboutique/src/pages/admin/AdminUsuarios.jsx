import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import './Admin.css'

const ROLES = ['Administrador', 'Vendedor', 'Cliente']

function leerUsuarios() {
  try {
    return JSON.parse(localStorage.getItem('usuarios')) ?? []
  } catch {
    return []
  }
}

function AdminUsuarios() {
  const { usuario } = useAuth()
  const [usuarios, setUsuarios] = useState(leerUsuarios)

  function guardar(lista) {
    localStorage.setItem('usuarios', JSON.stringify(lista))
    setUsuarios(lista)
  }

  function cambiarRol(id, rol) {
    guardar(usuarios.map((u) => (u.id === id ? { ...u, rol } : u)))
  }

  function borrar(u) {
    if (window.confirm(`¿Eliminar la cuenta de ${u.nombre} ${u.apellidos}?`)) {
      guardar(usuarios.filter((x) => x.id !== u.id))
    }
  }

  return (
    <>
      <div className="admin-pagina__encabezado">
        <div>
          <p className="admin-pagina__sobretitulo">MI TIENDA</p>
          <h1 className="admin-pagina__titulo">Usuarios</h1>
          <p className="admin-pagina__sub">
            Cuentas registradas en la tienda. El cambio de rol se aplica la próxima vez
            que la persona inicie sesión.
          </p>
        </div>
      </div>

      <section className="panel">
        {usuarios.length === 0 ? (
          <p className="vacio">Todavía no hay usuarios registrados.</p>
        ) : (
          <div className="tabla__scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Teléfono</th>
                  <th>Rol</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => {
                  const esYo = u.correo === usuario.correo
                  return (
                    <tr key={u.id}>
                      <td>
                        {u.nombre} {u.apellidos}
                        {esYo && <span className="tabla__sub">Tu cuenta</span>}
                      </td>
                      <td>{u.correo}</td>
                      <td>{u.telefono}</td>
                      <td>
                        <select
                          className="estado"
                          value={u.rol}
                          disabled={esYo}
                          onChange={(e) => cambiarRol(u.id, e.target.value)}
                          aria-label={`Rol de ${u.nombre}`}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          className="boton boton--peligro boton--chico"
                          disabled={esYo}
                          onClick={() => borrar(u)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default AdminUsuarios