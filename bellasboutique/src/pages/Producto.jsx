import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import { useProductos } from '../context/ProductosContext'
import './Producto.css'

function Producto() {
  const { id } = useParams()
  const { productos } = useProductos()
  const producto = productos.find((p) => p.id === Number(id))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  if (!producto) {
    return (
      <section className="detalle detalle--vacio">
        <h1>No encontramos este producto.</h1>
        <Link to="/catalogo" className="detalle__volver">
          ← Volver al catálogo
        </Link>
      </section>
    )
  }

  return <DetalleProducto key={producto.id} producto={producto} />
}

function DetalleProducto({ producto }) {
  const { productos } = useProductos()
  const { agregar } = useCarrito()
  const { usuario } = useAuth()

  const {
    id,
    nombre,
    descripcion,
    precio,
    stock,
    categoria,
    imagen,
    tallas = [],
    tallasAgotadas = [],
    colores = [],
    materiales,
    cuidados,
  } = producto

  const preferida =
    categoria === 'Calzado' ? usuario?.tallas?.calzado : usuario?.tallas?.ropa

  const [talla, setTalla] = useState(() =>
    preferida && tallas.includes(preferida) && !tallasAgotadas.includes(preferida)
      ? preferida
      : null
  )
  const [color, setColor] = useState(colores[0] ?? null)
  const [cantidad, setCantidad] = useState(1)
  const [errorTalla, setErrorTalla] = useState(false)
  const [agregado, setAgregado] = useState(false)

  const imagenActual = color?.imagen ?? imagen
  const disponible = stock > 0
  const pocasUnidades = disponible && stock <= 5

  const relacionados = productos
    .filter((p) => p.categoria === categoria && p.id !== id)
    .slice(0, 4)

  const manejarAgregar = () => {
    if (tallas.length > 0 && !talla) {
      setErrorTalla(true)
      return
    }

    agregar(producto, { talla, color: color?.nombre ?? null, cantidad })
    setAgregado(true)
  }

  return (
    <section className="detalle">
      <p className="detalle__migas">
        <Link to="/catalogo">CATÁLOGO</Link> / {categoria.toUpperCase()}
      </p>

      <div className="detalle__contenido">
        <div className="detalle__imagen">
          <img
            src={imagenActual}
            alt={`${nombre}${color ? ` - ${color.nombre}` : ''}`}
          />
        </div>

        <div className="detalle__info">
          <h1 className="detalle__nombre">{nombre}</h1>
          <p className="detalle__precio">${precio.toFixed(2)}</p>
          <p className="detalle__descripcion">{descripcion}</p>

          {tallas.length > 0 && (
            <div className="detalle__opcion">
              <p className="detalle__etiqueta">
                Talla{talla && <strong>: {talla}</strong>}
              </p>
              <div className="detalle__tallas">
                {tallas.map((t) => {
                  const agotada = tallasAgotadas.includes(t)
                  return (
                    <button
                      key={t}
                      className={
                        t === talla
                          ? 'detalle__talla detalle__talla--activa'
                          : 'detalle__talla'
                      }
                      disabled={agotada}
                      onClick={() => {
                        setTalla(t)
                        setErrorTalla(false)
                      }}
                    >
                      {t}
                    </button>
                  )
                })}
              </div>
              {errorTalla && (
                <p className="detalle__error">Elige una talla para continuar.</p>
              )}
            </div>
          )}

          {colores.length > 0 && (
            <div className="detalle__opcion">
              <p className="detalle__etiqueta">
                Color: <strong>{color.nombre}</strong>
              </p>
              <div className="detalle__colores">
                {colores.map((c) => (
                  <button
                    key={c.nombre}
                    className={
                      c.nombre === color.nombre
                        ? 'detalle__color detalle__color--activo'
                        : 'detalle__color'
                    }
                    style={{ backgroundColor: c.hex }}
                    onClick={() => setColor(c)}
                    aria-label={c.nombre}
                    title={c.nombre}
                  />
                ))}
              </div>
            </div>
          )}

          <p
            className={
              pocasUnidades
                ? 'detalle__stock detalle__stock--bajo'
                : 'detalle__stock'
            }
          >
            {!disponible && 'Agotado'}
            {pocasUnidades && `¡Últimas ${stock} unidades!`}
            {disponible && !pocasUnidades && `${stock} unidades disponibles`}
          </p>

          <div className="detalle__cantidad">
            <button
              onClick={() => setCantidad(Math.max(1, cantidad - 1))}
              disabled={!disponible}
            >
              −
            </button>
            <span>{cantidad}</span>
            <button
              onClick={() => setCantidad(Math.min(stock, cantidad + 1))}
              disabled={!disponible}
            >
              +
            </button>
          </div>

          <button
            className="detalle__agregar"
            disabled={!disponible}
            onClick={manejarAgregar}
          >
            Agregar al carrito
          </button>

          {agregado && (
            <p className="detalle__agregado">
              Agregado al carrito. <Link to="/carrito">Ver carrito →</Link>
            </p>
          )}

          <ul className="detalle__beneficios">
            <li>Piezas seleccionadas con cuidado</li>
            <li>Cambios y devoluciones sin complicaciones</li>
            <li>Compra segura y protegida</li>
          </ul>

          <div className="detalle__acordeon">
            {(materiales || cuidados) && (
              <details open>
                <summary>Materiales y cuidados</summary>
                {materiales && <p>{materiales}</p>}
                {cuidados && <p>{cuidados}</p>}
              </details>
            )}
            <details>
              <summary>Envíos y devoluciones</summary>
              <p>El envío se coordina al confirmar tu pedido.</p>
              <p>Puedes solicitar un cambio o devolución sin complicaciones.</p>
            </details>
          </div>

          <Link to="/catalogo" className="detalle__volver">
            ← Seguir comprando
          </Link>
        </div>
      </div>

      {relacionados.length > 0 && (
        <div className="detalle__relacionados">
          <h2>También te puede gustar</h2>
          <div className="detalle__grid">
            {relacionados.map((p) => (
              <ProductCard key={p.id} producto={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default Producto