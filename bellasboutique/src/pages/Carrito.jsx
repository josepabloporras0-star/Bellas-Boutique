import { Link } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import './Carrito.css'

function Carrito() {
  const { lineas, cambiarCantidad, quitar, subtotal, impuesto, total, cantidadTotal } =
    useCarrito()

  if (lineas.length === 0) {
    return (
      <section className="carrito carrito--vacio">
        <h1 className="carrito__titulo">Tu bolsa está vacía.</h1>
        <p>Cuando agregues prendas, las verás aquí.</p>
        <Link to="/catalogo" className="carrito__volver">
          ← Ir al catálogo
        </Link>
      </section>
    )
  }

  return (
    <section className="carrito">
      <p className="carrito__migas">TU COMPRA / CARRITO</p>

      <div className="carrito__encabezado">
        <div>
          <h1 className="carrito__titulo">Tu selección, muy tú.</h1>
          <p className="carrito__subtitulo">
            Revisa tus favoritos y da el siguiente paso.
          </p>
        </div>

        <ol className="pasos">
          <li className="pasos__paso pasos__paso--activo">01 Carrito</li>
          <li className="pasos__paso">02 Pago</li>
          <li className="pasos__paso">03 Confirmación</li>
        </ol>
      </div>

      <div className="carrito__contenido">
        <div className="carrito__lista">
          <p className="carrito__conteo">
            {cantidadTotal} {cantidadTotal === 1 ? 'producto' : 'productos'} en tu bolsa
          </p>

          <div className="carrito__cabecera">
            <span>PRODUCTO</span>
            <span>CANTIDAD</span>
            <span>PRECIO</span>
            <span>SUBTOTAL</span>
            <span />
          </div>

          {lineas.map((l) => (
            <article key={l.clave} className="linea">
              <Link to={`/producto/${l.producto.id}`} className="linea__producto">
                <img src={l.imagen} alt={l.producto.nombre} />
                <div>
                  <h3>{l.producto.nombre}</h3>
                  <p>
                    {[l.talla && `Talla ${l.talla}`, l.color].filter(Boolean).join(' · ') ||
                      'Talla única'}
                  </p>
                </div>
              </Link>

              <div className="linea__cantidad">
                <button onClick={() => cambiarCantidad(l.clave, l.cantidad - 1)}>−</button>
                <span>{l.cantidad}</span>
                <button onClick={() => cambiarCantidad(l.clave, l.cantidad + 1)}>+</button>
              </div>

              <span className="linea__precio">${l.producto.precio.toFixed(2)}</span>
              <span className="linea__subtotal">${l.subtotal.toFixed(2)}</span>

              <button
                className="linea__quitar"
                onClick={() => quitar(l.clave)}
                aria-label={`Quitar ${l.producto.nombre}`}
              >
                ✕
              </button>
            </article>
          ))}

          <Link to="/catalogo" className="carrito__volver">
            ← Seguir comprando
          </Link>
        </div>

        <aside className="resumen">
          <h2 className="resumen__titulo">Resumen de compra</h2>

          <div className="resumen__fila">
            <span>Subtotal ({cantidadTotal} productos)</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="resumen__fila">
            <span>Impuesto (12%)</span>
            <span>${impuesto.toFixed(2)}</span>
          </div>

          <div className="resumen__total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <Link to="/pago" className="resumen__boton">
            Continuar al pago →
          </Link>

          <p className="resumen__nota">El envío se coordina al confirmar tu pedido.</p>
        </aside>
      </div>
    </section>
  )
}

export default Carrito