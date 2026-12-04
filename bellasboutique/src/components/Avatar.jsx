import { AVATAR_BASE, COLORES_AVATAR, iniciales } from '../utils/avatar'
import './Avatar.css'

function Avatar({ usuario, tamano = 40 }) {
  const avatar = usuario.avatar ?? AVATAR_BASE
  const paleta = COLORES_AVATAR[avatar.color] ?? COLORES_AVATAR.azul
  const medidas = { width: tamano, height: tamano, fontSize: tamano * 0.4 }

  if (avatar.tipo === 'foto' && avatar.foto) {
    return <img className="avatar" src={avatar.foto} alt="" style={medidas} />
  }

  return (
    <span
      className="avatar"
      aria-hidden="true"
      style={{ ...medidas, background: paleta.fondo, color: paleta.texto }}
    >
      {iniciales(usuario)}
    </span>
  )
}

export default Avatar