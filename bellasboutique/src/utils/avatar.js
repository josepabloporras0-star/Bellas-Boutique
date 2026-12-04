export const COLORES_AVATAR = {
  azul: { nombre: 'Azul', fondo: '#2D5BD0', texto: '#FFFDF8' },
  marino: { nombre: 'Marino', fondo: '#1B3A8C', texto: '#FFFDF8' },
  durazno: { nombre: 'Durazno', fondo: '#E8A58F', texto: '#4A2A20' },
  salvia: { nombre: 'Salvia', fondo: '#9DB59A', texto: '#25361F' },
  lavanda: { nombre: 'Lavanda', fondo: '#B7A8E0', texto: '#2E2358' },
  arena: { nombre: 'Arena', fondo: '#D9C7A3', texto: '#40351F' },
}

export const AVATAR_BASE = { tipo: 'color', color: 'azul' }

export function iniciales(usuario) {
  const a = usuario.nombre?.trim()?.[0] ?? ''
  const b = usuario.apellidos?.trim()?.[0] ?? ''
  return (a + b).toUpperCase() || '?'
}