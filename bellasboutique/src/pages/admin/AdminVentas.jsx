import { useState } from 'react'
import { Link } from 'react-router-dom'
import { actualizarEstado, obtenerPedidos } from '../../data/pedidos'
import { claseEstado, dinero, ESTADOS, fechaCorta } from '../../utils/Formato'
import './Admin.css'

const leer = () => obtenerPedidos().reverse()

function AdminVentas() {
  const [pedidos, setPedidos] = useState(leer)
  const [estado, setEstado] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')

  function cambiarEstado(id, nuevo) {
    actualizarEstado(id, nuevo)
    setPedidos(leer())
  }

  const texto = busqueda.trim().toLowerCase()
  const visibles = pedidos.filter(
    (p) =>
      (estado === 'Todos' || p.estado === estado) &&
      (p.id.toLowerCase().includes(texto) ||
        p.cliente.nombre.toLowerCase().includes(texto))
  )
  const totalVisible = visibles.reduce((acum, p) => acum + p.total, 0)

  return (
    <>
      <div className="admin-pagina__encabezado">
        <div>
          <p className="admin-pagina__sobretitulo">MI TIENDA</p>
          <h1 className="admin-pagina__titulo">Ventas</h1>
          <p className="admin-pagina__sub">
            Revisa los pedidos y actualiza su estado a medida que avanzan.
          </p>
        </div>
      </div>

      <div className="tarjetas">
        <div className="indicador">
          <p className="indicador__titulo">Pedidos mostrados</p>
          <p className="indicador__valor">{visibles.length}</p>
          <p className="indicador__detalle">de {pedidos.length} en total</p>
        </div>
        <div className="indicador">
          <p className="indicador__titulo">Total mostrado</p>
          <p className="indicador__valor">{dinero(totalVisible)}</p>
          <p className="indicador__detalle">con impuesto incluido</p>
        </div>
      </div>

      <section className="panel">
        <div className="barra">
          <input
            className="barra__buscador"
            type="text"
            placeholder="Buscar por pedido o cliente..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <label className="barra__filtro">
            Estado:
            <select value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="Todos">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visibles.length === 0 ? (
          <p className="vacio">
            {pedidos.length === 0
              ? 'Todavía no hay ventas registradas.'
              : 'Ningún pedido coincide con los filtros.'}
          </p>
        ) : (
          <div className="tabla__scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Pedido</th>
                  <th>Cliente</th>
                  <th>Artículos</th>
                  <th>Pago</th>
                  <th>Total</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {visibles.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/factura/${p.id}`} className="tabla__enlace">
                        {p.id}
                      </Link>
                      <span className="tabla__sub">{fechaCorta(p.fecha)}</span>
                    </td>
                    <td>
                      {p.cliente.nombre}
                      <span className="tabla__sub">{p.cliente.correo}</span>
                    </td>
                    <td>{p.lineas.reduce((acum, l) => acum + l.cantidad, 0)}</td>
                    <td>{p.metodo}</td>
                    <td>{dinero(p.total)}</td>
                    <td>
                      <select
                        className={`estado ${claseEstado(p.estado)}`}
                        value={p.estado}
                        onChange={(e) => cambiarEstado(p.id, e.target.value)}
                        aria-label={`Estado del pedido ${p.id}`}
                      >
                        {ESTADOS.map((e) => (
                          <option key={e} value={e}>
                            {e}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

export default AdminVentas