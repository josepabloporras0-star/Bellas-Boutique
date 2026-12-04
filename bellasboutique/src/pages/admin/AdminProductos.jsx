import { useEffect, useState } from 'react'
import Campo from '../../components/Campo'
import { useProductos } from '../../context/ProductosContext'
import { dinero, UMBRAL_STOCK_BAJO } from '../../utils/Formato'
import './Admin.css'

const CATEGORIAS = ['Ropa', 'Calzado', 'Accesorios']

const vacio = {
  nombre: '',
  descripcion: '',
  categoria: 'Ropa',
  precio: '',
  stock: '',
  tallas: '',
  imagen: '',
}

function leerImagen(archivo) {
  return new Promise((resolver, rechazar) => {
    const lector = new FileReader()
    lector.onerror = () => rechazar(new Error('No se pudo leer el archivo.'))
    lector.onload = () => {
      const img = new Image()
      img.onerror = () => rechazar(new Error('El archivo no es una imagen válida.'))
      img.onload = () => {
        const escala = Math.min(1, 800 / Math.max(img.width, img.height))
        const lienzo = document.createElement('canvas')
        lienzo.width = Math.round(img.width * escala)
        lienzo.height = Math.round(img.height * escala)
        const ctx = lienzo.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, lienzo.width, lienzo.height)
        ctx.drawImage(img, 0, 0, lienzo.width, lienzo.height)
        resolver(lienzo.toDataURL('image/jpeg', 0.8))
      }
      img.src = lector.result
    }
    lector.readAsDataURL(archivo)
  })
}

