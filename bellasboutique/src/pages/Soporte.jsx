import { useEffect, useRef, useState } from 'react'
import Campo from '../components/Campo'
import { useAuth } from '../context/AuthContext'
import { useProductos } from '../context/ProductosContext'
import './Soporte.css'

const PESTANAS = [
  { id: 'faq', etiqueta: 'Preguntas frecuentes' },
  { id: 'sugerencia', etiqueta: 'Enviar sugerencia' },
  { id: 'encuesta', etiqueta: 'Encuesta de satisfacción' },
  { id: 'chat', etiqueta: 'Chat en línea' },
]

const PREGUNTAS = [
  {
    p: '¿Cómo puedo pagar?',
    r: 'Aceptamos tarjeta, SINPE móvil y transferencia bancaria. Eliges el método al final de tu compra, en el paso de pago.',
  },
  {
    p: '¿Cuánto tarda el envío?',
    r: 'El envío se coordina al confirmar tu pedido. Nos pondremos en contacto contigo para acordar la entrega.',
  },
  {
    p: '¿Puedo hacer una devolución?',
    r: 'Sí. Puedes solicitar un cambio o una devolución sin complicaciones. Escríbenos por el chat o envíanos una sugerencia con tu número de pedido.',
  },
  {
    p: '¿Cómo sé si hay stock?',
    r: 'En cada producto verás las unidades disponibles, y las tallas agotadas aparecen tachadas. También puedes preguntarnos en el chat.',
  },
  {
    p: '¿Dónde encuentro mi factura?',
    r: 'En tu cuenta, dentro de "Mis pedidos". Desde ahí puedes verla y guardarla en PDF.',
  },
  {
    p: '¿Puedo cambiar mis datos o mi contraseña?',
    r: 'Sí, desde tu perfil. Ahí también puedes elegir tus tallas favoritas y personalizar tu imagen.',
  },
]

const ATAJOS = ['¿Hay stock?', 'Envíos', 'Devoluciones', 'Formas de pago']

const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const ahora = () =>
  new Date().toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' })

function renderizarTexto(texto) {
  const partes = texto.split(/(https?:\/\/[^\s]+)/g)
  return partes.map((parte, i) => {
    if (/^https?:\/\/[^\s]+$/.test(parte)) {
      return (
        <a
          key={i}
          href={parte}
          target="_blank"
          rel="noopener noreferrer"
          className="chat__enlace"
        >
          {parte}
        </a>
      )
    }
    return parte
  })
}

function guardarRegistro(clave, registro) {
  try {
    const lista = JSON.parse(localStorage.getItem(clave)) ?? []
    const nuevo = {
      ...registro,
      id: Date.now(),
      fecha: new Date().toISOString(),
    }
    localStorage.setItem(clave, JSON.stringify([...lista, nuevo]))
    return true
  } catch {
    return false
  }
}

function responder(texto, productos) {
  const t = normalizar(texto)

  const producto = productos.find((p) => t.includes(normalizar(p.nombre)))
  if (producto) {
    if (producto.stock === 0) {
      return `Por ahora "${producto.nombre}" está agotado.`
    }
    const agotadas = producto.tallasAgotadas ?? []
    const tallas = (producto.tallas ?? []).filter((x) => !agotadas.includes(x))
    const extra = tallas.length > 0 ? ` y tenemos las tallas ${tallas.join(', ')}` : ''
    return `Sí, "${producto.nombre}" está disponible: quedan ${producto.stock} unidades${extra}.`
  }

  if (/envio|entrega|domicilio/.test(t)) {
    return 'El envío se coordina al confirmar tu pedido. Nos ponemos en contacto contigo para acordar la entrega.'
  }
  if (/devol|cambio|reembolso/.test(t)) {
    return 'Puedes solicitar un cambio o devolución sin complicaciones. Cuéntanos tu número de pedido y te ayudamos.'
  }
  if (/pago|pagar|tarjeta|sinpe|transferencia/.test(t)) {
    return 'Aceptamos tarjeta, SINPE móvil y transferencia. Eliges el método al final de tu compra.'
  }
  if (/factura/.test(t)) {
    return 'Tu factura está en tu cuenta, en "Mis pedidos". Desde ahí puedes verla y descargarla.'
  }
  if (/stock|disponib|talla/.test(t)) {
    return 'Escríbenos el nombre de la prenda y te confirmamos el stock y las tallas disponibles.'
  }
  if (/suscribete a rafocchi/.test(t)) {
    return 'Por supuesto que sí: https://www.youtube.com/@Rafocchi'
  }
  if (/hola|buenas|buenos/.test(t)) {
    return '¡Hola! ¿En qué podemos ayudarte hoy?'
  }
  if (/gracias/.test(t)) {
    return '¡Con gusto! Si necesitas algo más, aquí estamos.'
  }
  return 'Gracias por escribirnos. Puedes preguntarnos por stock, envíos, pagos o devoluciones.'
}

