const CURRENT_USER_KEY = 'petogram_current_user'
const SESSION_TOKEN_KEY = 'petogram_session_token'
const REMEMBER_ME_KEY = 'petogram_remember_me'

export function getCurrentUsername() {
  return localStorage.getItem(CURRENT_USER_KEY) || sessionStorage.getItem(CURRENT_USER_KEY)
}

export function setCurrentUsername(username, rememberMe = false) {
  if (rememberMe) {
    localStorage.setItem(CURRENT_USER_KEY, username)
    localStorage.setItem(REMEMBER_ME_KEY, 'true')
  } else {
    sessionStorage.setItem(CURRENT_USER_KEY, username)
    localStorage.removeItem(REMEMBER_ME_KEY)
  }
}

export function clearCurrentUsername() {
  localStorage.removeItem(CURRENT_USER_KEY)
  sessionStorage.removeItem(CURRENT_USER_KEY)
  localStorage.removeItem(SESSION_TOKEN_KEY)
  localStorage.removeItem(REMEMBER_ME_KEY)
}

export function isRememberMeEnabled() {
  return localStorage.getItem(REMEMBER_ME_KEY) === 'true'
}

export function generateSessionToken() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
}

export function setSessionToken(token, rememberMe = false) {
  if (rememberMe) {
    localStorage.setItem(SESSION_TOKEN_KEY, token)
  } else {
    sessionStorage.setItem(SESSION_TOKEN_KEY, token)
  }
}

export function getSessionToken() {
  return localStorage.getItem(SESSION_TOKEN_KEY) || sessionStorage.getItem(SESSION_TOKEN_KEY)
}

export function validateSession() {
  const token = getSessionToken()
  const username = getCurrentUsername()
  
  if (!token || !username) {
    return false
  }
  
  // В реальном приложении здесь была бы проверка токена на сервере
  // Для демо просто проверяем наличие токена
  return true
}

export async function getCurrentUserProfile(db) {
  const username = getCurrentUsername();
  try {
    if (db) {
      const profile = await db.get('profiles', username);
      return profile || { name: username };
    }
  } catch {}
  return { name: username };
}

