import { NavLink, Link } from 'react-router-dom'
import logoPato from '../assets/patito.png'
import iconoCarrito from '../assets/carrito-de-compras.png'
import Avatar from './Avatar'
import { useCarrito } from '../context/CarritoContext'
import { useAuth } from '../context/AuthContext'
import './Header.css'

function Header() {
  const { cantidadTotal } = useCarrito()
  const { usuario } = useAuth()

  return (
    <header className="header">
      <Link to="/catalogo" className="header__logo">
        <img src={logoPato} alt="" className="header__pato" />
        <span>Bellas Boutique</span>
      </Link>

      <nav className="header__nav">
        <NavLink to="/catalogo">Catálogo</NavLink>
        <NavLink to="/soporte">Soporte</NavLink>

        {usuario ? (
          <>
            {usuario.rol !== 'Cliente' && (
              <NavLink to="/admin">Administración</NavLink>
            )}
            <NavLink to="/perfil" className="header__perfil">
              <Avatar usuario={usuario} tamano={30} />
              <span>{usuario.apodo || usuario.nombre}</span>
            </NavLink>
          </>
        ) : (
          <>
            <NavLink to="/login">Iniciar sesión</NavLink>
            <NavLink to="/registro" className="header__boton">
              Crear cuenta
            </NavLink>
          </>
        )}

        <NavLink to="/carrito" className="header__carrito" aria-label="Carrito">
          <img src={iconoCarrito} alt="" />
          {cantidadTotal > 0 && (
            <span className="header__contador">{cantidadTotal}</span>
          )}
        </NavLink>
      </nav>
    </header>
  )
}

export default Header