function Gracias({ titulo, texto, boton, onOtra }) {
  return (
    <div className="soporte__ok" role="status">
      <h3>{titulo}</h3>
      <p>{texto}</p>
      <button
        type="button"
        className="soporte__btn soporte__btn--secundario"
        onClick={onOtra}
      >
        {boton}
      </button>
    </div>
  )
}

function Sugerencia() {
  const { usuario } = useAuth()
  const [asunto, setAsunto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [errores, setErrores] = useState({})
  const [errorGuardar, setErrorGuardar] = useState('')
  const [enviado, setEnviado] = useState(false)

  function enviar(e) {
    e.preventDefault()
    setErrorGuardar('')

    const nuevos = {}
    if (asunto.trim().length < 3) nuevos.asunto = 'Escribe un asunto.'
    if (mensaje.trim().length < 10) {
      nuevos.mensaje = 'Cuéntanos un poco más (mínimo 10 caracteres).'
    }
    setErrores(nuevos)
    if (Object.keys(nuevos).length > 0) return

    const ok = guardarRegistro('sugerencias', {
      asunto: asunto.trim(),
      mensaje: mensaje.trim(),
      correo: usuario?.correo ?? null,
    })

    if (!ok) {
      setErrorGuardar('No pudimos guardar tu sugerencia. Inténtalo de nuevo.')
      return
    }
    setEnviado(true)
  }

  function otra() {
    setAsunto('')
    setMensaje('')
    setErrores({})
    setEnviado(false)
  }

  if (enviado) {
    return (
      <Gracias
        titulo="¡Gracias por tu idea!"
        texto="Recibimos tu sugerencia. Nos ayuda a mejorar tu experiencia."
        boton="Enviar otra"
        onOtra={otra}
      />
    )
  }

  return (
    <form className="soporte__form" onSubmit={enviar} noValidate>
      <Campo
        etiqueta="Asunto"
        nombre="asunto"
        value={asunto}
        onChange={(e) => setAsunto(e.target.value)}
        error={errores.asunto}
        placeholder="Ej. Una nueva colección"
      />

      <div className="campo">
        <label htmlFor="mensaje">Mensaje</label>
        <textarea
          id="mensaje"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Escribe aquí tu sugerencia..."
        />
        {errores.mensaje && <p className="campo__error">{errores.mensaje}</p>}
      </div>

      {errorGuardar && (
        <p className="soporte__error" role="alert">
          {errorGuardar}
        </p>
      )}

      <button type="submit" className="soporte__btn">
        Enviar sugerencia
      </button>
    </form>
  )
}

function Encuesta() {
  const { usuario } = useAuth()
  const [nota, setNota] = useState(0)
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)

  function enviar(e) {
    e.preventDefault()

    if (nota === 0) {
      setError('Elige una calificación de 1 a 5.')
      return
    }

    const ok = guardarRegistro('encuestas', {
      nota,
      comentario: comentario.trim(),
      correo: usuario?.correo ?? null,
    })

    if (!ok) {
      setError('No pudimos guardar tu respuesta. Inténtalo de nuevo.')
      return
    }
    setEnviado(true)
  }

  function otra() {
    setNota(0)
    setComentario('')
    setError('')
    setEnviado(false)
  }

  if (enviado) {
    return (
      <Gracias
        titulo="¡Gracias por tu opinión!"
        texto="Tu respuesta nos ayuda a crear una mejor experiencia para ti."
        boton="Responder de nuevo"
        onOtra={otra}
      />
    )
  }

  return (
    <form className="soporte__form" onSubmit={enviar} noValidate>
      <div>
        <p className="soporte__pregunta">¿Qué tan satisfecha(o) estás con tu experiencia general?</p>

        <div className="estrellas" role="radiogroup" aria-label="Calificación de 1 a 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={nota === n}
              aria-label={`${n} de 5`}
              className={n <= nota ? 'estrella estrella--activa' : 'estrella'}
              onClick={() => {
                setNota(n)
                setError('')
              }}
            >
              {n <= nota ? '★' : '☆'}
            </button>
          ))}
        </div>

        <p className="soporte__leyenda">1 = Muy insatisfecha(o) · 5 = Muy satisfecha(o)</p>
        {error && <p className="campo__error">{error}</p>}
      </div>

      <div className="campo">
        <label htmlFor="comentarios">Comentarios adicionales (opcional)</label>
        <textarea
          id="comentarios"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          placeholder="Cuéntanos un poco más..."
        />
      </div>

      <button type="submit" className="soporte__btn">
        Enviar encuesta
      </button>
    </form>
  )
}

