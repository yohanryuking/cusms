import { useState } from 'react'
import { getSmsInfo, formatCubanPhone } from './smsLimits.js'
import './App.css'

export default function App() {
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState(null)

  const info = getSmsInfo(message)
  const formattedPhone = formatCubanPhone(phone)
  const phoneValid = formattedPhone !== null

  const handleMessageChange = (e) => {
    const text = e.target.value
    const { limit } = getSmsInfo(text)
    // Recorta si el texto excede el límite vigente (p. ej. al pegar,
    // o cuando agregar una tilde baja el límite de 160 a 70).
    setMessage(text.length > limit ? text.slice(0, limit) : text)
    setResult(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!phoneValid || !info.valid || sending) return

    setSending(true)
    setResult(null)
    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, message }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setResult({ ok: true, text: 'SMS enviado correctamente.' })
        setMessage('')
      } else {
        setResult({ ok: false, text: data.error || 'No se pudo enviar el SMS.' })
      }
    } catch {
      setResult({ ok: false, text: 'Error de conexión. Inténtalo de nuevo.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="card">
      <h1>CuSMS</h1>
      <p className="subtitle">Envía un SMS a cualquier número de Cuba</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="phone">Número de teléfono</label>
        <input
          id="phone"
          type="tel"
          placeholder="+53 5XXXXXXX"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value)
            setResult(null)
          }}
          autoComplete="tel"
        />
        {phone && !phoneValid && (
          <p className="hint error">
            Número inválido. Usa un móvil cubano: 5XXXXXXX, con o sin el prefijo +53.
          </p>
        )}

        <label htmlFor="message">Mensaje</label>
        <textarea
          id="message"
          rows={5}
          placeholder="Escribe tu mensaje…"
          value={message}
          onChange={handleMessageChange}
        />
        <div className="meta">
          <span className={info.unicode ? 'badge unicode' : 'badge'}>
            {info.unicode ? 'Unicode (tildes/ñ/emoji) · máx. 70' : 'Estándar · máx. 160'}
          </span>
          <span className={info.remaining === 0 ? 'counter limit' : 'counter'}>
            {info.length}/{info.limit}
          </span>
        </div>

        <button type="submit" disabled={!phoneValid || !info.valid || sending}>
          {sending ? 'Enviando…' : 'Enviar SMS'}
        </button>
      </form>

      {result && (
        <p className={result.ok ? 'status success' : 'status error'}>{result.text}</p>
      )}
    </main>
  )
}
