export type AppLanguage = 'Español' | 'English';

const DEFAULT_LANGUAGE: AppLanguage = 'Español';
let activeLanguage: AppLanguage = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

import {
  extraDynamicTranslations,
  extraTranslations
} from './locale-extra-translations';

const baseTranslations: Record<string, string> = {
  'Conexión…': 'Connecting…',
  Sincronizado: 'Synced',
  'Al día': 'Up to date',
  'Sin conexión': 'Offline',
  'Esta página no existe': 'This page does not exist',
  'Ir al inicio': 'Go home',
  'Ver mis tarjetas': 'View my cards',
  'Buscar en Vokki Up': 'Search Vokki Up',
  'Busca una palabra o una nota…': 'Search for a word or note…',
  'Algo salió mal': 'Something went wrong',
  Reintentar: 'Try again',
  'Cargando…': 'Loading…',
  'Nivel B1': 'B1 level',
  'Inicia sesión': 'Sign in',
  'Guarda tu progreso y sincronízalo entre dispositivos.':
    'Save your progress and sync it across devices.',
  'Correo electrónico': 'Email',
  Contraseña: 'Password',
  'Mostrar contraseña': 'Show password',
  'Ocultar contraseña': 'Hide password',
  'Iniciar sesión': 'Sign in',
  'Iniciando sesión…': 'Signing in…',
  'Continuar sin cuenta': 'Continue without an account',
  'No pudimos iniciar sesión. Inténtalo de nuevo.':
    'We could not sign you in. Try again.',
  'Cerrar sesión': 'Sign out',
  Notas: 'Notes',
  'Tus apuntes, sin tarjetas': 'Your notes, separate from cards',
  'Expresiones, reglas y observaciones. Separadas de tus tarjetas.':
    'Expressions, rules, and observations. Separate from your cards.',
  'Nueva nota': 'New note',
  'Buscar notas': 'Search notes',
  'Buscar en tus notas…': 'Search your notes…',
  'Filtrar notas': 'Filter notes',
  'Volver a Notas': 'Back to Notes',
  'Administrar categorías': 'Manage categories',
  'Ocultar categorías': 'Hide categories',
  'Nueva categoría': 'New category',
  'Cambiar nombre de categoría': 'Rename category',
  Crear: 'Create',
  Guardar: 'Save',
  Cancelar: 'Cancel',
  'Editar nombre': 'Edit name',
  'Guardando…': 'Saving…',
  'Escribe un nombre de hasta 60 caracteres.': 'Enter a name of up to 60 characters.',
  'No se pudo guardar tu nombre. Inténtalo de nuevo.': 'Your name could not be saved. Try again.',
  Renombrar: 'Rename',
  Eliminar: 'Delete',
  Predeterminada: 'Default',
  'Las notas se conservarán en General.': 'Notes will be kept in General.',
  'Tus notas': 'Your notes',
  'Nota sin título': 'Untitled note',
  'Ninguna nota coincide con tu búsqueda.': 'No notes match your search.',
  'Marcar como favorita': 'Mark as favorite',
  'Quitar de favoritas': 'Remove from favorites',
  'Nota abierta': 'Open note',
  Formato: 'Formatting',
  Negrita: 'Bold',
  Cursiva: 'Italic',
  Subrayado: 'Underline',
  Lista: 'List',
  'Guardada localmente': 'Saved locally',
  'Cambios sin guardar': 'Unsaved changes',
  'Título de la nota': 'Note title',
  'Dale un título a tu nota': 'Give your note a title',
  Categoría: 'Category',
  'Contenido de la nota': 'Note content',
  'Anota una idea, una frase o algo que quieras recordar…':
    'Write an idea, a phrase, or something you want to remember…',
  'Un espacio solo tuyo para pensar en voz alta.':
    'A space just for you to think out loud.',
  'Guardar nota': 'Save note',
  Escritura: 'Writing',
  'Elige un tema, escribe y recibe feedback cuando haya conexión.':
    'Choose a topic, write, and get feedback when you are online.',
  Historial: 'History',
  'Ver historial': 'View history',
  'Categoría de escritura': 'Writing category',
  'Reto de': 'Challenge:',
  'Cambiar tema': 'Change topic',
  'Ejercicio de escritura': 'Writing exercise',
  'Tu respuesta': 'Your response',
  palabras: 'words',
  'Guardado en el dispositivo': 'Saved on this device',
  'Analizar con IA': 'Analyze with AI',
  'Feedback de ejemplo': 'Example feedback',
  'Clara y bien organizada': 'Clear and well organized',
  Claridad: 'Clarity',
  Vocabulario: 'Vocabulary',
  Gramática: 'Grammar',
  Correcciones: 'Corrections',
  'Últimos textos': 'Recent writing',
  Tarjetas: 'Cards',
  'Nueva tarjeta': 'New card',
  'Con IA o manual': 'With AI or manually',
  Repasar: 'Review',
  pendientes: 'pending',
  pendiente: 'pending',
  hoy: 'today',
  mañana: 'tomorrow',
  Grupos: 'Groups',
  'Grupos de tarjetas': 'Card groups',
  Todas: 'All',
  'Nuevo grupo': 'New group',
  'Todas mis tarjetas': 'All my cards',
  'Mis tarjetas': 'My cards',
  'Buscar tarjetas': 'Search cards',
  'Buscar palabra o significado…': 'Search word or meaning…',
  'Filtrar por categoría': 'Filter by category',
  'No hay tarjetas con ese filtro.': 'No cards match this filter.',
  'Sin grupo': 'No group',
  Nueva: 'New',
  Aprendiendo: 'Learning',
  Dominada: 'Mastered',
  'Volver a grupos': 'Back to groups',
  Grupo: 'Group',
  'Más opciones del grupo': 'More group options',
  'Opciones del grupo': 'Group options',
  'Cambiar color': 'Change color',
  'Eliminar grupo': 'Delete group',
  'Tarjetas del grupo': 'Cards in this group',
  Añadir: 'Add',
  'Este grupo todavía está vacío': 'This group is still empty',
  'Añade una tarjeta para empezar a reunir palabras aquí.':
    'Add a card to start collecting words here.',
  'Añadir tarjeta': 'Add card',
  'Volver a Tarjetas': 'Back to Cards',
  'Solo 2 campos son obligatorios': 'Only 2 fields are required',
  'Solo la palabra y el significado son obligatorios.':
    'Only the word and meaning are required.',
  'Forma de crear': 'Creation method',
  'Con IA': 'With AI',
  IA: 'AI',
  Manual: 'Manual',
  'Así se verá tu tarjeta': 'This is how your card will look',
  'Tu palabra': 'Your word',
  'Su significado aparecerá aquí': 'Its meaning will appear here',
  'Sugerir significado y ejemplo': 'Suggest meaning and example',
  'Lo esencial': 'Essentials',
  'Palabra o frase en inglés': 'English word or phrase',
  'Significado en español': 'Meaning in Spanish',
  'Corto y claro': 'Short and clear',
  'Para recordarla mejor': 'To remember it better',
  Opcional: 'Optional',
  'Ejemplo natural': 'Natural example',
  Pronunciación: 'Pronunciation',
  'Escuchar pronunciación': 'Listen to pronunciation',
  'Idioma de pronunciación (BCP 47)': 'Pronunciation language (BCP 47)',
  'Reproducir pronunciación automáticamente':
    'Play pronunciation automatically',
  'Usa una etiqueta de idioma BCP 47 válida de hasta 35 caracteres.':
    'Enter a valid BCP 47 language tag up to 35 characters.',
  'La síntesis de voz no está disponible en este navegador.':
    'Speech synthesis is unavailable in this browser.',
  'No se pudo reproducir el audio. Puedes volver a intentarlo.':
    'Audio could not be played. You can try again.',
  'Etiquetas por tema': 'Topic tags',
  'Nueva etiqueta': 'New tag',
  'Etiquetas separadas por comas': 'Tags separated by commas',
  Limpiar: 'Clear',
  'Guardar tarjeta': 'Save card',
  'Preparando tu repaso…': 'Preparing your review…',
  Salir: 'Exit',
  'Avance de la sesión': 'Session progress',
  'Funciona sin conexión': 'Works offline',
  Significado: 'Meaning',
  Ejemplo: 'Example',
  'Intenta recordarla, luego toca para ver':
    'Try to remember it, then tap to reveal',
  'Mostrar significado': 'Show meaning',
  'Califica esta tarjeta': 'Rate this card',
  '¿Qué tan fácil fue recordarla?': 'How easy was it to remember?',
  Difícil: 'Hard',
  Bien: 'Good',
  Fácil: 'Easy',
  'Sesión completa': 'Session complete',
  'Tu racha sube a': 'Your streak is now',
  'Lo próximo vuelve mañana.': 'The next cards return tomorrow.',
  'Volver al inicio': 'Back home',
  'Repasar otra vez': 'Review again',
  '(no cuenta para la meta)': '(does not count toward the goal)',
  'Repasar otra vez no cuenta para la meta diaria.':
    'Reviewing again does not count toward the daily goal.',
  'Por ahora, ya estás al día.': 'You are up to date for now.',
  'Volver a mis tarjetas': 'Back to my cards',
  'Nueva tarjeta con IA': 'New card with AI',
  Pasos: 'Steps',
  'En línea': 'Online',
  Agregar: 'Add',
  Revisar: 'Review',
  'Requiere conexión': 'Requires a connection',
  'Escribe una o varias palabras': 'Write one or more words',
  'o también': 'or',
  'Sube una imagen con vocabulario': 'Upload an image with vocabulary',
  'Tus apuntes, una página del libro o la pizarra de clase.':
    'Your notes, a book page, or the classroom board.',
  'Tomar foto': 'Take a photo',
  'Elegir imagen': 'Choose image',
  'Quitar imagen': 'Remove image',
  'Guardar en el grupo': 'Save to group',
  'Puedes cambiar el grupo de cada tarjeta al revisarlas.':
    'You can change each card’s group while reviewing them.',
  'Nada se guarda hasta que lo confirmes.':
    'Nothing is saved until you confirm it.',
  'Generar propuestas': 'Generate suggestions',
  'Agrega palabras o una imagen para continuar':
    'Add words or an image to continue',
  'Preparando tus tarjetas': 'Preparing your cards',
  'Suele tardar menos de 15 segundos.':
    'It usually takes less than 15 seconds.',
  'propuestas listas': 'suggestions ready',
  'Revisa las propuestas': 'Review suggestions',
  'Aceptar todas': 'Accept all',
  'Descartar todas': 'Discard all',
  'Sí, descartar': 'Yes, discard',
  Deshacer: 'Undo',
  'Empezar de nuevo': 'Start over',
  'Ortografía corregida:': 'Spelling corrected:',
  Relacionadas: 'Related',
  Rechazar: 'Reject',
  Editar: 'Edit',
  Aceptar: 'Accept',
  Aceptada: 'Accepted',
  Pendiente: 'Pending',
  Incompleta: 'Incomplete',
  'Escribirlo yo': 'Write it myself',
  'Escrita por ti': 'Written by you',
  'De la imagen': 'From the image',
  'tarjetas creadas': 'cards created',
  'Tarjetas creadas': 'Created cards',
  'Repasarlas ahora': 'Review them now',
  'Crear más': 'Create more',
  'La IA necesita internet': 'AI needs an internet connection',
  'Palabras en espera': 'Queued words',
  'Tomar otra foto': 'Take another photo',
  'Continuar solo con las palabras escritas': 'Continue with typed words only',
  'No pudimos generar las propuestas': 'We could not generate suggestions',
  'Detalles del error': 'Error details',
  Código: 'Code',
  Intentos: 'Attempts',
  'ID para soporte': 'Support ID',
  copiar: 'copy',
  copiado: 'copied',
  'Reintentando…': 'Retrying…',
  Ajustes: 'Settings',
  'Secciones de ajustes': 'Settings sections',
  Perfil: 'Profile',
  'Proveedor IA': 'AI provider',
  'Sin cuenta · tus datos viven solo en este dispositivo':
    'No account · your data lives only on this device',
  'Iniciar sesión para sincronizar': 'Sign in to sync',
  Nombre: 'Name',
  'Idioma de la app': 'App language',
  'Nivel de inglés': 'English level',
  'Meta diaria': 'Daily goal',
  'Tarjetas por día': 'Cards per day',
  'Reducir meta': 'Decrease goal',
  'Aumentar meta': 'Increase goal',
  'Recordatorio diario': 'Daily reminder',
  Desactivado: 'Off',
  Tema: 'Theme',
  'Tus datos': 'Your data',
  'Exportar tarjetas y notas': 'Export cards and notes',
  'Exportar mis datos': 'Export my data',
  'Guardar cambios': 'Save changes',
  Claro: 'Light',
  Oscuro: 'Dark',
  Automático: 'System',
  'API key': 'API key',
  '¿Dónde la consigo?': 'Where do I get it?',
  'Mostrar API key': 'Show API key',
  'Ocultar API key': 'Hide API key',
  'Usar IA para': 'Use AI for',
  'Crear tarjetas': 'Create cards',
  'Feedback de escritura': 'Writing feedback',
  'Eliminar API key': 'Remove API key',
  'API key guardada': 'Saved API key',
  'No hay una API key guardada.': 'No API key saved.',
  'Probar conexión': 'Test connection',
  'Probando…': 'Testing…',
  'Cómo funciona': 'How it works',
  Conectado: 'Connected',
  'Sin configurar': 'Not configured',
  'Configurado, sin probar': 'Configured, not tested',
  'Conexión correcta.': 'Connection successful.',
  'Probando conexión…': 'Testing connection…',
  'Navegación principal': 'Main navigation',
  Principal: 'Main',
  'Ajustes y perfil': 'Settings and profile',
  'Contraer menú': 'Collapse menu',
  'Expandir menú': 'Expand menu',
  'Vokki Up, inicio': 'Vokki Up, home',
  Inicio: 'Home',
  'Vokki Up — Aprende a tu ritmo': 'Vokki Up — Learn at your pace',
  'Aprende vocabulario en contexto, cinco minutos a la vez.':
    'Learn vocabulary in context, five minutes at a time.',
  '¡Hola de nuevo!': 'Welcome back!',
  'Cinco minutos hoy mantienen tu racha.':
    'Five minutes today keep your streak going.',
  'Tu próxima sesión': 'Your next session',
  'Meta de hoy': 'Today’s goal',
  'Tu semana': 'Your week',
  'Ver estadísticas': 'View statistics',
  'Actividad de hoy': 'Today’s activity',
  'Repasar tarjetas': 'Review cards',
  'Practicar escritura': 'Practice writing',
  'Revisar notas': 'Review notes',
  'disponible offline': 'available offline',
  'reto de conversación': 'conversation challenge',
  'favoritas sin leer': 'unread favorites',
  '1 · Tu entrada': '1 · Your input',
  '2 · Revisa las propuestas': '2 · Review suggestions',
  '3 · Guardar': '3 · Save',
  '1 día': '1 day',
  '1 imagen': '1 image',
  '1 reto de conversación': '1 conversation challenge',
  '2 favoritas sin leer': '2 unread favorites',
  '¿Descartar todas las propuestas?': 'Discard all suggestions?',
  'Acepta al menos una': 'Accept at least one',
  'Acerca la cámara hasta que el texto ocupe la pantalla.':
    'Move the camera closer until the text fills the screen.',
  'Sin API key solo puedes usar la IA gratis de cada día, si está disponible. Agrega una para usarla sin ese límite.':
    'Without an API key you can only use the daily free AI, when it is available. Add a key to use it without that limit.',
  'Se acabó la IA gratis por hoy. Agrega tu propia API key para seguir o vuelve mañana.':
    'The free AI is used up for today. Add your own API key to keep going or come back tomorrow.',
  'Agregar mi API key': 'Add my API key',
  'No pudimos procesar la imagen. Conservamos las palabras que escribiste para que las revises.':
    'We could not process the image. We kept the words you typed so you can review them.',
  'La IA gratis no está disponible ahora. Inténtalo más tarde o agrega tu propia API key en Ajustes.':
    'The free AI is not available right now. Try again later or add your own API key in Settings.',
  'La IA gratis acepta hasta 1000 caracteres. Acorta el texto o agrega tu propia API key en Ajustes.':
    'The free AI accepts up to 1000 characters. Shorten the text or add your own API key in Settings.',
  'Ya usaste las imágenes gratis de hoy. Puedes seguir escribiendo las palabras o agregar tu propia API key en Ajustes.':
    'You have used the free image captures for today. You can still type your words or add your own API key in Settings.',
  'La IA gratis encontró más palabras de las que podía incluir en esta solicitud, así que te mostramos solo una parte.':
    'The free AI found more words than it could include in this request, so we are only showing some of them.',
  Ámbar: 'Amber',
  'Análisis de claridad, vocabulario y gramática':
    'Clarity, vocabulary, and grammar analysis',
  'Borrar todos mis datos': 'Delete all my data',
  'Cancelar generación automática': 'Cancel automatic generation',
  'Cerrar sesión de repaso': 'Close review session',
  'Claridad, vocabulario y gramática': 'Clarity, vocabulary, and grammar',
  'Corrección, significados y ejemplos': 'Corrections, meanings, and examples',
  'Corrige los campos marcados en rojo para guardar la tarjeta.':
    'Fix the fields marked in red to save the card.',
  'Crear grupo': 'Create group',
  'Crear manualmente': 'Create manually',
  Descripción: 'Description',
  'Ej. Laboral, Tecnología…': 'E.g. Work, Technology…',
  'El ejemplo supera los 160 caracteres.':
    'The example exceeds 160 characters.',
  'El servicio de IA tardó demasiado en responder. No es un problema de tu conexión y tus palabras siguen guardadas.':
    'The AI service took too long to respond. It is not a connection problem, and your words are still saved.',
  'Elige un color válido.': 'Choose a valid color.',
  'Elige una categoría válida.': 'Choose a valid category.',
  'Email todavía no está configurado para enviar recordatorios.':
    'Email is not configured to send reminders yet.',
  'En espera · 3 palabras y 1 imagen': 'Queued · 3 words and 1 image',
  'Escribe palabras, sube una imagen o ambas.':
    'Write words, upload an image, or both.',
  'Escribe tu contraseña.': 'Enter your password.',
  'Escribe tu correo electrónico.': 'Enter your email.',
  'Escribe un nombre para el grupo.': 'Enter a name for the group.',
  'Escribe el significado en español.': 'Enter the meaning in Spanish.',
  'Escribe la palabra o frase en inglés.': 'Enter the English word or phrase.',
  'JPG o PNG · máximo 10 MB': 'JPG or PNG · maximum 10 MB',
  'La API key no es válida (401).': 'The API key is invalid (401).',
  'La foto está borrosa o el texto es muy pequeño. Tus 3 palabras escritas siguen intactas.':
    'The photo is blurry or the text is too small. Your 3 typed words are still intact.',
  'La IA corrige la ortografía y prepara significado, pronunciación, categoría, un ejemplo y 2 palabras relacionadas. ':
    'AI corrects spelling and prepares meaning, pronunciation, category, an example, and 2 related words. ',
  'La última prueba falló. Las funciones con IA están en pausa.':
    'The last test failed. AI features are paused.',
  'Listo. Generaremos las propuestas al reconectar y te avisaremos para que las revises.':
    'Ready. We will generate suggestions when you reconnect and let you know when they are ready to review.',
  'Mantén el teléfono quieto y paralelo a la hoja.':
    'Keep the phone still and parallel to the page.',
  'No encontramos palabras en esta imagen':
    'We did not find words in this image',
  'No pudimos generar el ejemplo ni las palabras relacionadas.':
    'We could not generate the example or related words.',
  'No pudimos generar el ejemplo ni las relacionadas.':
    'We could not generate the example or related words.',
  'No se creará ninguna tarjeta.': 'No card will be created.',
  'No se creará ninguna tarjeta. Tus palabras originales siguen en el paso 1.':
    'No card will be created. Your original words remain in step 1.',
  'No se creó ninguna tarjeta.': 'No card was created.',
  'No se pudieron guardar los ajustes del recordatorio. Inténtalo de nuevo.':
    'Reminder settings could not be saved. Try again.',
  'No se pudo completar la prueba. Inténtalo de nuevo.':
    'The test could not be completed. Try again.',
  'No se pudo probar la conexión.': 'The connection could not be tested.',
  'Otros avisos al subir una imagen': 'Other notices when uploading an image',
  'Para qué usarás este grupo': 'What you will use this group for',
  'Para una mejor lectura': 'For better reading',
  'pendiente no se guardará': 'pending will not be saved',
  'pendientes no se guardarán': 'pending will not be saved',
  Palabras: 'Words',
  'Palabras dominadas': 'Mastered words',
  'palabras vistas': 'words seen',
  'Prueba la conexión antes de guardar.': 'Test the connection before saving.',
  'Pronunciación escrita; audio no disponible en esta versión':
    'Written pronunciation; audio is not available in this version',
  'Puedes cambiar de proveedor cuando quieras.':
    'You can change providers whenever you want.',
  'Recomendado para empezar': 'Recommended to start',
  'Revisa 2 detalles de gramática.': 'Review 2 grammar details.',
  'Revisa 3 detalles de gramática.': 'Review 3 grammar details.',
  'Revísalas antes de guardar. Nada se ha creado todavía.':
    'Review them before saving. Nothing has been created yet.',
  'Separa con comas · máximo 20': 'Separate with commas · maximum 20',
  'Series y películas': 'Movies and series',
  'Sin conexión con la IA': 'AI disconnected',
  'Sin conexión, el repaso y las notas siguen funcionando.':
    'Without a connection, reviews and notes still work.',
  'Sin iniciar sesión, la API key solo se conserva temporalmente en esta pestaña y no se guarda.':
    'When signed out, the API key is kept temporarily in this tab and is not saved.',
  'Solo para este dispositivo; inicia sesión para recibir emails.':
    'Only for this device; sign in to receive emails.',
  'Solo se guarda en este dispositivo; no se envían emails.':
    'Saved only on this device; no emails are sent.',
  Sáb: 'Sat',
  Mié: 'Wed',
  'Toma la foto con buena luz y sin sombras.':
    'Take the photo in good light without shadows.',
  'Tu contraseña': 'Your password',
  'Tu contraseña debe tener al menos 8 caracteres.':
    'Your password must be at least 8 characters.',
  'Tu progreso': 'Your progress',
  'Usa como máximo 30 caracteres.': 'Use at most 30 characters.',
  'Usas tu propia API key: el costo lo cobra tu proveedor.':
    'You use your own API key: your provider charges the cost.',
  'Ver la tarjeta existente': 'View existing card',
  Volver: 'Back',
  'Volver a agregar palabras': 'Back to add words',
  'Volver a generar': 'Generate again',
  'Todos los días cerca de las 20:00 UTC.': 'Every day around 20:00 UTC.',
  'Tarjetas repasadas por día': 'Cards reviewed per day',
  'días seguidos': 'consecutive days',
  'Nombre del grupo': 'Group name',
  'Ideas:': 'Ideas:',
  Índigo: 'Indigo',
  Verde: 'Green',
  Turquesa: 'Teal',
  Gris: 'Gray'
};

