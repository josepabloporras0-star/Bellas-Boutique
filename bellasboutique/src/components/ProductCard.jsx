
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCarrito } from '../context/CarritoContext'
import './ProductCard.css'

function ProductCard({ producto }) {
  const {
    id,
    nombre,
    descripcion,
    precio,
    stock,
    imagen,
    nuevo
  } = producto

  const [favorito, setFavorito] = useState(false)

  const { agregar } = useCarrito()
  const navigate = useNavigate()


  const requiereSeleccion =
    producto.tallas?.length > 0 ||
    producto.opciones?.valores?.length > 0

  const manejarAgregar = () => {
    if (requiereSeleccion) {
      navigate(`/producto/${id}`)
    } else {
      agregar(producto)
    }
  }

  return (
    <article className="tarjeta">

      {/* Imagen del producto */}
      <div className="tarjeta__imagen">

        {nuevo && (
          <span className="tarjeta__etiqueta">
            NUEVO
          </span>
        )}

        <button
          className="tarjeta__favorito"
          onClick={() => setFavorito(!favorito)}
          aria-label={favorito ? 'Quitar de favoritos' : 'Marcar como favorito'}
        >
          {favorito ? '♥' : '♡'}
        </button>

        <Link
          to={`/producto/${id}`}
          className="tarjeta__enlace"
        >
          <img src={imagen} alt={nombre} />
        </Link>

      </div>

      {/* Información del producto */}
      <Link to={`/producto/${id}`}>
        <h3 className="tarjeta__nombre">
          {nombre}
        </h3>
      </Link>

      <p className="tarjeta__descripcion">
        {descripcion}
      </p>

      {/* Precio y disponibilidad */}
      <div className="tarjeta__fila">

        <span className="tarjeta__precio">
          ${precio.toFixed(2)}
        </span>

        <span className="tarjeta__stock">
          {stock > 0 ? 'En stock' : 'Agotado'}
        </span>

      </div>

      {/* Botón de compra */}
      <button
        className="tarjeta__boton"
        disabled={stock === 0}
        onClick={manejarAgregar}
      >
        {stock === 0
          ? 'Agotado'
          : requiereSeleccion
            ? producto.opciones
              ? 'Elegir opción'
              : 'Elegir talla'
            : 'Agregar al carrito'}
      </button>

    </article>
  )
}

export default ProductCard
