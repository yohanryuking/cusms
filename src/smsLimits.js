// Límites de los SMS en Cuba:
// - 160 caracteres con el alfabeto estándar (GSM-7).
// - 70 caracteres si el mensaje contiene tildes, "ñ", emojis u otros
//   caracteres que fuerzan la codificación Unicode (UCS-2).
export const GSM_LIMIT = 160
export const UNICODE_LIMIT = 70

// Caracteres "estándar": ASCII imprimible más saltos de línea.
// Cualquier tilde, ñ, emoji o símbolo fuera de este rango activa Unicode.
const STANDARD_REGEX = /^[\x20-\x7E\n\r]*$/

export function isUnicodeMessage(text) {
  return !STANDARD_REGEX.test(text)
}

export function getSmsInfo(text) {
  const unicode = isUnicodeMessage(text)
  const limit = unicode ? UNICODE_LIMIT : GSM_LIMIT
  // Los emojis fuera del BMP ocupan 2 unidades UTF-16, igual que en el SMS real.
  const length = text.length
  return {
    unicode,
    limit,
    length,
    remaining: limit - length,
    valid: length > 0 && length <= limit,
  }
}

// Normaliza un número cubano al formato 53XXXXXXXX (10 dígitos).
// Acepta: 5XXXXXXX, 535XXXXXXX, +53 5XXXXXXX, con espacios o guiones.
export function formatCubanPhone(phone) {
  const digits = phone.replace(/\D/g, '')

  if (digits.length === 10 && digits.startsWith('53')) {
    return digits
  }
  if (digits.length === 8 && digits.startsWith('5')) {
    return `53${digits}`
  }
  return null
}
