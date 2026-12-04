import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useProductos } from '../../context/ProductosContext'
import { obtenerPedidos } from '../../data/pedidos'
import {
  claseEstado,
  dinero,
  fechaCorta,
  UMBRAL_STOCK_BAJO,
} from '../../utils/Formato'
import './Admin.css'

const suma = (lista) => lista.reduce((acum, p) => acum + p.total, 0)

function ventasPorDia(pedidos) {
  const dias = []
  for (let i = 6; i >= 0; i--) {
    const fecha = new Date()
    fecha.setDate(fecha.getDate() - i)
    const clave = fecha.toDateString()
    dias.push({
      etiqueta: fecha.toLocaleDateString('es-CR', { weekday: 'short' }),
      total: suma(
        pedidos.filter((p) => new Date(p.fecha).toDateString() === clave)
      ),
    })
  }
  return dias
}

function techoRedondo(maximo) {
  const potencia = 10 ** Math.floor(Math.log10(maximo))
  return Math.ceil(maximo / potencia) * potencia
}

function GraficoVentas({ datos }) {
  const ancho = 560
  const alto = 240
  const izq = 56
  const der = 16
  const arriba = 16
  const abajo = 32
  const utilX = ancho - izq - der
  const utilY = alto - arriba - abajo

  const maximo = Math.max(...datos.map((d) => d.total))
  const techo = maximo === 0 ? 100 : techoRedondo(maximo)

  const puntos = datos.map((d, i) => ({
    ...d,
    x: izq + (i * utilX) / (datos.length - 1),
    y: arriba + utilY - (d.total / techo) * utilY,
  }))

  const linea = puntos
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ')
  const base = arriba + utilY
  const area = `${linea} L ${puntos[puntos.length - 1].x} ${base} L ${puntos[0].x} ${base} Z`
  const marcas = [0, 0.25, 0.5, 0.75, 1]

  return (
    <svg
      className="grafico"
      viewBox={`0 0 ${ancho} ${alto}`}
      role="img"
      aria-label="Ventas de los últimos 7 días"
    >
      {marcas.map((m) => {
        const y = arriba + utilY - m * utilY
        return (
          <g key={m}>
            <line className="grafico__eje" x1={izq} x2={ancho - der} y1={y} y2={y} />
            <text className="grafico__texto" x={izq - 8} y={y + 4} textAnchor="end">
              {dinero(techo * m).replace('.00', '')}
            </text>
          </g>
        )
      })}

      <path className="grafico__area" d={area} />
      <path className="grafico__linea" d={linea} />

      {puntos.map((p, i) => (
        <g key={i}>
          <circle className="grafico__punto" cx={p.x} cy={p.y} r="4">
            <title>{`${p.etiqueta}: ${dinero(p.total)}`}</title>
          </circle>
          <text className="grafico__texto" x={p.x} y={alto - 10} textAnchor="middle">
            {p.etiqueta}
          </text>
        </g>
      ))}
    </svg>
  )
}

function AdminDashboard() {
  const { usuario } = useAuth()
  const { productos } = useProductos()
  const pedidos = obtenerPedidos()

  const hoy = new Date().toDateString()
  const deHoy = pedidos.filter((p) => new Date(p.fecha).toDateString() === hoy)
  const pendientes = pedidos.filter((p) => p.estado === 'Pendiente').length
  const enProceso = pedidos.filter((p) => p.estado === 'En proceso').length
  const stockBajo = productos
    .filter((p) => p.stock <= UMBRAL_STOCK_BAJO)
    .sort((a, b) => a.stock - b.stock)
  const agotados = productos.filter((p) => p.stock === 0).length
  const recientes = pedidos.slice(-5).reverse()

  return (
    <>
      <div className="admin-pagina__encabezado">
        <div>
          <p className="admin-pagina__sobretitulo">RESUMEN GENERAL</p>
          <h1 className="admin-pagina__titulo">Vista administrativa</h1>
          <p className="admin-pagina__sub">
            Hola, {usuario.nombre}. Tu tienda de un vistazo: ventas, productos y pedidos.
          </p>
        </div>
        <span className="admin-pagina__fecha">
          {new Date().toLocaleDateString('es-CR', { dateStyle: 'long' })}
        </span>
      </div>

      <div className="tarjetas">
        <div className="indicador">
          <p className="indicador__titulo">Ventas del día</p>
          <p className="indicador__valor">{dinero(suma(deHoy))}</p>
          <p className="indicador__detalle">
            {deHoy.length} {deHoy.length === 1 ? 'pedido' : 'pedidos'} hoy
          </p>
        </div>

        <div className="indicador">
          <p className="indicador__titulo">Pedidos pendientes</p>
          <p className="indicador__valor">{pendientes}</p>
          <p className="indicador__detalle">{enProceso} en proceso</p>
        </div>

        <div className={stockBajo.length > 0 ? 'indicador indicador--alerta' : 'indicador'}>
          <p className="indicador__titulo">Stock bajo</p>
          <p className="indicador__valor">{stockBajo.length}</p>
          <p className="indicador__detalle">{agotados} agotados</p>
        </div>

        <div className="indicador">
          <p className="indicador__titulo">Ingresos totales</p>
          <p className="indicador__valor">{dinero(suma(pedidos))}</p>
          <p className="indicador__detalle">{pedidos.length} pedidos en total</p>
        </div>
      </div>

      <div className="rejilla">
        <section className="panel">
          <div className="panel__cabecera">
            <h2 className="panel__titulo">Ventas de la semana</h2>
            <span className="panel__enlace">Últimos 7 días</span>
          </div>
          <GraficoVentas datos={ventasPorDia(pedidos)} />
        </section>

        <section className="panel">
          <div className="panel__cabecera">
            <h2 className="panel__titulo">Pedidos recientes</h2>
            <Link to="/admin/ventas" className="panel__enlace">
              Ver todos →
            </Link>
          </div>

          {recientes.length === 0 ? (
            <p className="vacio">Todavía no hay pedidos.</p>
          ) : (
            <div className="tabla__scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Pedido</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recientes.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Link to={`/factura/${p.id}`} className="tabla__enlace">
                          {p.id}
                        </Link>
                        <span className="tabla__sub">{fechaCorta(p.fecha)}</span>
                      </td>
                      <td>{p.cliente.nombre}</td>
                      <td>{dinero(p.total)}</td>
                      <td>
                        <span className={`estado ${claseEstado(p.estado)}`}>
                          {p.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <section className="panel">
        <div className="panel__cabecera">
          <h2 className="panel__titulo">Productos con stock bajo</h2>
          <Link to="/admin/productos" className="panel__enlace">
            Gestionar inventario →
          </Link>
        </div>

        {stockBajo.length === 0 ? (
          <p className="vacio">Todo el inventario está en buen nivel.</p>
        ) : (
          <div className="tabla__scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {stockBajo.slice(0, 5).map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="tabla__producto">
                        <img src={p.imagen} alt="" />
                        <span>{p.nombre}</span>
                      </div>
                    </td>
                    <td>{p.categoria}</td>
                    <td>
                      <span
                        className={
                          p.stock === 0 ? 'etiqueta etiqueta--agotado' : 'etiqueta etiqueta--bajo'
                        }
                      >
                        {p.stock === 0 ? 'Agotado' : `${p.stock} unidades`}
                      </span>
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

export default AdminDashboard