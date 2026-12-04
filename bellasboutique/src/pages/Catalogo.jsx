import { useState } from 'react'
import ProductCard from '../components/ProductCard'
import { useProductos } from '../context/ProductosContext'
import './Catalogo.css'

const CATEGORIAS = ['Ropa', 'Calzado', 'Accesorios']
const POR_PAGINA = 8

function alternar(lista, valor) {
  return lista.includes(valor)
    ? lista.filter((v) => v !== valor)
    : [...lista, valor]
}

function Catalogo() {
  const { productos } = useProductos()

  const [busqueda, setBusqueda] = useState('')
  const [categoriasSel, setCategoriasSel] = useState([])
  const [disponibilidad, setDisponibilidad] = useState([])
  const [precioMin, setPrecioMin] = useState('')
  const [precioMax, setPrecioMax] = useState('')
  const [orden, setOrden] = useState('recientes')
  const [pagina, setPagina] = useState(1)

  const contarCategoria = (cat) =>
    productos.filter((p) => p.categoria === cat).length
  const totalEnStock = productos.filter((p) => p.stock > 0).length
  const totalAgotado = productos.filter((p) => p.stock === 0).length

  const filtrados = productos.filter((p) => {
    const coincideTexto = p.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase())

    const coincideCategoria =
      categoriasSel.length === 0 || categoriasSel.includes(p.categoria)

    const estado = p.stock > 0 ? 'stock' : 'agotado'
    const coincideDisponibilidad =
      disponibilidad.length === 0 || disponibilidad.includes(estado)

    const coincideMin = precioMin === '' || p.precio >= Number(precioMin)
    const coincideMax = precioMax === '' || p.precio <= Number(precioMax)

    return (
      coincideTexto &&
      coincideCategoria &&
      coincideDisponibilidad &&
      coincideMin &&
      coincideMax
    )
  })

  const ordenados = [...filtrados].sort((a, b) => {
    if (orden === 'precio-asc') return a.precio - b.precio
    if (orden === 'precio-desc') return b.precio - a.precio
    if (orden === 'nombre') return a.nombre.localeCompare(b.nombre)
    return b.id - a.id
  })

  const totalPaginas = Math.max(1, Math.ceil(ordenados.length / POR_PAGINA))
  const paginaActual = Math.min(pagina, totalPaginas)
  const inicio = (paginaActual - 1) * POR_PAGINA
  const visibles = ordenados.slice(inicio, inicio + POR_PAGINA)

  const limpiar = () => {
    setBusqueda('')
    setCategoriasSel([])
    setDisponibilidad([])
    setPrecioMin('')
    setPrecioMax('')
    setOrden('recientes')
    setPagina(1)
  }

  return (
    <section className="catalogo">
      <div className="catalogo__encabezado">
        <p className="catalogo__migas">INICIO / CATÁLOGO</p>
        <h1 className="catalogo__titulo">Tu próxima compra está aquí.</h1>
        <p className="catalogo__subtitulo">
          Prendas, calzado y accesorios para un estilo muy tuyo.
        </p>
      </div>

      <div className="catalogo__contenido">
        <aside className="filtros">
          <div className="filtros__cabecera">
            <h2 className="filtros__titulo">Filtrar por</h2>
            <button className="filtros__limpiar" onClick={limpiar}>
              Limpiar
            </button>
          </div>

          <div className="filtros__grupo">
            <h3>Categorías</h3>
            {CATEGORIAS.map((cat) => (
              <label key={cat} className="filtros__opcion">
                <input
                  type="checkbox"
                  checked={categoriasSel.includes(cat)}
                  onChange={() => {
                    setCategoriasSel(alternar(categoriasSel, cat))
                    setPagina(1)
                  }}
                />
                <span>{cat}</span>
                <span className="filtros__conteo">{contarCategoria(cat)}</span>
              </label>
            ))}
          </div>

          <div className="filtros__grupo">
            <h3>Disponibilidad</h3>
            <label className="filtros__opcion">
              <input
                type="checkbox"
                checked={disponibilidad.includes('stock')}
                onChange={() => {
                  setDisponibilidad(alternar(disponibilidad, 'stock'))
                  setPagina(1)
                }}
              />
              <span>En stock ({totalEnStock})</span>
            </label>
            <label className="filtros__opcion">
              <input
                type="checkbox"
                checked={disponibilidad.includes('agotado')}
                onChange={() => {
                  setDisponibilidad(alternar(disponibilidad, 'agotado'))
                  setPagina(1)
                }}
              />
              <span>Agotado ({totalAgotado})</span>
            </label>
          </div>

          <div className="filtros__grupo">
            <h3>Rango de precio</h3>
            <div className="filtros__precio">
              <input
                type="number"
                min="0"
                placeholder="Desde"
                value={precioMin}
                onChange={(e) => {
                  setPrecioMin(e.target.value)
                  setPagina(1)
                }}
              />
              <input
                type="number"
                min="0"
                placeholder="Hasta"
                value={precioMax}
                onChange={(e) => {
                  setPrecioMax(e.target.value)
                  setPagina(1)
                }}
              />
            </div>
          </div>

          <div className="filtros__nota">
            <p className="filtros__nota-titulo">Hecho para combinar.</p>
            <p>Encuentra piezas que cuenten tu historia.</p>
          </div>
        </aside>

        <div className="resultados">
          <div className="resultados__barra">
            <input
              className="resultados__buscador"
              type="text"
              placeholder="Buscar productos..."
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value)
                setPagina(1)
              }}
            />

            <label className="resultados__orden">
              Ordenar por:
              <select value={orden} onChange={(e) => setOrden(e.target.value)}>
                <option value="recientes">Más recientes</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="nombre">Nombre (A-Z)</option>
              </select>
            </label>
          </div>

          {visibles.length === 0 ? (
            <p className="resultados__vacio">
              No encontramos productos con esos filtros.
            </p>
          ) : (
            <div className="catalogo__grid">
              {visibles.map((producto) => (
                <ProductCard key={producto.id} producto={producto} />
              ))}
            </div>
          )}

          <div className="resultados__pie">
            <span>
              Mostrando {visibles.length} de {ordenados.length} productos
            </span>

            <div className="paginacion">
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
                (n) => (
                  <button
                    key={n}
                    className={
                      n === paginaActual
                        ? 'paginacion__num paginacion__num--activo'
                        : 'paginacion__num'
                    }
                    onClick={() => setPagina(n)}
                  >
                    {String(n).padStart(2, '0')}
                  </button>
                )
              )}
              {paginaActual < totalPaginas && (
                <button
                  className="paginacion__sig"
                  onClick={() => setPagina(paginaActual + 1)}
                >
                  Siguiente →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Catalogo