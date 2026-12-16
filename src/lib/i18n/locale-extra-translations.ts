// Spanish -> English entries for screens closed in the language audit.
// Merged over the base map in `locale.ts`; keep each key identical to the
// Spanish source string used in the domain messages.
export const extraTranslations: Record<string, string> = {
  // Auth screens
  '¡Tus palabras te esperan!': 'Your words are waiting for you!',
  'VOCABULARIO · A TU RITMO': 'VOCABULARY · AT YOUR PACE',
  'Explora, colecciona y': 'Explore, collect and',
  defiende: 'defend',
  'cada palabra.': 'every word.',
  'Cinco minutos al día mantienen tu racha.':
    'Five minutes a day keep your streak going.',
  'Funciona sin conexión, con o sin cuenta.':
    'Works offline, with or without an account.',
  '¿No tienes cuenta?': 'No account yet?',
  'Crear cuenta': 'Create account',
  'Crea tu cuenta': 'Create your account',
  'Confirmar contraseña': 'Confirm password',
  'Repite tu contraseña': 'Repeat your password',
  'Mínimo 8 caracteres.': 'At least 8 characters.',
  'Creando tu cuenta…': 'Creating your account…',
  '¿Ya tienes cuenta?': 'Already have an account?',
  'Revisa tu correo': 'Check your email',
  'Falta un paso para activar tu cuenta.':
    'One step left to activate your account.',
  'Si este correo puede registrarse, le enviamos un enlace de confirmación:':
    'If this email can be registered, we sent a confirmation link to:',
  'Volver a iniciar sesión': 'Back to sign in',
  'El correo o la contraseña no son correctos.':
    'The email or password is incorrect.',
  'Confirma tu correo antes de iniciar sesión. Revisa tu bandeja de entrada.':
    'Confirm your email before signing in. Check your inbox.',
  'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.':
    'Too many attempts. Wait a few minutes and try again.',
  'Esa contraseña es muy débil. Usa una más larga y difícil de adivinar.':
    'That password is too weak. Use a longer one that is harder to guess.',
  'Las cuentas no están disponibles aquí. Puedes continuar sin cuenta.':
    'Accounts are not available here. You can continue without an account.',
  'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.':
    'We could not connect. Check your connection and try again.',
  'No pudimos crear tu cuenta. Si ya te registraste con este correo, inicia sesión.':
    'We could not create your account. If you already signed up with this email, log in.',
  'Confirma tu contraseña.': 'Confirm your password.',
  'Las contraseñas no coinciden.': 'The passwords do not match.',

  // Card editor tag placeholder
  'trabajo, viajes, entrevistas': 'work, travel, interviews',

  // Settings provider panel
  Proveedor: 'Provider',
  Modelo: 'Model',
  'Modelos GPT': 'GPT models',

  // Review round ratings
  'Otra vez': 'Again',
  'otra vez': 'again',
  '¿Qué tan fácil lo recordaste?': 'How easy was it to remember?',

  // Notes: label stored when a note is saved
  Ahora: 'Just now',

  // Group name suggestions
  'Vida diaria': 'Daily life',
  Laboral: 'Work',

  // Parts of speech (stored as Spanish data values, shown translated)
  Sustantivo: 'Noun',
  Verbo: 'Verb',
  Adjetivo: 'Adjective',
  Adverbio: 'Adverb',
  Expresión: 'Expression',
  'Verbo frasal': 'Phrasal verb',

  // Word library levels
  Todos: 'All',
  Básico: 'Basic',
  Intermedio: 'Intermediate',
  Avanzado: 'Advanced',
  'Quitar filtros': 'Clear filters',
  'Elimina sus tarjetas para poder borrar este grupo.':
    'Delete its cards to remove this group.',
  'No encontramos palabras con esos filtros.':
    'We found no words with those filters.',

  // Home statistics: capitalized variants need their own exact entries, the
  // substring fallback would leave "Words vistas" / "Racha actual" half Spanish.
  'Racha actual': 'Current streak',
  'Palabras vistas': 'Words seen',

  '(opcional)': '(optional)',

  // Optional Spanish example (review screen and card editor)
  'Mostrar ejemplo en español': 'Show Spanish example',
  'Ocultar ejemplo en español': 'Hide Spanish example',
  'Ejemplo en español (opcional)': 'Spanish example (optional)',
  'La misma frase, en español': 'The same sentence, in Spanish',
  'El ejemplo en español supera los 160 caracteres.':
    'The Spanish example exceeds 160 characters.',

  // Import / export
  'TUS DATOS, A TU MANERA': 'YOUR DATA, YOUR WAY',
  PORTABILIDAD: 'PORTABILITY',
  'Importar o exportar': 'Import or export',
  'Una vista clara de los datos y de cómo viajan.':
    'A clear view of your data and how it travels.',
  'Ejemplo de muestra': 'Sample example',
  'FORMATO CSV': 'CSV FORMAT',
  'El esquema de tus tarjetas': 'Your cards schema',
  'Las columnas requeridas identifican cada palabra. Las demás completan el contexto.':
    'Required columns identify each word. The rest add context.',
  Columna: 'Column',
  Campo: 'Field',
  'Formato del campo': 'Field format',
  Requisito: 'Requirement',
  Requerida: 'Required',
  Opcional: 'Optional',
  'Palabra o frase': 'Word or phrase',
  Significado: 'Meaning',
  Pronunciación: 'Pronunciation',
  Ejemplo: 'Example',
  'Tipo de palabra': 'Part of speech',
  Grupo: 'Group',
  Etiquetas: 'Tags',
  Texto: 'Text',
  'Texto libre': 'Free text',
  'Texto separado por punto y coma': 'Semicolon-separated text',
  'Los nombres de grupo se conservan exactamente como aparecen en el archivo; no se traducen ni se reemplazan.':
    'Group names are kept exactly as they appear in the file; they are not translated or replaced.',
  ENTRADA: 'INPUT',
  'Importar tarjetas': 'Import cards',
  'Revisa el archivo antes de usar sus filas.':
    'Review the file before using its rows.',
  'Elegir archivo CSV': 'Choose CSV file',
  'Muestra incluida': 'Included sample',
  'Archivo seleccionado': 'Selected file',
  'Resumen de validación': 'Validation summary',
  'Hay algo para corregir': 'Something needs fixing',
  'La muestra tiene todas las columnas requeridas.':
    'The sample has all the required columns.',
  'La estructura y las filas requeridas están listas para revisar.':
    'The structure and required rows are ready for review.',
  'Vista previa': 'Preview',
  'Sin grupo': 'No group',
  'Revisar muestra': 'Review sample',
  SALIDA: 'OUTPUT',
  'Exportar una muestra': 'Export a sample',
  'Descarga un CSV de ejemplo para revisar el formato.':
    'Download a sample CSV to review the format.',
  'ARCHIVO DE EJEMPLO': 'SAMPLE FILE',
  'Exportar CSV de muestra': 'Export sample CSV',
  'El CSV de muestra está listo en tus descargas.':
    'The sample CSV is ready in your downloads.',
  'Esta maqueta solo usa las filas visibles de ejemplo. No accede a tus datos reales ni los guarda.':
    'This mockup only uses the visible sample rows. It does not access or save your real data.',
  'El archivo no contiene filas para revisar.':
    'The file has no rows to review.',
  'Elige un archivo con extensión .csv.':
    'Choose a file with a .csv extension.',
  'El archivo supera el límite de 2 MB para esta vista previa.':
    'The file exceeds the 2 MB limit for this preview.',

  // Notes validation
  'Escribe un nombre para la categoría.': 'Enter a name for the category.',
  'Usa 40 caracteres o menos.': 'Use 40 characters or fewer.',
  'Ya existe una categoría con ese nombre.':
    'A category with that name already exists.',

  // Cards pagination
  'Paginación de tarjetas': 'Cards pagination',
  'Página anterior': 'Previous page',
  'Página siguiente': 'Next page',
  Anterior: 'Previous',
  Siguiente: 'Next',

  // AI capture workflow
  'Procesando…': 'Processing…',
  'La IA solo se usa cuando estás conectado.':
    'AI is only used when you are online.',
  'Palabras o frases': 'Words or phrases',
  'Escribe varias palabras separadas por comas o líneas nuevas':
    'Write several words separated by commas or new lines',
  'La IA corregirá la ortografía y agregará significado, fonética, ejemplo y dos palabras relacionadas.':
    'AI will fix spelling and add meaning, phonetics, an example, and two related words.',
  o: 'or',
  'Captura vocabulario desde una imagen': 'Capture vocabulary from an image',
  'Elige una foto o toma una captura con tu teléfono.':
    'Choose a photo or take a picture with your phone.',
  'Elegir imagen': 'Choose image',
  'JPG o PNG, máximo 10 MB': 'JPG or PNG, up to 10 MB',
  'Descartar imagen': 'Discard image',
  'Las tarjetas aceptadas se guardarán en este grupo.':
    'Accepted cards will be saved to this group.',
  'Revisar propuestas': 'Review suggestions',
  'La IA para tarjetas está desactivada': 'AI for cards is turned off',
  'Actívala en Ajustes para agregar vocabulario desde una imagen o una lista de palabras. Agregar a mano sigue disponible.':
    'Turn it on in Settings to add vocabulary from an image or a word list. Adding by hand is still available.',
  'Actívala en Ajustes': 'Turn it on in Settings',
  'La IA para tarjetas está desactivada en Ajustes.':
    'AI for cards is turned off in Settings.',
  'Abrir Ajustes': 'Open Settings',
  'Volver a capturar': 'Back to capture',
  'Tarjetas creadas': 'Cards created',
  'Volver a tarjetas': 'Back to cards',
  'Crear más': 'Create more',
  'Se guardaron localmente en tu grupo y están listas para repasar.':
    'They were saved locally in your group and are ready to review.',
  'Guardadas en este dispositivo': 'Saved on this device',

  // Language audit round 2
  'Puede que el enlace esté mal escrito o que la tarjeta o nota se haya eliminado.':
    'The link may be misspelled, or the card or note may have been deleted.',
  'No pudimos mostrar esta pantalla. Tus tarjetas y notas siguen guardadas en tu dispositivo. Inténtalo de nuevo.':
    'We could not show this screen. Your cards and notes are still saved on your device. Try again.',
  'La aplicación tuvo un problema inesperado. Tus tarjetas y notas siguen guardadas en tu dispositivo.':
    'The app ran into an unexpected problem. Your cards and notes are still saved on your device.',
  'Separa con comas o una por línea · máximo 20. No te preocupes por la ortografía.':
    'Separate with commas or one per line · up to 20. Do not worry about spelling.',
  'Nada se guarda hasta que pulses ': 'Nothing is saved until you press ',
  'Descartaste todas las propuestas': 'You discarded all the suggestions',
  'Guardadas en el dispositivo · se sincronizan solas':
    'Saved on the device · they sync on their own',
  'Tus palabras quedaron guardadas en el dispositivo. Puedes crearlas a mano ahora o generarlas cuando vuelvas a estar en línea.':
    'Your words are saved on the device. You can create the cards by hand now or generate them when you are back online.',
  'Conéctate a internet para generar propuestas. Crear tarjetas a mano sigue disponible.':
    'Connect to the internet to generate suggestions. Creating cards by hand is still available.',
  'Agrega vocabulario o elige una imagen para continuar.':
    'Add vocabulary or choose an image to continue.',
  'La imagen supera los 10 MB. Elige un JPG o PNG más ligero.':
    'The image is over 10 MB. Choose a lighter JPG or PNG.',
  'Ese formato de imagen no es compatible. Elige un JPG o PNG.':
    'That image format is not supported. Choose a JPG or PNG.',
  'No encontramos vocabulario claro. Prueba con un texto más claro, una imagen más nítida o crea la tarjeta a mano.':
    'We did not find clear vocabulary. Try a clearer text, a sharper image, or create the card by hand.',
  'El servicio de IA no pudo generar propuestas. Inténtalo de nuevo o crea las tarjetas a mano.':
    'The AI service could not generate suggestions. Try again or create the cards by hand.',
  'Tu biblioteca local todavía se está cargando. Inténtalo en un momento.':
    'Your local library is still loading. Try again in a moment.',
  'Elige un grupo existente antes de crear estas tarjetas.':
    'Choose an existing group before creating these cards.',
  'Acepta al menos una propuesta antes de crear las tarjetas.':
    'Accept at least one suggestion before creating the cards.',
  'Alguna propuesta aceptada está incompleta. Edítala antes de guardar.':
    'An accepted suggestion is incomplete. Edit it before saving.',
  'No pudimos leer la imagen. Elígela de nuevo.':
    'We could not read the image. Choose it again.',
  'Desde una imagen': 'From an image',
  'Sube tus apuntes, una página del libro o la pizarra y la IA extrae el vocabulario.':
    'Upload your notes, a book page, or the whiteboard and AI extracts the vocabulary.',
  'Arrastra una imagen aquí o elígela desde tu equipo.':
    'Drag an image here or pick it from your device.',
  'Suelta la imagen para cargarla': 'Drop the image to upload it',
  'Lista de palabras': 'Word list',
  'Escríbelas en cualquier orden y con cualquier separador. La IA las organiza y prepara las tarjetas.':
    'Write them in any order with any separator. AI organizes them and prepares the cards.',
  'La IA corrige la ortografía y agrega significado, fonética, ejemplo y dos palabras relacionadas.':
    'AI fixes spelling and adds meaning, phonetics, an example, and two related words.',
  'Revisa tus tarjetas': 'Review your cards',
  'Corrección:': 'Correction:',
  'Sin fonética': 'No phonetics',
  'Edita cualquier campo antes de guardarla.':
    'Edit any field before saving it.',
  'Ejemplo en inglés': 'Example in English',
  'Se guardaron en tu mazo y ya están listas para repasar.':
    'They were saved to your deck and are ready to review.',
  'Para usar la IA primero configura un proveedor en Ajustes > Proveedor IA.':
    'To use AI, first set up a provider in Settings > AI provider.',
  'La IA no pudo sugerir los campos. Inténtalo de nuevo o complétalos a mano.':
    'AI could not suggest the fields. Try again or fill them in by hand.',
  'Conéctate a internet para usar la sugerencia por IA.':
    'Connect to the internet to use the AI suggestion.',
  'La IA no encontró sugerencias para esta palabra.':
    'AI found no suggestions for this word.',
  'tu@correo.com': 'you@email.com',
  'Revisa tu correo: parece que no es válido.':
    'Check your email: it does not look valid.',
  Exámenes: 'Exams',
  tarjeta: 'card',
  tarjetas: 'cards',
  'para hoy': 'due today',
  'La sugerencia por IA requiere una conexión disponible':
    'The AI suggestion needs an available connection',
  ' · requiere conexión': ' · needs a connection',
  'Escribe primero la palabra o frase en inglés':
    'First write the word or phrase in English',
  'Pidiendo sugerencias a la IA…': 'Asking AI for suggestions…',
  'Con solo la palabra, la IA completa lo que falte. Podrás editarlo antes de guardar.':
    'With just the word, AI fills in what is missing. You can edit it before saving.',
  'Reemplazar con la IA': 'Replace with AI',
  'Conservar lo mío': 'Keep mine',
  'Una frase real donde la usarías': 'A real sentence where you would use it',
  'Las tarjetas volverán cuando llegue su próximo momento de repaso.':
    'Cards will come back when their next review time arrives.',
  'Editar nota': 'Edit note',
  '126 tarjetas, 14 notas y 9 textos guardados en este dispositivo.':
    '126 cards, 14 notes, and 9 texts saved on this device.',
  'Estado de la conexión con la IA': 'AI connection status',
  'URL base del servicio': 'Service base URL',
  'Un modelo rápido es suficiente para tarjetas y correcciones.':
    'A fast model is enough for cards and corrections.',
  'Funciona sin conexión. Tu progreso se sincroniza después.':
    'Works offline. Your progress syncs later.',
  'Elige cómo quieres cargar tus palabras.':
    'Choose how you want to load your words.',

  // Settings: credential errors
  'Este proveedor necesita su propia API key.':
    'This provider needs its own API key.',
  'La API key no tiene un formato válido. Revísala e inténtalo de nuevo.':
    'The API key does not have a valid format. Check it and try again.',
  'El proveedor o el modelo elegido no es válido. Elige otro e inténtalo de nuevo.':
    'The selected provider or model is not valid. Choose another and try again.',
  'Inicia sesión para guardar la API key en tu cuenta.':
    'Sign in to save the API key to your account.',
  'Escribe o guarda una API key de este proveedor antes de probar la conexión.':
    'Enter or save an API key for this provider before testing the connection.',
  'La API key guardada es de otro proveedor. Escribe una API key para este proveedor.':
    'The saved API key belongs to another provider. Enter an API key for this provider.',
  'Todavía no hay una API key guardada. Escribe una para continuar.':
    'There is no saved API key yet. Enter one to continue.',
  'El servicio no está disponible ahora mismo. Inténtalo de nuevo en unos minutos.':
    'The service is not available right now. Try again in a few minutes.',
  'No se pudo guardar la configuración. Inténtalo de nuevo.':
    'The settings could not be saved. Try again.',
  'No se pudo eliminar la API key guardada. Inténtalo de nuevo.':
    'The saved API key could not be deleted. Try again.',
  'No se pudo cargar el estado de la API key.':
    'The API key status could not be loaded.',
  'Escribe una API key para el proveedor elegido antes de guardar.':
    'Enter an API key for the selected provider before saving.',
  'Algo salió mal. Inténtalo de nuevo.': 'Something went wrong. Try again.',

  // Add hub
  'Forma de agregar vocabulario': 'Way to add vocabulary',
  'La IA lee tu foto': 'AI reads your photo',
  'La IA las organiza': 'AI organizes them',
  'Escribe y completa con IA': 'Write and complete with AI',

  'Acepta, edita o descarta antes de crear las tarjetas.':
    'Accept, edit, or discard before creating the cards.',
  'Continuar revisión': 'Continue review',

  // Delete confirmations
  '¿Eliminar esta tarjeta?': 'Delete this card?',
  'Quitar selección': 'Clear selection',
  'Seleccionar todas': 'Select all',
  Gestionar: 'Manage',
  'Ver menos': 'Show less',
  'Agregar palabras': 'Add words',
  'Toca las palabras que quieras agregar': 'Tap the words you want to add',
  'Se eliminarán las tarjetas seleccionadas y se borrará su progreso de repaso.':
    'The selected cards will be deleted along with their review progress.',
  'Más opciones de la nota': 'More note options',
  'Eliminar nota': 'Delete note',
  'Esta nota se eliminará de tu biblioteca y no se puede recuperar.':
    'This note will be removed from your library and cannot be recovered.',

  // Word library and navigation
  Biblioteca: 'Library',
  'Biblioteca de palabras': 'Word library',
  'Explora vocabulario y guárdalo en tus grupos':
    'Explore vocabulary and save it to your groups',
  'Explora vocabulario en inglés y guarda cada palabra en su colección.':
    'Explore English vocabulary and save each word to its collection.',
  'Buscar en la biblioteca': 'Search the library',
  'Buscar palabra, significado o ejemplo…': 'Search word, meaning, or example…',
  'Categorías de vocabulario': 'Vocabulary categories',
  'No encontramos palabras con esa búsqueda.':
    'We found no words for that search.',
  'Cargando tus grupos…': 'Loading your groups…',
  'Ya está en tus tarjetas': 'Already in your cards',
  'Paginación de palabras': 'Word pagination',
  '1 palabra ya existe en tus tarjetas y no se añadió de nuevo':
    '1 word already exists in your cards and was not added again',

  'Guardado en este dispositivo': 'Saved on this device',
  'Agregar vocabulario': 'Add vocabulary',
  'Tarjetas repasadas esta semana': 'Cards reviewed this week',
  'Estudiados esta semana': 'Studied this week',
  Favoritas: 'Favorites',
  Expresiones: 'Expressions',
  Gramática: 'Grammar',
  Cultura: 'Culture',
  'Ej. take for granted': 'e.g. take for granted',
  'Ej. oportunity, take for granted, reliable':
    'e.g. opportunity, take for granted, reliable',
  dominadas: 'mastered',

  // Add flows
  'Agregar desde la biblioteca': 'Add from the library',
  'Ir a la biblioteca': 'Go to the library',
  'Imagen y Palabras están bloqueadas': 'Image and Words are locked',
  'Estos modos usan la IA. Actívala y configura tu API key en Ajustes. Mientras tanto puedes agregar a mano o desde la biblioteca.':
    'These modes use AI. Turn it on and set your API key in Settings. Meanwhile you can add by hand or from the library.',
  'Solo se crean las propuestas aceptadas':
    'Only accepted suggestions are created',
  Palabra: 'Word',

  // Home
  días: 'days',
  'Todo al día': 'All caught up',
  'Empezar ahora': 'Start now',
  'palabras por': 'words to',
  'palabra por': 'word to',
  rescatar: 'rescue',
  'Tu mano de hoy ya está lista.': 'Your hand for today is ready.',
  'Noma, tu compañera de repaso': 'Noma, your review companion',
  'Por repasar · tu mano de hoy': 'To review · your hand for today',
  'Mientras más baja la barra de memoria, más urgente.':
    'The lower the memory bar, the more urgent.',
  'Tu mano de hoy está vacía.': 'Your hand for today is empty.',
  'Responde tus cartas antes de que se olviden y abre el cofre de la meta.':
    'Answer your cards before they fade and open the goal chest.',
  Dominio: 'Mastery',
  Frágil: 'Fragile',
  Firme: 'Firm',
  'Misión de hoy': 'Today’s mission',
  'Tu recorrido de palabras': 'Your word journey',
  'Tu progreso de vocabulario': 'Your vocabulary progress',
  'palabras dominadas': 'mastered words',
  'de aciertos': 'correct',
  'esta semana': 'this week',
  'Cada palabra dominada hace crecer a Noma y el mundo se ve más nítido.':
    'Every mastered word makes Noma grow and the world look sharper.',
  'Noma detectó 1 palabra clave de este mundo. Recuérdala para que este lugar se vea más nítido.':
    'Noma spotted 1 key word in this world. Remember it to make this place look sharper.',
  'Seguir repasando': 'Keep reviewing',
  'Noma celebrando': 'Noma celebrating',
  'Próximos repasos': 'Upcoming reviews',
  'Para repasar ya': 'Due now',
  'De mañana a 7 días': 'From tomorrow to 7 days',
  '8 días o más': '8 days or more',
  'Nuevo mundo': 'New world',
  'Se olvida hoy': 'Fading today',
  'Repasa hoy': 'Review today',
  '¡Meta cumplida! Abriste el cofre.': 'Goal reached! You opened the chest.',
  'Aciertos esta semana': 'Accuracy this week',
  'Empezar ronda': 'Start round',
  Ronda: 'Round',
  Mundos: 'Worlds',
  'En curso': 'In progress',
  'Sin empezar': 'Not started',

  // Worlds (word library catalog by theme, proposal D)
  'Tu biblioteca': 'Your library',
  Niveles: 'Levels',
  'Ver toda la biblioteca': 'View the whole library',
  'Elige un mundo para aprender por tema, o explora todas las palabras.':
    'Pick a world to learn by topic, or explore every word.',
  'Vista de la biblioteca': 'Library view',
  'Por mundos': 'By world',
  'Toda la biblioteca': 'Whole library',
  'Las mismas palabras de los mundos, en una sola lista con búsqueda.':
    'The same words as the worlds, in one searchable list.',
  'en todos los mundos': 'across all worlds',
  'Sin agregar': 'Not added',
  Seleccionada: 'Selected',
  'Rutina, casa, compras y calle': 'Routine, home, shopping and the street',
  'Oficina, reuniones y correos': 'Office, meetings and emails',
  'Aeropuertos, hoteles y restaurantes': 'Airports, hotels and restaurants',
  'Expresiones para cualquier momento': 'Expressions for any moment',

  // Mi mazo (cards overview, proposal D)
  'Mi mazo': 'My deck',
  'Opciones para agregar tarjetas': 'Options to add cards',
  'Crear tarjeta': 'Create card',
  'Filtrar por próximo repaso': 'Filter by next review',
  Hoy: 'Today',
  'Esta semana': 'This week',
  Seguras: 'Safe',
  Tipo: 'Type',
  Carpetas: 'Folders',
  'Carpetas de tarjetas': 'Card folders',
  'Tus grupos para ordenar las tarjetas. Las palabras nuevas salen de los Mundos, por tema.':
    'Your groups to organize cards. New words come from Worlds, by theme.',
  'Explorar Mundos': 'Explore Worlds',
  'Nueva carpeta': 'New folder',
  'Buscar carpeta': 'Search folder',
  'No hay carpetas con ese nombre.': 'No folders with that name.',
  'Opciones de carpeta': 'Folder options',
  'Acciones de la carpeta': 'Folder actions',
  'Eliminar carpeta': 'Delete folder',
  'Elimina sus tarjetas para poder borrar esta carpeta.':
    'Delete its cards to be able to delete this folder.',

  // Review round and results (proposal D)
  'Palabra nueva': 'New word',
  'Memoria baja': 'Low memory',
  'Memoria media': 'Medium memory',
  'Memoria alta': 'High memory',
  'Ronda completada': 'Round complete',
  Aciertos: 'Correct',
  'Mejor combo': 'Best combo',
  Racha: 'Streak',
  'Subieron de memoria': 'Memory went up',
  'Todas las carpetas': 'All folders',
  'Volver a todas las carpetas': 'Back to all folders',
  'Agregar tarjeta a esta carpeta': 'Add a card to this folder',
  'Esta carpeta recibe las tarjetas de las eliminadas: su nombre no cambia.':
    'This folder receives the cards of deleted folders: its name does not change.',
  'Editar carpeta': 'Edit folder',
  'Nombre de la carpeta': 'Folder name',
  'Color de la carpeta': 'Folder color',
  Lavanda: 'Lavender',
  Azul: 'Blue',
  'Ubicación en Mi mazo': 'Location in My deck',
  'Ubicación en Mundos': 'Location in Worlds',
  'Toca una tarjeta para editarla.': 'Tap a card to edit it.',
  'Desde la biblioteca': 'From the library',
  Semana: 'Week',
  'Repaso de hoy': "Today's review",
  'Vuelve mañana o agrega tarjetas': 'Come back tomorrow or add cards',
  '1 tarjeta lista': '1 card ready',
  'Ver más': 'Show more',
  'Importar archivo': 'Import file',
  'Ver Mi mazo': 'View My deck',
  'Ver en Mi mazo': 'View in My deck',
  Carpeta: 'Folder',
  Mundo: 'World',
  'Editar tarjeta': 'Edit card',
  'Ronda de:': 'Round of:',
  'Tamaño de la ronda': 'Round size',
  'Te queda 1 por repasar hoy': 'You have 1 left to review today',
  'Estudiar por adelantado': 'Study ahead',
  'Adelanta las próximas tarjetas. Cuentan para tu calendario.':
    'Get ahead on upcoming cards. They count toward your schedule.',
  'Estás adelantando tarjetas que aún no tocan.':
    'You are studying cards that are not due yet.',
  'Sube un archivo CSV para sumar tarjetas a tu mazo. Al terminar, vuelve a Mi mazo.':
    'Upload a CSV file to add cards to your deck. When you are done, go back to My deck.'
};