export function getAppLanguage(): AppLanguage {
  return activeLanguage;
}
export function setAppLanguage(language: AppLanguage): void {
  if (activeLanguage === language) return;
  activeLanguage = language;
  listeners.forEach(listener => listener());
}
export function subscribeAppLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const translations: Record<string, string> = {
  ...baseTranslations,
  ...extraTranslations
};

// Translates one Spanish source string with the active language. Use it for
// text assembled outside a localized messages object.
export function translateText(value: string): string {
  return translateString(value);
}

export function isPronunciationLocale(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 35) return false;
  try {
    const canonicalLocales = Intl.getCanonicalLocales(value);
    return canonicalLocales.length === 1 && canonicalLocales[0].length <= 35;
  } catch {
    return false;
  }
}

export function normalizePronunciationLocale(value: unknown): string {
  if (!isPronunciationLocale(value)) return 'en-US';
  try {
    return Intl.getCanonicalLocales(value)[0] ?? 'en-US';
  } catch {
    return 'en-US';
  }
}

function translateString(value: string): string {
  if (activeLanguage !== 'English') return value;
  const exact = translations[value];
  if (exact !== undefined) return translateDynamic(exact);
  const interpolated = translateDynamic(value);
  if (interpolated !== value) return interpolated;
  let result = value;
  if (result === value) {
    for (const [spanish, english] of Object.entries(translations).sort(
      ([a], [b]) => b.length - a.length
    )) {
      if (spanish.length >= 4 && result.includes(spanish))
        result = result.split(spanish).join(english);
    }
  }
  return translateDynamic(result);
}