function Formulario({ producto, onGuardar, onCerrar }) {
  const [datos, setDatos] = useState(() =>
    producto
      ? {
          nombre: producto.nombre,
          descripcion: producto.descripcion,
          categoria: producto.categoria,
          precio: String(producto.precio),
          stock: String(producto.stock),
          tallas: (producto.tallas ?? []).join(', '),
          imagen: producto.imagen,
        }
      : vacio
  )
  const [errores, setErrores] = useState({})
  const [procesando, setProcesando] = useState(false)

  useEffect(() => {
    function alTeclear(e) {
      if (e.key === 'Escape') onCerrar()
    }
    document.addEventListener('keydown', alTeclear)
    return () => document.removeEventListener('keydown', alTeclear)
  }, [onCerrar])

  function cambiar(e) {
    const { name, value } = e.target
    setDatos({ ...datos, [name]: value })
  }

  async function elegirImagen(e) {
    const archivo = e.target.files?.[0]
    if (!archivo) return

    setProcesando(true)
    try {
      const imagen = await leerImagen(archivo)
      setDatos((d) => ({ ...d, imagen }))
      setErrores((er) => ({ ...er, imagen: undefined }))
    } catch (err) {
      setErrores((er) => ({ ...er, imagen: err.message }))
    }
    setProcesando(false)
  }

  function enviar(e) {
    e.preventDefault()

    const nuevos = {}
    const precio = Number(datos.precio)
    const stock = Number(datos.stock)

    if (!datos.nombre.trim()) nuevos.nombre = 'Escribe el nombre.'
    if (!datos.descripcion.trim()) nuevos.descripcion = 'Escribe una descripción.'
    if (datos.precio === '' || !(precio > 0)) nuevos.precio = 'Escribe un precio mayor a 0.'
    if (datos.stock === '' || !Number.isInteger(stock) || stock < 0) {
      nuevos.stock = 'Escribe un número entero de 0 o más.'
    }
    if (!datos.imagen) nuevos.imagen = 'Sube una foto del producto.'

    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const tallas = datos.tallas
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    onGuardar({
      nombre: datos.nombre.trim(),
      descripcion: datos.descripcion.trim(),
      categoria: datos.categoria,
      precio,
      stock,
      imagen: datos.imagen,
      tallas,
      tallasAgotadas: (producto?.tallasAgotadas ?? []).filter((t) => tallas.includes(t)),
    })
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Formulario de producto">
      <div className="modal__caja">
        <h2 className="modal__titulo">
          {producto ? 'Editar producto' : 'Agregar producto'}
        </h2>

        <form className="formulario" onSubmit={enviar} noValidate>
          <Campo
            completo
            etiqueta="Nombre"
            nombre="nombre"
            value={datos.nombre}
            onChange={cambiar}
            error={errores.nombre}
            placeholder="Ej. Vestido floral"
          />

          <div className="campo campo--completo">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={datos.descripcion}
              onChange={cambiar}
              placeholder="Una frase corta sobre la prenda."
            />
            {errores.descripcion && <p className="campo__error">{errores.descripcion}</p>}
          </div>

          <div className="campo">
            <label htmlFor="categoria">Categoría</label>
            <select
              id="categoria"
              name="categoria"
              value={datos.categoria}
              onChange={cambiar}
            >
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <Campo
            etiqueta="Precio ($)"
            nombre="precio"
            type="number"
            min="0"
            step="0.01"
            value={datos.precio}
            onChange={cambiar}
            error={errores.precio}
            placeholder="0.00"
          />

          <Campo
            etiqueta="Stock"
            nombre="stock"
            type="number"
            min="0"
            step="1"
            value={datos.stock}
            onChange={cambiar}
            error={errores.stock}
            placeholder="0"
          />

          <Campo
            etiqueta="Tallas (opcional)"
            nombre="tallas"
            value={datos.tallas}
            onChange={cambiar}
            placeholder="XS, S, M, L"
          />

          <div className="campo campo--completo">
            <label htmlFor="imagen">Foto</label>
            <div className="formulario__imagen">
              {datos.imagen && (
                <img src={datos.imagen} alt="Vista previa" className="formulario__vista" />
              )}
              <input
                id="imagen"
                type="file"
                accept="image/*"
                onChange={elegirImagen}
              />
            </div>
            {errores.imagen && <p className="campo__error">{errores.imagen}</p>}
          </div>

          <div className="formulario__acciones">
            <button type="button" className="boton boton--secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="submit" className="boton" disabled={procesando}>
              {procesando ? 'Procesando foto...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function AdminProductos() {
  const { productos, agregar, actualizar, eliminar, restablecer } = useProductos()
  const [busqueda, setBusqueda] = useState('')
  const [formulario, setFormulario] = useState(null)

  const texto = busqueda.trim().toLowerCase()
  const filtrados = productos.filter(
    (p) =>
      p.nombre.toLowerCase().includes(texto) ||
      p.categoria.toLowerCase().includes(texto)
  )

  function guardar(campos) {
    if (formulario === 'nuevo') agregar({ ...campos, nuevo: true })
    else actualizar(formulario.id, campos)
    setFormulario(null)
  }

  function borrar(producto) {
    if (window.confirm(`¿Eliminar "${producto.nombre}" del catálogo?`)) {
      eliminar(producto.id)
    }
  }

  function reiniciar() {
    if (
      window.confirm(
        'Se descartarán todos los cambios y el catálogo volverá a su estado original. ¿Continuar?'
      )
    ) {
      restablecer()
    }
  }

  return (
    <>
      <div className="admin-pagina__encabezado">
        <div>
          <p className="admin-pagina__sobretitulo">MI TIENDA</p>
          <h1 className="admin-pagina__titulo">Productos e inventario</h1>
          <p className="admin-pagina__sub">
            Agrega, edita y ajusta el stock. Los cambios se ven al instante en el catálogo.
          </p>
        </div>
      </div>

      <section className="panel">
        <div className="barra">
          <input
            className="barra__buscador"
            type="text"
            placeholder="Buscar producto o categoría..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <div className="barra__grupo">
            <button className="boton boton--secundario" onClick={reiniciar}>
              Restablecer catálogo
            </button>
            <button className="boton" onClick={() => setFormulario('nuevo')}>
              + Agregar producto
            </button>
          </div>
        </div>

        {filtrados.length === 0 ? (
          <p className="vacio">No hay productos que coincidan.</p>
        ) : (
          <div className="tabla__scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="tabla__producto">
                        <img src={p.imagen} alt="" />
                        <span>{p.nombre}</span>
                      </div>
                    </td>
                    <td>{p.categoria}</td>
                    <td>{dinero(p.precio)}</td>
                    <td>
                      <div className="celda-stock">
                        <div className="paso-stock">
                          <button
                            onClick={() => actualizar(p.id, { stock: p.stock - 1 })}
                            disabled={p.stock === 0}
                            aria-label={`Restar una unidad de ${p.nombre}`}
                          >
                            −
                          </button>
                          <span>{p.stock}</span>
                          <button
                            onClick={() => actualizar(p.id, { stock: p.stock + 1 })}
                            aria-label={`Sumar una unidad a ${p.nombre}`}
                          >
                            +
                          </button>
                        </div>
                        {p.stock === 0 && (
                          <span className="etiqueta etiqueta--agotado">Agotado</span>
                        )}
                        {p.stock > 0 && p.stock <= UMBRAL_STOCK_BAJO && (
                          <span className="etiqueta etiqueta--bajo">Stock bajo</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="tabla__acciones">
                        <button
                          className="boton boton--secundario boton--chico"
                          onClick={() => setFormulario(p)}
                        >
                          Editar
                        </button>
                        <button
                          className="boton boton--peligro boton--chico"
                          onClick={() => borrar(p)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formulario && (
        <Formulario
          producto={formulario === 'nuevo' ? null : formulario}
          onGuardar={guardar}
          onCerrar={() => setFormulario(null)}
        />
      )}
    </>
  )
}

export default AdminProductos