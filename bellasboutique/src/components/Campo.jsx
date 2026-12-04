import { useState } from 'react'
import './Campo.css'

function Campo({ etiqueta, nombre, error, completo, type = 'text', ...resto }) {
  const [visible, setVisible] = useState(false)
  const esClave = type === 'password'

  return (
    <div className={completo ? 'campo campo--completo' : 'campo'}>
      <label htmlFor={nombre}>{etiqueta}</label>

      <div className="campo__control">
        <input
          id={nombre}
          name={nombre}
          type={esClave && visible ? 'text' : type}
          className={esClave ? 'con-ojo' : undefined}
          aria-invalid={Boolean(error)}
          {...resto}
        />
        {esClave && (
          <button
            type="button"
            className="campo__ojo"
            onClick={() => setVisible(!visible)}
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </button>
        )}
      </div>

      {error && <p className="campo__error">{error}</p>}
    </div>
  )
}

export default Campo