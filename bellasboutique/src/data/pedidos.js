const CLAVE = 'pedidos'

export function obtenerPedidos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE)) ?? []
  } catch {
    return []
  }
}

export function guardarPedido(datos) {
  const pedidos = obtenerPedidos()
  const pedido = {
    ...datos,
    id: `BB-${String(pedidos.length + 1).padStart(7, '0')}`,
    fecha: new Date().toISOString(),
    estado: 'Pendiente',
  }
  localStorage.setItem(CLAVE, JSON.stringify([...pedidos, pedido]))
  return pedido
}

export function buscarPedido(id) {
  return obtenerPedidos().find((p) => p.id === id) ?? null
}

export function actualizarEstado(id, estado) {
  const pedidos = obtenerPedidos().map((p) =>
    p.id === id ? { ...p, estado } : p
  )
  localStorage.setItem(CLAVE, JSON.stringify(pedidos))
}