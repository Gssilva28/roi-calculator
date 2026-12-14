import { useRef, useState } from 'react'

function EmbedDialog({ theme, currency, onClose }) {
  const textareaRef = useRef(null)
  const [message, setMessage] = useState('')

  const url = `${window.location.origin}${window.location.pathname}?embed=1&theme=${theme}&currency=${currency}`
  const code = `<iframe src="${url}" width="100%" height="900" style="border:0" title="Calculadora de ROI"></iframe>`

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Copiado!')
    } catch {
      textareaRef.current.select()
      setMessage('Não consegui copiar sozinho. O texto está selecionado: use Cmd+C (ou Ctrl+C).')
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="card modal"
        role="dialog"
        aria-modal="true"
        aria-label="Código para incorporar"
        onClick={(event) => event.stopPropagation()}
      >
        <h2>Incorporar em outro site</h2>
        <p className="modal-text">Copie o código abaixo e cole na página onde quer mostrar a calculadora.</p>
        <textarea ref={textareaRef} readOnly value={code} rows={4} onFocus={(event) => event.target.select()} />
        <p className="modal-note">
          Atenção: este endereço ({window.location.origin}) só funciona em outros sites depois que a calculadora
          for publicada na internet.
        </p>
        <div className="modal-actions">
          <button type="button" onClick={copy}>
            Copiar código
          </button>
          <button type="button" className="toggle-button" onClick={onClose}>
            Fechar
          </button>
          {message && <span className="modal-message" role="status">{message}</span>}
        </div>
      </section>
    </div>
  )
}

export default EmbedDialog
