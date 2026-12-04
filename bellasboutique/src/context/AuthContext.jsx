/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

async function cifrar(texto) {
  const datos = new TextEncoder().encode(texto)
  const resumen = await crypto.subtle.digest('SHA-256', datos)
  return Array.from(new Uint8Array(resumen))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function leer(clave, almacen = localStorage) {
  try {
    return JSON.parse(almacen.getItem(clave))
  } catch {
    return null
  }
}

function publico(u) {
  return {
    id: u.id,
    nombre: u.nombre,
    apellidos: u.apellidos,
    correo: u.correo,
    telefono: u.telefono,
    direccion: u.direccion,
    rol: u.rol,
    apodo: u.apodo ?? '',
    avatar: u.avatar ?? { tipo: 'color', color: 'azul' },
    tallas: u.tallas ?? { ropa: '', calzado: '' },
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(
    () => leer('sesion') ?? leer('sesion', sessionStorage)
  )

  function abrirSesion(datos, recordarme) {
    const destino = recordarme ? localStorage : sessionStorage
    const otro = recordarme ? sessionStorage : localStorage
    otro.removeItem('sesion')
    destino.setItem('sesion', JSON.stringify(datos))
    setUsuario(datos)
  }

  async function registrar(datos) {
    const usuarios = leer('usuarios') ?? []
    const correo = datos.correo.trim().toLowerCase()

    if (usuarios.some((u) => u.correo === correo)) {
      return { ok: false, error: 'Ya existe una cuenta con este correo.' }
    }

    const nuevo = {
      id: `U-${Date.now()}`,
      nombre: datos.nombre.trim(),
      apellidos: datos.apellidos.trim(),
      cedula: datos.cedula.trim(),
      correo,
      telefono: datos.telefono.trim(),
      direccion: datos.direccion.trim(),
      rol: datos.rol,
      clave: await cifrar(datos.contrasena),
    }

    localStorage.setItem('usuarios', JSON.stringify([...usuarios, nuevo]))
    abrirSesion(publico(nuevo), true)
    return { ok: true, usuario: publico(nuevo) }
  }

  async function iniciarSesion({ correo, contrasena, recordarme }) {
    const usuarios = leer('usuarios') ?? []
    const cuenta = usuarios.find((u) => u.correo === correo.trim().toLowerCase())
    const clave = await cifrar(contrasena)

    if (!cuenta || cuenta.clave !== clave) {
      return { ok: false, error: 'Correo o contraseña incorrectos.' }
    }

    abrirSesion(publico(cuenta), recordarme)
    return { ok: true, usuario: publico(cuenta) }
  }

  function cerrarSesion() {
    localStorage.removeItem('sesion')
    sessionStorage.removeItem('sesion')
    setUsuario(null)
  }

  function actualizarPerfil(campos) {
    const usuarios = leer('usuarios') ?? []
    const lista = usuarios.map((u) =>
      u.id === usuario.id ? { ...u, ...campos } : u
    )
    const cuenta = lista.find((u) => u.id === usuario.id)

    if (!cuenta) return { ok: false, error: 'No encontramos tu cuenta.' }

    try {
      localStorage.setItem('usuarios', JSON.stringify(lista))
      const almacen = localStorage.getItem('sesion') ? localStorage : sessionStorage
      almacen.setItem('sesion', JSON.stringify(publico(cuenta)))
    } catch {
      return {
        ok: false,
        error: 'No hay espacio para guardar los cambios. Prueba con una foto más pequeña.',
      }
    }

    setUsuario(publico(cuenta))
    return { ok: true }
  }

  async function cambiarContrasena(actual, nueva) {
    const usuarios = leer('usuarios') ?? []
    const cuenta = usuarios.find((u) => u.id === usuario.id)
    const claveActual = await cifrar(actual)

    if (!cuenta || cuenta.clave !== claveActual) {
      return { ok: false, error: 'La contraseña actual no es correcta.' }
    }

    const claveNueva = await cifrar(nueva)
    const lista = usuarios.map((u) =>
      u.id === usuario.id ? { ...u, clave: claveNueva } : u
    )
    localStorage.setItem('usuarios', JSON.stringify(lista))
    return { ok: true }
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        registrar,
        iniciarSesion,
        cerrarSesion,
        actualizarPerfil,
        cambiarContrasena,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}