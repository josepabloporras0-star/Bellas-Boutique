export const UMBRAL_STOCK_BAJO = 5
export const ESTADOS = ['Pendiente', 'En proceso', 'Enviado', 'Entregado']

export function dinero(valor) {
  return (
    '$' +
    valor.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  )
}

export function fechaCorta(iso) {
  return new Date(iso).toLocaleString('es-CR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

export function claseEstado(estado) {
  const clases = {
    Pendiente: 'estado--pendiente',
    'En proceso': 'estado--proceso',
    Enviado: 'estado--enviado',
    Entregado: 'estado--entregado',
  }
  return clases[estado] ?? ''
}