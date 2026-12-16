import { createLocalizedMessages } from '@/lib/i18n/locale';
export const authMessages = createLocalizedMessages({
  art: {
    bubble: '¡Tus palabras te esperan!',
    kicker: 'VOCABULARIO · A TU RITMO',
    headlineStart: 'Explora, colecciona y',
    headlineAccent: 'defiende',
    headlineEnd: 'cada palabra.',
    text: 'Cinco minutos al día mantienen tu racha.'
  },
  shared: {
    emailLabel: 'Correo electrónico',
    emailPlaceholder: 'tu@correo.com',
    passwordLabel: 'Contraseña',
    passwordPlaceholder: 'Tu contraseña',
    showPassword: 'Mostrar contraseña',
    hidePassword: 'Ocultar contraseña',
    continueAsGuest: 'Continuar sin cuenta',
    offlineNote: 'Funciona sin conexión, con o sin cuenta.'
  },
  login: {
    title: 'Inicia sesión',
    subtitle: 'Guarda tu progreso y sincronízalo entre dispositivos.',
    submit: 'Iniciar sesión',
    headerCta: 'Iniciar sesión',
    submitting: 'Iniciando sesión…',
    registerPrompt: '¿No tienes cuenta?',
    registerLink: 'Crear cuenta'
  },
  register: {
    title: 'Crea tu cuenta',
    subtitle: 'Guarda tu progreso y sincronízalo entre dispositivos.',
    confirmPasswordLabel: 'Confirmar contraseña',
    confirmPasswordPlaceholder: 'Repite tu contraseña',
    passwordHint: 'Mínimo 8 caracteres.',
    submit: 'Crear cuenta',
    submitting: 'Creando tu cuenta…',
    loginPrompt: '¿Ya tienes cuenta?',
    loginLink: 'Inicia sesión'
  },
  confirmation: {
    title: 'Revisa tu correo',
    subtitle: 'Falta un paso para activar tu cuenta.',
    notice:
      'Si este correo puede registrarse, le enviamos un enlace de confirmación:',
    backToLogin: 'Volver a iniciar sesión'
  },
  errors: {
    invalidCredentials: 'El correo o la contraseña no son correctos.',
    emailNotConfirmed:
      'Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.',
    rateLimited:
      'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
    weakPassword:
      'Esa contraseña es muy débil. Usa una más larga y difícil de adivinar.',
    notConfigured:
      'Las cuentas no están disponibles aquí. Puedes continuar sin cuenta.',
    network: 'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.',
    fallback: {
      signIn: 'No pudimos iniciar sesión. Inténtalo de nuevo.',
      signUp:
        'No pudimos crear tu cuenta. Si ya te registraste con este correo, inicia sesión.'
    }
  },
  logout: {
    label: 'Cerrar sesión'
  }
});
