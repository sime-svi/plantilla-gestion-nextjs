// Better Auth responde en inglés y con códigos internos; aquí se traducen a lo que necesita saber
// quien intenta entrar. A propósito no se distingue "ese correo no existe" de "contraseña
// incorrecta": decirlo permitiría averiguar qué correos tienen cuenta.

type SignInErrorLike = {
  code?: string | null
  status?: number | null
}

export function signInErrorMessage(error: SignInErrorLike): string {
  if (error.status === 429) return "Demasiados intentos. Espera un minuto antes de volver a probar."

  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Correo o contraseña incorrectos."
    case "BANNED_USER":
      return "Tu usuario está desactivado. Habla con un administrador."
    case "INVALID_EMAIL":
      return "Escribe un correo válido."
    default:
      return "No se ha podido iniciar sesión. Inténtalo de nuevo."
  }
}