function translateDynamic(value: string): string {
  for (const [pattern, replacement] of extraDynamicTranslations) {
    if (pattern.test(value)) return value.replace(pattern, replacement);
  }
  return value
    .replace(
      /^Te quedan? (\d+) de (\d+) palabras gratis hoy\.$/,
      '$1 of $2 free words left today.'
    )
    .replace(/^(\d+) por repasar$/, '$1 to review')
    .replace(/^(\d+) nuevas$/, '$1 new')
    .replace(
      /^Cinco minutos hoy mantienen tu racha de (\d+) días\.$/,
      'Five minutes today keep your $1-day streak.'
    )
    .replace(
      /^(\d+) por repasar · (\d+) nuevas · ~(\d+) min$/,
      '$1 to review · $2 new · ~$3 min'
    )
    .replace(/^(\d+) más y cumples la meta$/, '$1 more to reach your goal')
    .replace(/^de (\d+) tarjetas$/, 'of $1 cards')
    .replace(/^Repasar (\d+) tarjetas?$/, 'Review $1 cards')
    .replace(/^(\d+) pendientes hoy$/, '$1 pending today')
    .replace(
      /^(\d+) tarjetas? en (\d+) grupos? · (\d+) para hoy$/,
      '$1 cards in $2 groups · $3 due today'
    )
    .replace(
      /^(\d+) tarjetas? en tu mazo · (\d+) para repasar hoy$/,
      '$1 cards in your deck · $2 to review today'
    )
    .replace(/^(\d+) tarjetas? · (\d+) hoy$/, '$1 cards · $2 today')
    .replace(/^(\d+) tarjetas?$/, '$1 cards')
    .replace(/^en (\d+) días$/, 'in $1 days')
    .replace(
      /^Revisa (\d+) campos? antes de guardar$/,
      'Review $1 fields before saving'
    )
    .replace(/^(\d+) tarjetas repasadas\.$/, '$1 cards reviewed.')
    .replace(/^(\d+) días$/, '$1 days')
    .replace(/^(\d+) difíciles$/, '$1 hard')
    .replace(/^(\d+) fáciles$/, '$1 easy')
    .replace(/^(\d+) bien$/, '$1 good')
    .replace(/^(\d+) palabras$/, '$1 words')
    .replace(/^Vas a enviar (.+)$/, 'You are about to send $1')
    .replace(/^(\d+) propuestas listas$/, '$1 suggestions ready')
    .replace(
      /^(\d+) propuestas · (\d+) aceptadas · (\d+) rechazadas$/,
      '$1 suggestions · $2 accepted · $3 rejected'
    )
    .replace(/^Crear (\d+) tarjetas?$/, 'Create $1 cards')
    .replace(/^(\d+) tarjetas creadas$/, '$1 cards created')
    .replace(/^(.+) · editada el (.+)$/, '$1 · edited on $2')
    .replace(/^(.+) respondió en (\d+) ms\.$/, '$1 responded in $2 ms.')
    .replace(
      /^Se guarda cifrada en el servidor y solo se envía a (.+)\.$/,
      'Stored encrypted on the server and only sent to $1.'
    )
    .replace(/^(.+) de (\d+)$/, '$1 of $2');
}

function wrapValue(value: unknown): unknown {
  if (typeof value === 'string') return translateString(value);
  if (typeof value === 'function')
    return (...args: unknown[]) => {
      const result = value(...args);
      return typeof result === 'string' ? translateString(result) : result;
    };
  if (Array.isArray(value))
    return new Proxy(
      value.map(item => wrapValue(item)),
      {
        get(target, property, receiver) {
          if (property === Symbol.iterator)
            return target[Symbol.iterator].bind(target);
          return Reflect.get(target, property, receiver);
        }
      }
    );
  if (value && typeof value === 'object')
    return new Proxy(value as object, {
      get(target, property, receiver) {
        return wrapValue(Reflect.get(target, property, receiver));
      }
    });
  return value;
}

export function createLocalizedMessages<T>(messages: T): T {
  return new Proxy(messages as object, {
    get(target, property, receiver) {
      return wrapValue(Reflect.get(target, property, receiver));
    }
  }) as T;
}
