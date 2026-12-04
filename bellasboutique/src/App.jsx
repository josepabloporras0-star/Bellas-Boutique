import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import RutaProtegida from './components/RutaProtegida'
import Catalogo from './pages/Catalogo'
import Producto from './pages/Producto'
import Carrito from './pages/Carrito'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Pago from './pages/Pago'
import Factura from './pages/Factura'
import Perfil from './pages/Perfil'
import Soporte from './pages/Soporte'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProductos from './pages/admin/AdminProductos'
import AdminVentas from './pages/admin/AdminVentas'
import AdminUsuarios from './pages/admin/AdminUsuarios'
import Salir from './pages/Salir'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/catalogo" replace />} />

      <Route element={<Layout />}>
        <Route path="/catalogo" element={<Catalogo />} />
        <Route path="/producto/:id" element={<Producto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/soporte" element={<Soporte />} />

        <Route element={<RutaProtegida />}>
          <Route path="/pago" element={<Pago />} />
          <Route path="/factura/:id" element={<Factura />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>
      </Route>

      <Route element={<RutaProtegida roles={['Administrador', 'Vendedor']} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/productos" element={<AdminProductos />} />
          <Route path="/admin/ventas" element={<AdminVentas />} />
          <Route element={<RutaProtegida roles={['Administrador']} />}>
            <Route path="/admin/usuarios" element={<AdminUsuarios />} />
          </Route>
        </Route>
      </Route>

      <Route path="/salir" element={<Salir />} />
      <Route path="*" element={<Navigate to="/catalogo" replace />} />
    </Routes>
  )
}

export default App