// Interpolated messages: [Spanish pattern, English replacement].
export const extraDynamicTranslations: ReadonlyArray<[RegExp, string]> = [
  [/^(\d+) tarjetas? · (\d+) carpetas?$/, '$1 cards · $2 folders'],
  [/^Repasar (\d+)$/, 'Review $1'],
  [/^Repasar 1 tarjeta$/, 'Review 1 card'],
  [/^Repasar 1 tarjeta · (.+)$/, 'Review 1 card · $1'],
  [/^Repasar (\d+) tarjetas · (.+)$/, 'Review $1 cards · $2'],
  [/^Repasar (\d+) más$/, 'Review $1 more'],
  [/^Te quedan (\d+) por repasar hoy$/, 'You have $1 left to review today'],
  [/^Editar (.+)$/, 'Edit $1'],
  [/^Repasar (\d+) para hoy$/, 'Review $1 for today'],
  [/^(\d+) para hoy$/, '$1 for today'],
  [
    /^(\d+) tarjetas? · (\d+) para hoy · (\d+)% dominadas$/,
    '$1 cards · $2 due today · $3% mastered'
  ],
  [/^Ver las (\d+)$/, 'View all $1'],
  [/^Ver (\d+) más$/, 'Show $1 more'],
  [/^(\d+) tarjetas listas$/, '$1 cards ready'],
  [/^~(\d+) min · disponible sin conexión$/, '~$1 min · available offline'],
  [/^(\d+) hoy$/, '$1 today'],
  [/^(\d+) de (\d+) tarjetas?$/, '$1 of $2 cards'],
  [/^Buscar en (.+)$/, 'Search in $1'],
  [/^(\d+) mundos$/, '$1 worlds'],
  [
    /^Continuar (Día a día|Trabajo|Viajes|Frases útiles|Daily life|Work|Travel|Useful phrases)$/,
    'Continue $1'
  ],
  [/^(\d+) de (\d+) en tu mazo$/, '$1 of $2 in your deck'],
  [/^(\d+) en tu mazo$/, '$1 in your deck'],
  [/^Nivel (\d+) de 3$/, 'Level $1 of 3'],
  [/^Etapa (\d+)$/, 'Stage $1'],
  [/^Página (\d+)$/, 'Page $1'],
  [/^Mostrando (\d+)–(\d+) de (\d+) tarjetas?$/, 'Showing $1–$2 of $3 cards'],
  [/^de (\d+) hoy$/, 'of $1 today'],
  [/^(\d+) \/ (\d+) palabras o frases$/, '$1 / $2 words or phrases'],
  [/^Repasar este grupo · (\d+)$/, 'Review this group · $1'],
  [/^1 palabra disponible$/, '1 word available'],
  [/^(\d+) palabras disponibles$/, '$1 words available'],
  [
    /^1 palabra agregada a sus colecciones$/,
    '1 word added to your collections'
  ],
  [
    /^(\d+) palabras agregadas a sus colecciones$/,
    '$1 words added to your collections'
  ],
  [
    /^(\d+) palabras ya existen en tus tarjetas y no se añadieron de nuevo$/,
    '$1 words already exist in your cards and were not added again'
  ],
  [
    /^Tienes (\d+) propuestas por revisar\.$/,
    'You have $1 suggestions to review.'
  ],
  [
    /^(\d+) de (\d+) tarjetas completadas hoy$/,
    '$1 of $2 cards completed today'
  ],
  [
    /^Ya están en tu mazo y aparecerán en tu próximo repaso\. (\d+) propuestas no se guardaron\.$/,
    'They are already in your deck and will appear in your next review. $1 suggestions were not saved.'
  ],
  [
    /^Escribiste demasiadas palabras\. El máximo es (\d+)\.$/,
    'You wrote too many words. The maximum is $1.'
  ],
  [/^Tarjetas de (.+)$/, 'Cards in $1'],
  [/^Agregar (\d+)$/, 'Add $1'],
  [/^1 palabra seleccionada$/, '1 word selected'],
  [/^(\d+) palabras seleccionadas$/, '$1 words selected'],
  [/^1 tarjeta seleccionada$/, '1 card selected'],
  [/^(\d+) tarjetas seleccionadas$/, '$1 cards selected'],
  [/^Seleccionar (.+)$/, 'Select $1'],
  [
    /^Se eliminará “(.+)”\. El grupo no tiene tarjetas\.$/,
    '“$1” will be deleted. The group has no cards.'
  ],
  [
    /^Se eliminará “(.+)”\. Su 1 tarjeta pasará a “Otros” y conserva su progreso\.$/,
    '“$1” will be deleted. Its 1 card will move to “Others” and keeps its progress.'
  ],
  [
    /^Se eliminará “(.+)”\. Sus (\d+) tarjetas pasarán a “Otros” y conservan su progreso\.$/,
    '“$1” will be deleted. Its $2 cards will move to “Others” and keep their progress.'
  ],
  [/^¿Eliminar estas (\d+) tarjetas\?$/, 'Delete these $1 cards?'],
  [/^¿Eliminar “(.+)”\?$/, 'Delete “$1”?'],
  [
    /^Ya escribiste (\d+) campos? que la IA sugiere distinto\. ¿Quieres reemplazarlos\?$/,
    'You already wrote $1 field(s) that AI suggests differently. Do you want to replace them?'
  ],
  [
    /^Ya tienes un grupo llamado “(.+)”\.$/,
    'You already have a group called “$1”.'
  ],
  [/^Ya tienes “(.+)” en tu mazo\.$/, 'You already have “$1” in your deck.'],
  [/^Quitar (.+) de favoritas$/, 'Remove $1 from favorites'],
  [/^Marcar (.+) como favorita$/, 'Mark $1 as favorite'],
  [
    /^Revisa que esté completa y que pertenezca a (.+)\.$/,
    'Check that it is complete and belongs to $1.'
  ],
  [/^Faltan columnas requeridas: (.+)\.$/, 'Missing required columns: $1.'],
  [
    /^Fila (\d+): falta palabra o significado\.$/,
    'Row $1: missing word or meaning.'
  ],
  [/^(\d+) válidas · (\d+) con errores$/, '$1 valid · $2 with errors'],
  [/^(\d+) filas · (\d+) columnas$/, '$1 rows · $2 columns'],
  [/^(\d+) filas$/, '$1 rows'],
  [/^Importar (\d+) filas$/, 'Import $1 rows'],
  [
    /^(\d+) filas válidas revisadas localmente\. No se guardan ni se agregan al mazo global\.$/,
    '$1 valid rows reviewed locally. They are not saved or added to the global deck.'
  ],
  [/^Página (\d+) de (\d+)$/, 'Page $1 of $2'],
  [/^Editada el (.+)$/, 'Edited on $1'],
  [/^(\d+) KB · lista para analizar$/, '$1 KB · ready to analyze'],
  [/^(\d+) seleccionadas · (\d+) encontradas$/, '$1 selected · $2 found'],
  [/^(\d+) pendientes de revisar$/, '$1 left to review'],
  [/^(\d+) pendientes · disponible offline$/, '$1 pending · available offline'],
  [/^Ver todas \((\d+)\)$/, 'See all ($1)'],
  [/^Mundo · (.+)$/, 'World · $1'],
  [/^Mundo (.+)$/, 'World $1'],
  [/^\/ (\d+) tarjetas$/, '/ $1 cards'],
  [
    /^(\d+) tarjetas más y abres el cofre\.$/,
    '$1 more cards and you open the chest.'
  ],
  [/^de (\d+) vistas$/, 'of $1 seen'],
  [
    /^Noma detectó (\d+) palabras clave de este mundo\. Recuérdalas para que este lugar se vea más nítido\.$/,
    'Noma spotted $1 key words in this world. Remember them to make this place look sharper.'
  ],
  [/^Recordar (.+)$/, 'Recall $1'],
  [
    /^¡Misión cumplida! Recordaste las (\d+) palabras\.$/,
    'Mission complete! You recalled all $1 words.'
  ],
  [
    /^Empieza con (.+): cada palabra recordada avanza la misión\.$/,
    'Start with $1: every word you recall moves the mission forward.'
  ],
  [
    /^¡Genial! Ya recordaste (\d+) de (\d+) palabras\. Con (.+) la misión quedará casi completa\.$/,
    'Great! You already recalled $1 of $2 words. With $3 the mission will be almost complete.'
  ],
  [
    /^¡Genial! Ya recordaste (\d+) de (\d+) palabras\. Sigue con (.+)\.$/,
    'Great! You already recalled $1 of $2 words. Keep going with $3.'
  ],
  [/^Memoria (\d+) de 5$/, 'Memory $1 of 5'],
  [/^Racha de (\d+) días$/, '$1-day streak'],
  [/^(\d+) \/ (\d+) tarjetas$/, '$1 / $2 cards'],
  [/^(\d+) de (\d+) aciertos?$/, '$1 of $2 correct'],
  [/^¡Combo x(\d+)! Vas sin fallar\.$/, 'Combo x$1! No misses so far.'],
  [/^¡Rescataste 1 palabra!$/, 'You rescued 1 word!'],
  [/^¡Rescataste (\d+) palabras!$/, 'You rescued $1 words!']
];
