/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import { useProductos } from './ProductosContext'

const CarritoContext = createContext(null)
const TASA_IMPUESTO = 0.12

export function CarritoProvider({ children }) {
  const { productos } = useProductos()

  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem('carrito')
      return guardado ? JSON.parse(guardado) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(items))
  }, [items])

  function agregar(producto, { talla = null, color = null, cantidad = 1 } = {}) {
    const clave = [producto.id, talla, color].join('-')

    setItems((actual) => {
      const existente = actual.find((i) => i.clave === clave)

      if (existente) {
        return actual.map((i) =>
          i.clave === clave
            ? { ...i, cantidad: Math.min(producto.stock, i.cantidad + cantidad) }
            : i
        )
      }

      return [
        ...actual,
        { clave, id: producto.id, talla, color, cantidad: Math.min(producto.stock, cantidad) },
      ]
    })
  }

  function cambiarCantidad(clave, nuevaCantidad) {
    setItems((actual) =>
      actual.map((i) => {
        if (i.clave !== clave) return i
        const producto = productos.find((p) => p.id === i.id)
        const maximo = producto ? producto.stock : 1
        return { ...i, cantidad: Math.max(1, Math.min(maximo, nuevaCantidad)) }
      })
    )
  }

  function quitar(clave) {
    setItems((actual) => actual.filter((i) => i.clave !== clave))
  }

  function vaciar() {
    setItems([])
  }

  const lineas = items
    .map((i) => {
      const producto = productos.find((p) => p.id === i.id)
      if (!producto) return null

      const colorElegido = producto.colores?.find((c) => c.nombre === i.color)
      const imagen = colorElegido?.imagen ?? producto.imagen

      return { ...i, producto, imagen, subtotal: producto.precio * i.cantidad }
    })
    .filter(Boolean)

  const subtotal = lineas.reduce((suma, l) => suma + l.subtotal, 0)
  const impuesto = subtotal * TASA_IMPUESTO
  const total = subtotal + impuesto
  const cantidadTotal = lineas.reduce((suma, l) => suma + l.cantidad, 0)

  const valor = {
    lineas,
    agregar,
    cambiarCantidad,
    quitar,
    vaciar,
    subtotal,
    impuesto,
    total,
    cantidadTotal,
  }

  return <CarritoContext.Provider value={valor}>{children}</CarritoContext.Provider>
}

export function useCarrito() {
  return useContext(CarritoContext)
}