import { createLocalizedMessages } from '@/lib/i18n/locale';
export const authMessages = createLocalizedMessages({
  brand: {
    primary: 'Vokki',
    accent: 'Up'
  },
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
    genericError: 'No pudimos iniciar sesión. Inténtalo de nuevo.'
  },
  logout: {
    label: 'Cerrar sesión'
  }
});
