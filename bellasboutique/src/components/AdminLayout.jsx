import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom'
import logoPato from '../assets/patito.png'
import { useAuth } from '../context/AuthContext'
import './AdminLayout.css'

function AdminLayout() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const esAdmin = usuario?.rol === 'Administrador'

  function salir() {
    navigate('/salir')
  }

  return (
    <div className="admin">
      <header className="admin__cabecera">
        <div className="admin__marca">
          <Link to="/admin" className="admin__logo">
            <img src={logoPato} alt="" className="admin__pato" />
            <span>Bellas Boutique</span>
          </Link>
          <span className="admin__ruta">/ Administración</span>
        </div>

        <div className="admin__sesion">
          <span className="admin__usuario">
            {usuario?.nombre} · {usuario?.rol}
          </span>
          <button className="admin__salir" onClick={salir}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="admin__menu" aria-label="Administración">
        <p className="admin__seccion">MI TIENDA</p>

        <NavLink to="/admin" end className="admin__enlace">
          Dashboard
        </NavLink>
        <NavLink to="/admin/productos" className="admin__enlace">
          Productos e inventario
        </NavLink>
        <NavLink to="/admin/ventas" className="admin__enlace">
          Ventas
        </NavLink>
        {esAdmin && (
          <NavLink to="/admin/usuarios" className="admin__enlace">
            Usuarios
          </NavLink>
        )}

        <span className="admin__enlace admin__enlace--pronto" aria-disabled="true">
          Reportes <small>Pronto</small>
        </span>
        <span className="admin__enlace admin__enlace--pronto" aria-disabled="true">
          Configuración <small>Pronto</small>
        </span>

        <div className="admin__nota">
          <p className="admin__nota-titulo">Tu tienda, al día.</p>
          <p>Revisa el inventario y atiende tus pedidos desde un solo lugar.</p>
          <Link to="/catalogo">Ir a la tienda →</Link>
        </div>
      </nav>

      <main className="admin__contenido">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout