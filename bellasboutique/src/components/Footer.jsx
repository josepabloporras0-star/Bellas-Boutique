import { NavLink } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <span>© 2026 Bellas Boutique</span>
      <span className="footer__lema">Moda que te acompaña.</span>

      <nav className="footer__links">
        <NavLink to="/soporte">Privacidad</NavLink>
        <NavLink to="/soporte">Términos y condiciones</NavLink>
      </nav>
    </footer>
  )
}

export default Footer