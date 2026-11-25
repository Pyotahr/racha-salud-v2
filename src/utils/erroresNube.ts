/** Mensajes claros en español para los errores de Firebase (regla 9). Puro, para poder probarlo. */
const MENSAJES: Readonly<Record<string, string>> = {
  'auth/invalid-email': 'El correo no tiene un formato válido.',
  'auth/missing-email': 'Escribe tu correo.',
  'auth/missing-password': 'Escribe tu contraseña.',
  'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
  'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.',
  'auth/invalid-credential': 'El correo o la contraseña no coinciden.',
  'auth/wrong-password': 'El correo o la contraseña no coinciden.',
  'auth/user-not-found': 'El correo o la contraseña no coinciden.',
  'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  'auth/network-request-failed': 'Sin conexión. Tus datos siguen guardados en el teléfono.',
  'auth/requires-recent-login': 'Por seguridad, vuelve a escribir tu contraseña.',
  'auth/user-disabled': 'Esta cuenta está desactivada.',
  'permission-denied': 'La nube rechazó el cambio. Cierra sesión y vuelve a entrar.',
  unavailable: 'Sin conexión. Se sincroniza cuando vuelva la red.',
  'deadline-exceeded': 'La nube tardó demasiado. Se intenta de nuevo más tarde.',
  'documento-ilegible': 'Tu respaldo en la nube tiene un formato que esta versión no entiende. No se tocó. Actualiza la app.',
  'resource-exhausted': 'La nube llegó a su límite diario. Tus datos siguen en el teléfono.',
};

export function mensajeDeError(e: unknown): string {
  const codigo = e && typeof e === 'object' && 'code' in e && typeof e.code === 'string' ? e.code : '';
  return MENSAJES[codigo] ?? 'Algo falló al conectar con la nube. Tus datos siguen en el teléfono.';
}

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validación previa (sin red): evita pedirle a Firebase algo que va a rechazar. Devuelve el error o null. */
export function validarCredenciales(correo: string, clave: string): string | null {
  if (!FORMATO_CORREO.test(correo.trim())) return MENSAJES['auth/invalid-email'];
  if (clave.length < 6) return MENSAJES['auth/weak-password'];
  return null;
}
