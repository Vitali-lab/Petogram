// Простая реализация TOTP для демо
// В реальном приложении использовался бы библиотека типа 'otplib'

export function generateTOTP(secret, timeStep = 30) {
  if (!secret) return '000000';
  
  const now = Math.floor(Date.now() / 1000)
  const timeSlice = Math.floor(now / timeStep)
  
  // Простая генерация кода на основе времени и секрета
  const hash = simpleHash(secret + timeSlice.toString())
  const code = (hash % 1000000).toString().padStart(6, '0')
  
  return code
}

export function generateSecret() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
  let secret = ''
  for (let i = 0; i < 16; i++) {
    secret += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return secret
}

export function validateTOTP(secret, code, timeStep = 30) {
  if (!secret || !code) return false;
  
  const expectedCode = generateTOTP(secret, timeStep)
  return code === expectedCode
}

function simpleHash(str) {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

export function generateQRCode(secret, username) {
  const issuer = 'Petogram'
  const label = username
  const url = `otpauth://totp/${issuer}:${label}?secret=${secret}&issuer=${issuer}`
  return url
}
