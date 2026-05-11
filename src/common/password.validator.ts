export function validarPasswordSegura(password: string): string | null {
  if (!password || password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  if (!/[A-Z]/.test(password)) {
    return 'La contraseña debe contener al menos una letra mayúscula';
  }
  if (!/[0-9]/.test(password)) {
    return 'La contraseña debe contener al menos un número';
  }
  if (!/[@$!%*?&.#]/.test(password)) {
    return 'La contraseña debe contener al menos un carácter especial (@$!%*?&.#)';
  }
  return null; // null = válida
}