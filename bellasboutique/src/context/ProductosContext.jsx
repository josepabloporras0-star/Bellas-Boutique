/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react'
import base from '../data/productos'

const ProductosContext = createContext(null)
const CLAVE = 'catalogo'
const inicial = { editados: {}, nuevos: [], eliminados: [] }

function cargar() {
  try {
    return { ...inicial, ...JSON.parse(localStorage.getItem(CLAVE)) }
  } catch {
    return inicial
  }
}

function armar(c) {
  return [
    ...base
      .filter((p) => !c.eliminados.includes(p.id))
      .map((p) => ({ ...p, ...c.editados[p.id] })),
    ...c.nuevos,
  ]
}

function aplicar(c, id, campos) {
  if (c.nuevos.some((p) => p.id === id)) {
    return {
      ...c,
      nuevos: c.nuevos.map((p) => (p.id === id ? { ...p, ...campos } : p)),
    }
  }
  return {
    ...c,
    editados: { ...c.editados, [id]: { ...c.editados[id], ...campos } },
  }
}

export function ProductosProvider({ children }) {
  const [cambios, setCambios] = useState(cargar)

  useEffect(() => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(cambios))
  } catch {
  }
}, [cambios])

  function agregar(producto) {
    const nuevo = { ...producto, id: Date.now() }
    setCambios((c) => ({ ...c, nuevos: [...c.nuevos, nuevo] }))
    return nuevo
  }

  function actualizar(id, campos) {
    setCambios((c) => aplicar(c, id, campos))
  }

  function eliminar(id) {
    setCambios((c) => {
      if (c.nuevos.some((p) => p.id === id)) {
        return { ...c, nuevos: c.nuevos.filter((p) => p.id !== id) }
      }
      return { ...c, eliminados: [...c.eliminados, id] }
    })
  }

  function descontarStock(lineas) {
    setCambios((c) =>
      lineas.reduce((acum, l) => {
        const id = l.producto.id
        const actual = armar(acum).find((p) => p.id === id)?.stock ?? 0
        return aplicar(acum, id, { stock: Math.max(0, actual - l.cantidad) })
      }, c)
    )
  }

  function restablecer() {
    setCambios(inicial)
  }

  const valor = {
    productos: armar(cambios),
    agregar,
    actualizar,
    eliminar,
    descontarStock,
    restablecer,
  }

  return (
    <ProductosContext.Provider value={valor}>{children}</ProductosContext.Provider>
  )
}

export function useProductos() {
  return useContext(ProductosContext)
}