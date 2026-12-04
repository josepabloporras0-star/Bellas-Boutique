import { useState } from 'react'
import { Link } from 'react-router-dom'
import Campo from '../components/Campo'
import { useAuth } from '../context/AuthContext'
import { useCarrito } from '../context/CarritoContext'
import { useProductos } from '../context/ProductosContext'
import { guardarPedido } from '../data/pedidos'
import './Pago.css'

const METODOS = ['Tarjeta', 'SINPE móvil', 'Transferencia']

function formatearTarjeta(valor) {
  return valor
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim()
}

function formatearVencimiento(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 4)
  return digitos.length > 2 ? `${digitos.slice(0, 2)} / ${digitos.slice(2)}` : digitos
}

function vigente(texto) {
  if (!/^\d{2} \/ \d{2}$/.test(texto)) return false
  const mes = Number(texto.slice(0, 2))
  const anio = 2000 + Number(texto.slice(5))
  const hoy = new Date()
  if (mes < 1 || mes > 12) return false
  return (
    anio > hoy.getFullYear() ||
    (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1)
  )
}

function Pago() {
  const { usuario } = useAuth()
  const { lineas, subtotal, impuesto, total, cantidadTotal, vaciar } = useCarrito()
  const { descontarStock } = useProductos()

  const [metodo, setMetodo] = useState('Tarjeta')
  const [direccion, setDireccion] = useState(usuario?.direccion ?? '')
  const [tarjeta, setTarjeta] = useState({ numero: '', vence: '', cvv: '' })
  const [referencia, setReferencia] = useState('')
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [pedido, setPedido] = useState(null)

  function elegirMetodo(m) {
    setMetodo(m)
    setReferencia('')
    setErrores({})
  }

  function validar() {
    const e = {}
    if (!direccion.trim()) e.direccion = 'Escribe la dirección de entrega.'

    if (metodo === 'Tarjeta') {
      if (tarjeta.numero.replace(/\s/g, '').length < 13) {
        e.numero = 'Revisa el número de tarjeta.'
      }
      if (!vigente(tarjeta.vence)) e.vence = 'Fecha inválida o vencida.'
      if (tarjeta.cvv.length < 3) e.cvv = 'Escribe el CVV.'
    } else if (referencia.trim().length < 4) {
      e.referencia = 'Escribe el número de comprobante o referencia.'
    }

    if (lineas.some((l) => l.cantidad > l.producto.stock)) {
      e.general = 'Alguna prenda ya no tiene suficiente stock. Revisa tu carrito.'
    }

    return e
  }

  async function confirmar(ev) {
    ev.preventDefault()

    const encontrados = validar()
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    await new Promise((resolver) => setTimeout(resolver, 900))

    const ultimos = tarjeta.numero.replace(/\s/g, '').slice(-4)

    const nuevo = guardarPedido({
      cliente: {
        id: usuario.id,
        nombre: `${usuario.nombre} ${usuario.apellidos}`,
        correo: usuario.correo,
        telefono: usuario.telefono,
      },
      direccion: direccion.trim(),
      metodo,
      detalle:
        metodo === 'Tarjeta'
          ? `Tarjeta terminada en ${ultimos}`
          : `Referencia ${referencia.trim()}`,
      lineas: lineas.map((l) => ({
        id: l.producto.id,
        nombre: l.producto.nombre,
        talla: l.talla,
        color: l.color,
        cantidad: l.cantidad,
        precio: l.producto.precio,
        subtotal: l.subtotal,
      })),
      subtotal,
      impuesto,
      total,
    })

    descontarStock(lineas)
    vaciar()
    setPedido(nuevo)
    setEnviando(false)
    window.scrollTo(0, 0)
  }

  if (pedido) {
    return (
      <section className="pago">
        <p className="pago__migas">TU COMPRA / CONFIRMACIÓN</p>

        <div className="pago__encabezado">
          <div>
            <h1 className="pago__titulo">Gracias por tu compra.</h1>
            <p className="pago__subtitulo">Aquí tienes el resumen de tu pedido.</p>
          </div>

          <ol className="pasos">
            <li className="pasos__paso">01 Carrito</li>
            <li className="pasos__paso">02 Pago</li>
            <li className="pasos__paso pasos__paso--activo">03 Confirmación</li>
          </ol>
        </div>

        <div className="confirmacion">
          <div className="confirmacion__estado">
            <span className="confirmacion__icono">✓</span>
            <div>
              <h2>Compra confirmada</h2>
              <p>Tu pedido se registró con éxito. Gracias por elegir Bellas Boutique.</p>
              <p className="confirmacion__pedido">
                PEDIDO <strong>{pedido.id}</strong>
              </p>
            </div>
          </div>

          <div className="confirmacion__factura">
            <h2>Tu factura digital está lista</h2>
            <p>Consúltala o guárdala para cuando la necesites.</p>
            <div className="confirmacion__acciones">
              <Link to={`/factura/${pedido.id}`} className="pago__btn">
                Ver factura
              </Link>
              <Link
                to={`/factura/${pedido.id}`}
                state={{ imprimir: true }}
                className="pago__btn pago__btn--secundario"
              >
                Descargar PDF
              </Link>
            </div>
          </div>
        </div>

        <Link to="/catalogo" className="pago__volver">
          ← Seguir comprando
        </Link>
      </section>
    )
  }

  if (lineas.length === 0) {
    return (
      <section className="pago pago--vacio">
        <h1 className="pago__titulo">Tu bolsa está vacía.</h1>
        <p>Agrega prendas antes de continuar con el pago.</p>
        <Link to="/catalogo" className="pago__volver">
          ← Ir al catálogo
        </Link>
      </section>
    )
  }

  return (
    <section className="pago">
      <p className="pago__migas">TU COMPRA / PAGO</p>

      <div className="pago__encabezado">
        <div>
          <h1 className="pago__titulo">Cada detalle, en su lugar.</h1>
          <p className="pago__subtitulo">Elige cómo pagar y confirma tu pedido.</p>
        </div>

        <ol className="pasos">
          <li className="pasos__paso">01 Carrito</li>
          <li className="pasos__paso pasos__paso--activo">02 Pago</li>
          <li className="pasos__paso">03 Confirmación</li>
        </ol>
      </div>

      <form className="pago__contenido" onSubmit={confirmar} noValidate>
        <div className="pago__principal">
          <h2 className="pago__seccion">Método de pago</h2>

          <div className="pago__metodos" role="radiogroup" aria-label="Método de pago">
            {METODOS.map((m) => (
              <label
                key={m}
                className={
                  metodo === m ? 'pago__metodo pago__metodo--activo' : 'pago__metodo'
                }
              >
                <input
                  type="radio"
                  name="metodo"
                  value={m}
                  checked={metodo === m}
                  onChange={() => elegirMetodo(m)}
                />
                {m}
              </label>
            ))}
          </div>

          {metodo === 'Tarjeta' && (
            <div className="pago__campos">
              <Campo
                completo
                etiqueta="Número de tarjeta"
                nombre="numero"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="0000 0000 0000 0000"
                value={tarjeta.numero}
                onChange={(e) =>
                  setTarjeta({ ...tarjeta, numero: formatearTarjeta(e.target.value) })
                }
                error={errores.numero}
              />
              <Campo
                etiqueta="Fecha de vencimiento"
                nombre="vence"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM / AA"
                value={tarjeta.vence}
                onChange={(e) =>
                  setTarjeta({ ...tarjeta, vence: formatearVencimiento(e.target.value) })
                }
                error={errores.vence}
              />
              <Campo
                etiqueta="CVV"
                nombre="cvv"
                inputMode="numeric"
                autoComplete="cc-csc"
                placeholder="123"
                value={tarjeta.cvv}
                onChange={(e) =>
                  setTarjeta({
                    ...tarjeta,
                    cvv: e.target.value.replace(/\D/g, '').slice(0, 4),
                  })
                }
                error={errores.cvv}
              />
            </div>
          )}

          {metodo === 'SINPE móvil' && (
            <>
              <div className="pago__info">
                <strong>Paga con SINPE móvil</strong>
                Envía el monto total de tu compra al número 8888-0000 (número de
                ejemplo) y escribe aquí el comprobante.
              </div>
              <Campo
                etiqueta="Número de comprobante"
                nombre="referencia"
                placeholder="Ej. 123456"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                error={errores.referencia}
              />
            </>
          )}

          {metodo === 'Transferencia' && (
            <>
              <div className="pago__info">
                <strong>Paga por transferencia</strong>
                Cuenta de ejemplo: CR00 0000 0000 0000 0000 00, a nombre de Bellas
                Boutique. Escribe aquí el número de referencia.
              </div>
              <Campo
                etiqueta="Número de referencia"
                nombre="referencia"
                placeholder="Ej. 987654"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                error={errores.referencia}
              />
            </>
          )}

          <h2 className="pago__seccion">Dirección de entrega</h2>
          <Campo
            completo
            etiqueta="Dirección"
            nombre="direccion"
            autoComplete="street-address"
            placeholder="Provincia, cantón, distrito y dirección exacta"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            error={errores.direccion}
          />

          {errores.general && (
            <p className="pago__error" role="alert">
              {errores.general}
            </p>
          )}
        </div>

        <aside className="pago__resumen">
          <h2 className="pago__resumen-titulo">Resumen de compra</h2>
          <p className="pago__resumen-sub">
            {cantidadTotal} {cantidadTotal === 1 ? 'pieza elegida' : 'piezas elegidas'} por ti
          </p>

          {lineas.map((l) => (
            <div key={l.clave} className="pago__item">
              <img src={l.imagen} alt="" />
              <div>
                <h3>{l.producto.nombre}</h3>
                <p>
                  {[l.talla && `Talla ${l.talla}`, l.color].filter(Boolean).join(' · ') ||
                    'Talla única'}{' '}
                  · Cantidad: {l.cantidad}
                </p>
              </div>
              <span>${l.subtotal.toFixed(2)}</span>
            </div>
          ))}

          <div className="pago__fila">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="pago__fila">
            <span>Impuesto (12%)</span>
            <span>${impuesto.toFixed(2)}</span>
          </div>

          <div className="pago__total">
            <span>Total a pagar</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <button type="submit" className="pago__boton" disabled={enviando}>
            {enviando ? 'Procesando...' : 'Confirmar compra'}
          </button>

          <p className="pago__demo">
            Demostración: no se realiza ningún cobro y no se guardan los datos de tu
            tarjeta.
          </p>

          <Link to="/carrito" className="pago__volver">
            ← Volver al carrito
          </Link>
        </aside>
      </form>
    </section>
  )
}

export default Pago