function Chat({ activo }) {
  const { productos } = useProductos()
  const [mensajes, setMensajes] = useState(() => [
    {
      id: 1,
      de: 'asistente',
      texto: '¡Hola! Soy el asistente de Bellas Boutique. ¿En qué podemos ayudarte?',
      hora: ahora(),
    },
  ])
  const [entrada, setEntrada] = useState('')
  const [escribiendo, setEscribiendo] = useState(false)
  const lista = useRef(null)
  const temporizadores = useRef([])

  useEffect(() => {
    const pendientes = temporizadores.current
    return () => pendientes.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    const el = lista.current
    if (el) el.scrollTop = el.scrollHeight
  }, [mensajes, escribiendo, activo])

  function mandar(texto) {
    const limpio = texto.trim()
    if (!limpio) return

    setMensajes((m) => [
      ...m,
      { id: Date.now(), de: 'cliente', texto: limpio, hora: ahora() },
    ])
    setEntrada('')
    setEscribiendo(true)

    const id = setTimeout(() => {
      setMensajes((m) => [
        ...m,
        {
          id: Date.now() + 1,
          de: 'asistente',
          texto: responder(limpio, productos),
          hora: ahora(),
        },
      ])
      setEscribiendo(false)
    }, 800)
    temporizadores.current.push(id)
  }

  function enviar(e) {
    e.preventDefault()
    mandar(entrada)
  }

  return (
    <div className="chat">
      <div className="chat__lista" ref={lista} role="log" aria-live="polite">
        {mensajes.map((m) => (
          <div key={m.id} className={`chat__msg chat__msg--${m.de}`}>
            {renderizarTexto(m.texto)}
            <span className="chat__hora">{m.hora}</span>
          </div>
        ))}
        {escribiendo && <p className="chat__escribiendo">El asistente está escribiendo...</p>}
      </div>

      <div className="chat__atajos">
        {ATAJOS.map((a) => (
          <button key={a} type="button" className="chat__atajo" onClick={() => mandar(a)}>
            {a}
          </button>
        ))}
      </div>

      <form className="chat__form" onSubmit={enviar}>
        <input
          type="text"
          value={entrada}
          onChange={(e) => setEntrada(e.target.value)}
          placeholder="Escribe un mensaje..."
          aria-label="Escribe un mensaje"
        />
        <button type="submit" className="soporte__btn">
          Enviar
        </button>
      </form>
    </div>
  )
}

function Soporte() {
  const [pestana, setPestana] = useState('faq')

  return (
    <section className="soporte">
      <p className="soporte__migas">CERCA DE TI / SOPORTE</p>

      <div className="soporte__encabezado">
        <div>
          <h1 className="soporte__titulo">Estamos para ayudarte.</h1>
          <p className="soporte__sub">
            Resolvemos tus dudas, escuchamos tus ideas y cuidamos tu experiencia.
          </p>
        </div>

        <span className="soporte__estado">
          <span className="soporte__punto" aria-hidden="true" />
          Asistente en línea
        </span>
      </div>

      <div className="soporte__tabs" role="tablist" aria-label="Opciones de soporte">
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            id={`tab-${p.id}`}
            type="button"
            role="tab"
            aria-selected={pestana === p.id}
            aria-controls={`panel-${p.id}`}
            className={pestana === p.id ? 'soporte__tab soporte__tab--activa' : 'soporte__tab'}
            onClick={() => setPestana(p.id)}
          >
            {p.etiqueta}
          </button>
        ))}
      </div>

      <div
        id="panel-faq"
        role="tabpanel"
        aria-labelledby="tab-faq"
        hidden={pestana !== 'faq'}
        className="soporte__panel"
      >
        <h2 className="soporte__seccion">Preguntas frecuentes</h2>
        <p className="soporte__lead">Respuestas para comprar con tranquilidad.</p>

        <div className="faq">
          {PREGUNTAS.map((q) => (
            <details key={q.p} name="faq">
              <summary>{q.p}</summary>
              <p>{q.r}</p>
            </details>
          ))}
        </div>
      </div>

      <div
        id="panel-sugerencia"
        role="tabpanel"
        aria-labelledby="tab-sugerencia"
        hidden={pestana !== 'sugerencia'}
        className="soporte__panel"
      >
        <h2 className="soporte__seccion">Tus ideas nos inspiran.</h2>
        <p className="soporte__lead">Cuéntanos cómo podemos mejorar tu experiencia.</p>
        <Sugerencia />
      </div>

      <div
        id="panel-encuesta"
        role="tabpanel"
        aria-labelledby="tab-encuesta"
        hidden={pestana !== 'encuesta'}
        className="soporte__panel"
      >
        <h2 className="soporte__seccion">Tu opinión importa.</h2>
        <p className="soporte__lead">Ayúdanos a crear una mejor experiencia para ti.</p>
        <Encuesta />
      </div>

      <div
        id="panel-chat"
        role="tabpanel"
        aria-labelledby="tab-chat"
        hidden={pestana !== 'chat'}
        className="soporte__panel"
      >
        <h2 className="soporte__seccion">Conversemos.</h2>
        <p className="soporte__lead">Atención cercana, en tiempo real.</p>
        <Chat activo={pestana === 'chat'} />
      </div>
    </section>
  )
}

export default Soporte
