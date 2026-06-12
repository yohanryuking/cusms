import { getSmsInfo, formatCubanPhone } from '../src/smsLimits.js'

const ZDSMS_API_URL = 'https://zdsms.cu/api/v1/message/send'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido.' })
  }

  const apiKey = process.env.ZDSMS_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'ZDSMS_API_KEY no está configurada en el servidor.' })
  }

  const { phone, message } = req.body || {}

  if (typeof phone !== 'string' || typeof message !== 'string') {
    return res.status(400).json({ error: 'Se requieren los campos "phone" y "message".' })
  }

  const recipient = formatCubanPhone(phone)
  if (!recipient) {
    return res.status(400).json({ error: 'Número de teléfono cubano inválido.' })
  }

  const info = getSmsInfo(message)
  if (!info.valid) {
    return res.status(400).json({
      error: info.length === 0
        ? 'El mensaje no puede estar vacío.'
        : `El mensaje excede el límite de ${info.limit} caracteres (${info.unicode ? 'codificación Unicode' : 'alfabeto estándar'}).`,
    })
  }

  try {
    const zdRes = await fetch(ZDSMS_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        recipient,
        mstext: message,
      }),
    })

    const data = await zdRes.json().catch(() => null)

    if (!zdRes.ok) {
      return res.status(zdRes.status).json({
        error: data?.message || data?.error || `La API de ZDSMS respondió con error ${zdRes.status}.`,
      })
    }

    return res.status(200).json({ ok: true, data })
  } catch {
    return res.status(502).json({ error: 'No se pudo contactar a la API de ZDSMS.' })
  }
}
