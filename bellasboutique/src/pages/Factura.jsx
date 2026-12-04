import { useEffect, useRef } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { buscarPedido } from '../data/pedidos'
import './Factura.css'

function Factura() {
  const { id } = useParams()
  const { usuario } = useAuth()
  const location = useLocation()
  const yaImprimio = useRef(false)

  const pedido = buscarPedido(id)
  const permitido =
    pedido && (pedido.cliente.correo === usuario.correo || usuario.rol !== 'Cliente')

  useEffect(() => {
    if (permitido && location.state?.imprimir && !yaImprimio.current) {
      yaImprimio.current = true
      setTimeout(() => window.print(), 300)
    }
  }, [permitido, location.state])

  if (!permitido) {
    return (
      <section className="factura factura--vacia">
        <h1>No encontramos esta factura.</h1>
        <Link to="/catalogo" className="factura__volver">
          ← Volver al catálogo
        </Link>
      </section>
    )
  }

  const fecha = new Date(pedido.fecha).toLocaleString('es-CR', {
    dateStyle: 'long',
    timeStyle: 'short',
  })

  return (
    <section className="factura">
      <div className="factura__acciones">
        <Link to="/catalogo" className="factura__volver">
          ← Seguir comprando
        </Link>
        <button className="factura__imprimir" onClick={() => window.print()}>
          Descargar PDF
        </button>
      </div>

      <article className="factura__hoja">
        <div className="factura__cabecera">
          <div>
            <p className="factura__marca">Bellas Boutique</p>
            <p className="factura__sub">Factura digital</p>
          </div>

          <dl className="factura__datos">
            <div>
              <dt>Pedido</dt>
              <dd>{pedido.id}</dd>
            </div>
            <div>
              <dt>Fecha</dt>
              <dd>{fecha}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{pedido.estado}</dd>
            </div>
          </dl>
        </div>

        <div className="factura__bloques">
          <div>
            <h2>Cliente</h2>
            <p>{pedido.cliente.nombre}</p>
            <p>{pedido.cliente.correo}</p>
            <p>{pedido.cliente.telefono}</p>
          </div>
          <div>
            <h2>Entrega</h2>
            <p>{pedido.direccion}</p>
          </div>
          <div>
            <h2>Pago</h2>
            <p>{pedido.metodo}</p>
            <p>{pedido.detalle}</p>
          </div>
        </div>

        <div className="factura__scroll">
          <table className="factura__tabla">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Detalle</th>
                <th>Cant.</th>
                <th>Precio</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {pedido.lineas.map((l, i) => (
                <tr key={i}>
                  <td>{l.nombre}</td>
                  <td>
                    {[l.talla && `Talla ${l.talla}`, l.color].filter(Boolean).join(' · ') ||
                      'Talla única'}
                  </td>
                  <td>{l.cantidad}</td>
                  <td>${l.precio.toFixed(2)}</td>
                  <td>${l.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="factura__totales">
          <div>
            <span>Subtotal</span>
            <span>${pedido.subtotal.toFixed(2)}</span>
          </div>
          <div>
            <span>Impuesto (12%)</span>
            <span>${pedido.impuesto.toFixed(2)}</span>
          </div>
          <div className="factura__total">
            <span>Total</span>
            <span>${pedido.total.toFixed(2)}</span>
          </div>
        </div>

        <p className="factura__pie">Gracias por elegir Bellas Boutique. Moda que te acompaña.</p>
      </article>
    </section>
  )
}

export default Factura