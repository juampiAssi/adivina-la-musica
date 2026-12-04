# Bitácora — Adiviná la música

Registro de la evolución de la app, versión por versión: qué cambió, cómo se verificó, qué dificultades aparecieron y cómo se resolvieron.

- **App:** https://adivina-la-musica.vercel.app
- **Repositorio:** https://github.com/juampiAssi/adivina-la-musica

---

## Idea

Un juego diario estilo Wordle para fanáticos de las bandas sonoras: suena un fragmento de música y hay que adivinar de qué película, serie o videojuego es. Cuanto menos se escucha (3, 6 o 10 segundos), más puntos se ganan. Los aciertos se guardan en un estante personal y suman en un ranking.

**Público:** personas que consumen películas, series y videojuegos y disfrutan de su música; partidas cortas para jugar todos los días.

**Información que se guarda en Firebase:** los títulos de cada día, las jugadas de cada jugador (aciertos y fallos), el ranking (apodo y puntos, sin datos personales) y la fecha de inicio del calendario.

---

## Antes de V1: prototipos

### Prototipo 1 — juego con YouTube (25/10, commit `26df6d6`)

- Proyecto React + Vite, rutas y layout.
- Juego con fragmentos de 3, 6 y 10 s usando el reproductor embebido de YouTube.
- **Problema:** el reproductor muestra el título y la portada del video, y eso revela la respuesta.
- Se probó una capa borrosa encima del reproductor. Funcionaba visualmente, pero **las políticas de YouTube prohíben tapar u ocultar el reproductor**, así que se buscó otra solución.

### Prototipo 2 — audio con Deezer (25/10, commit `9d12ba5`)

- El audio pasó a salir de los **fragmentos de 30 s de la API de Deezer**, reproducidos con un `<audio>` propio: no se ve nada que revele la respuesta.
- YouTube quedó solo para la **revelación** al final, visible y sin tapar.
- Las preguntas salieron de una playlist propia de 300 temas: se buscaron en Deezer y quedaron 222 temas de 138 títulos (se descartaron los que no estaban o no tenían una película/serie/juego claro).
- Se agregaron: instrucciones al inicio, partidas sin repetir, pantalla final, autocompletado de respuestas (porque a veces se sabía la respuesta pero se escribía mal) y botón para saltear.

### Prototipo 3 — diseño "Vice" (26/10, commit `fca23f2`)

- Primera iteración de diseño, inspirada en la estética de atardecer de Miami del sitio de GTA VI (sin usar imágenes, logos ni tipografías de Rockstar).
- Paleta azul noche / violeta / rosa, tipografías Bebas Neue y Montserrat, palmeras propias en SVG, ecualizador animado, entradas "desde la oscuridad" y efectos atados al scroll, todo con CSS.
- **Por qué:** el juego es de música y cine; un clima de "noche de cine/neón" acompaña mejor que la interfaz genérica inicial. El diseño final se va a seguir iterando (V2/V3).

**Capturas** (`docs/capturas/`):

| Prototipo 1 — YouTube | Prototipo 2 — Deezer | Prototipo 3 — Vice |
|---|---|---|
| ![Título visible](docs/capturas/p1-01-youtube-titulo-visible.jpg) | ![Deezer jugando](docs/capturas/p2-01-deezer-jugando.jpg) | ![Inicio Vice](docs/capturas/p3-01-vice-inicio.jpg) |
| El título del video revela la respuesta | Audio de Deezer sin pistas visuales | Primera iteración de diseño |
| ![Capa borrosa](docs/capturas/p1-02-youtube-capa-borrosa.jpg) | ![Autocompletado](docs/capturas/p2-04-autocompletado.jpg) | ![Jugando Vice](docs/capturas/p3-02-vice-jugando.jpg) |
| Capa borrosa (descartada por las políticas de YouTube) | Autocompletado de respuestas | Recuadro de atardecer y ecualizador |

---

## V1 — Primera versión funcional publicada (27/10)

Commits: `277c637` (Firebase) y `80bb9ea` (Vercel).

### Qué se hizo

**Firebase**
- Proyecto `adivina-la-musica`, app web, Firestore Standard en `southamerica-east1` y Authentication (Anónimo + Correo/contraseña).
- `src/services/firebase.js`: único punto de conexión, con las variables `VITE_FIREBASE_*` leídas desde `import.meta.env`.
- **Sesión anónima automática** para jugadores. El administrador entra con **correo y contraseña de una cuenta genérica** (sin email real). Se decidió no usar Google para no guardar datos personales.
- Servicios para `config`, `titles`, `guesses` y `leaderboard`, con mensajes de error reales en la interfaz.

**Juego por día**
- 138 títulos repartidos en 14 días de 10 (el último de 8). Datos de año, dirección, género, sinopsis y póster obtenidos de TMDB con `scripts/build-titles.mjs`; los videojuegos se cargaron a mano.
- Cada día se desbloquea a las 00:00 de Argentina. Los días pasados se pueden jugar con la mitad de puntos ("ponte al día").
- Cada jugada (acierto o fallo) se guarda en `guesses/{uid}_{titleId}`, así no se puede jugar dos veces el mismo título.
- **Perfil:** apodo para el ranking (crear, editar, borrar) y estante con los aciertos (consultar, borrar).
- **Ranking:** top 20.

**Seguridad**
- `firestore.rules` comentadas: sin sesión no se lee nada, los títulos bloqueados no se pueden leer, las jugadas se validan contra el título real (puntos, atraso, hora del servidor) y cada jugador solo toca sus datos.
- Índice compuesto para la consulta "títulos del día".

**Panel admin** (`/admin`)
- Fecha de inicio del calendario (recalcula los desbloqueos de todos los títulos).
- Importador de JSON/CSV con vista previa, validación por fila y escritura en lotes de hasta 500, idempotente.

**Vercel**
- Proyecto conectado al repositorio de GitHub: cada push a `main` despliega solo.
- Variables `VITE_FIREBASE_*` como Config en Production y Preview; `vercel.json` con Vite, salida `dist` y rewrite para React Router.
- Dominio de Vercel agregado a los dominios autorizados de Firebase Authentication.

### Cómo se verificó

**Reglas de Firestore** (probadas contra el proyecto real con usuarios anónimos de prueba, que se borraron después):

| Prueba | Resultado esperado | Resultado |
|---|---|---|
| Leer sin sesión | Rechazado | ✔ |
| Escribir en `titles` o `config` sin ser admin | Rechazado | ✔ |
| Leer un título de un día bloqueado | Rechazado | ✔ |
| Crear una jugada con el uid de otro jugador | Rechazado | ✔ |
| Mandar puntos inventados, `cluesUsed` inválido o marcar "atrasada" una jugada de hoy | Rechazado | ✔ |
| Jugar dos veces el mismo título | Rechazado | ✔ |
| Leer o borrar la jugada de otro jugador | Rechazado | ✔ |
| Apodo de 2 caracteres o con caracteres no permitidos | Rechazado | ✔ |
| Escribir en una colección no prevista | Rechazado | ✔ |
| Jugada válida, apodo válido, borrar lo propio | Permitido | ✔ |

**CRUD en la app** (en local y en la URL de Vercel), comprobando cada cambio al recargar:

| Operación | Prueba | Local | Vercel |
|---|---|---|---|
| Consultar | El día 1 carga sus 10 canciones desde Firestore | ✔ | ✔ |
| Agregar | Adivinar una canción guarda la jugada (100 pts) | ✔ | ✔ |
| Recargar | La jugada sigue en el estante y la canción no se repite | ✔ | ✔ |
| Agregar | Elegir un apodo crea la entrada en el ranking | ✔ | ✔ |
| Modificar | Cambiar el apodo lo actualiza en el ranking | ✔ | ✔ |
| Eliminar | Borrar la jugada del estante descuenta los puntos | ✔ | ✔ |
| Eliminar | "Salir del ranking" borra la entrada | ✔ | ✔ |
| Errores | Formularios vacíos, apodo inválido, credenciales incorrectas y falta de índice muestran el error real | ✔ | — |
| Admin | Login, fecha de inicio e importación de 138 títulos | ✔ | ✔ (login) |

**Celular** (URL publicada, pantalla de 375 × 812): sin scroll horizontal; el audio suena, la lista de sugerencias se usa con el dedo, el acierto se guarda y el perfil, el estante y el ranking se ven bien. ✔

**"Ponte al día"** (URL publicada): con la fecha de inicio movida un día atrás desde el panel admin, el día 1 pasó a ser un día pasado. Las pistas mostraron 50 / 30 / 15, el acierto dio **"Ganaste 50 puntos"** y el estante lo marcó como **(atrasada)**. Además, contra las reglas: mandar una jugada atrasada como "a tiempo" o con 100 puntos se **rechaza**; con 50 puntos se acepta. ✔

**Actualización y despliegue:** cada push a `main` generó un despliegue nuevo en Vercel que terminó en estado *Ready*; los cambios (por ejemplo, el logo de TMDB) aparecieron en la URL publicada. Listado en `docs/evidencias/vercel-despliegues.txt`; la configuración de la base, en `docs/evidencias/firestore-base.txt`.

**Capturas de V1** (`docs/capturas/`):

| Compu | Celular | Celular |
|---|---|---|
| ![Inicio](docs/capturas/v1-01-inicio-escritorio.jpg) | ![Sonando](docs/capturas/v1-04-celular-sonando.jpg) | ![Acierto](docs/capturas/v1-06-celular-acierto.jpg) |
| Inicio | Fragmento sonando | Acierto con revelación |
| ![Admin](docs/capturas/v1-02-admin-ingreso.jpg) | ![Estante](docs/capturas/v1-08-celular-estante.jpg) | ![Ranking](docs/capturas/v1-09-celular-ranking.jpg) |
| Ingreso al panel admin | Estante | Ranking |
| ![Atrasada](docs/capturas/v1-10-estante-con-jugada-atrasada.jpg) | ![Autocompletado](docs/capturas/v1-05-celular-autocompletado.jpg) | ![Perfil](docs/capturas/v1-07-celular-perfil-apodo.jpg) |
| Jugada atrasada (mitad de puntos) | Autocompletado | Apodo guardado |

### Dificultades y cómo se resolvieron

| Dificultad | Cómo se investigó | Solución |
|---|---|---|
| La CLI no pudo crear el proyecto: *"Callers must accept Terms of Service"* | Se leyó el log de depuración de `firebase-tools` | Aceptar los términos de Google Cloud en la consola y reintentar |
| Error 403 al agregar Firebase al proyecto de Google Cloud | Mismo log; reintento tras unos segundos | Crear el proyecto desde la consola de Firebase (aceptando sus términos) |
| No se podía crear Firestore desde la CLI: API desactivada | Mensaje de error de la CLI | Crear la base desde la consola, que activa la API |
| **La base quedó en "modo de prueba", abierta a cualquiera** | Una lectura sin sesión respondió 404 (permitido) en vez de 403 | Publicar las reglas antes de cargar cualquier dato |
| TMDB devolvió películas equivocadas (remake de 2025, una de Hitchcock con el mismo título en español, una película duplicada) | Revisión manual de los 138 resultados | Años de referencia y correcciones en el script |
| "Falta un índice" al abrir el juego | Error mostrado en pantalla y mensaje de Firestore | Publicar el índice compuesto y esperar a que se construya |
| Vercel detectó el proyecto como "Other" con salida `public` | `vercel project inspect` | Fijar Vite y `dist` en `vercel.json` |
| **La CLI de Vercel iba a subir `.env` y el token de TMDB** | Prueba en seco (`vercel deploy --dry`) | Agregar `.vercelignore` |
| Vercel agregó una regla `.env*` al `.gitignore` que anulaba la excepción de `.env.example` | Revisión del diff | Quitar esa regla |
| Vercel no podía conectar el repo privado | Mensajes de `vercel git connect` | Conectar GitHub al login de Vercel e instalar la app de Vercel solo para este repositorio |
| Las instrucciones de un día pasado mostraban los puntos completos | Prueba de "ponte al día" en la URL publicada | Pasarle a las instrucciones si el día es atrasado |
| Las capturas salían oscuras | Se revisaron los estilos de la página: estaban bien | La animación de entrada todavía no había terminado; se esperó antes de capturar |

### Decisiones sobre datos y terceros

- **Privacidad:** los jugadores son anónimos; no se guardan emails ni nombres. El apodo tiene el aviso "No uses tu nombre real".
- **YouTube:** no se tapa el reproductor (lo prohíben sus políticas); se usa solo para la revelación.
- **Deezer:** uso no comercial; sus términos no mencionan juegos. Se guarda solo el id del tema, nunca audio.
- **TMDB:** uso no comercial con atribución en el pie de página; sus datos no deben guardarse más de 6 meses.
- **Limitación conocida:** el total del ranking lo calcula el navegador y no se puede verificar sin backend (documentado en el README).

### Uso de IA

Herramienta: **Claude Code** (Claude, de Anthropic), dentro de la app de escritorio de Claude. Se usó para planificar, generar código, investigar términos de uso de APIs, interpretar errores y ejecutar comandos de las CLIs (`firebase-tools`, `vercel`, `gh`). Cada paso se revisó y probó antes de seguir; los pasos sobre cuentas (logins, términos, consola de Firebase, permisos de GitHub) los hice yo.

Ejemplos representativos de instrucciones dadas a la IA:

- *"Trabajá por pasos pequeños y frená después de cada uno para que yo pueda probar antes de seguir."*
- *"No quiero que se repitan las canciones; una vez que se terminen, que aparezca algo como 'muy bien, adivinaste todas las canciones del día'. Y al principio, un instructivo de cómo jugar."*
- *"Cuando escribe una letra, que aparezca un menú desplegable para poner bien el nombre, porque a veces lo puse mal aunque lo sabía."*
- *"Mirá la página de GTA VI, sus transiciones, movimientos y difuminados; me gustaría un diseño similar."*
- *"No quiero retener datos de usuarios ni mails; nada de cosas ilegales."* (de acá salió el login genérico para el admin)
- *"Nunca imprimas valores de claves. Antes de cada commit mostrame los archivos."*

También se agregó el **logo oficial de TMDB** en el pie de página, como piden sus términos.

### Pendientes para V2

- Rediseño a partir de bocetos propios en Figma (estante tipo VHS, pantalla de juego).
- Capturas de las consolas de Firebase y Vercel (requieren iniciar sesión).
- Revisar el título dudoso (*Cuenta conmigo*) y ajustar el segundo de inicio de los fragmentos poco reconocibles.
- Mostrar los puntos del día recién al guardar la jugada (hoy se actualizan al pasar a la siguiente canción).

---

## V2 — Diseño "Mi videoteca"

Concepto: el perfil es un mueble de madera con estantes llenos de cintas VHS vistas de lomo. Cada estante es un día (10 cintas). Adivinar un título "graba" su cinta; las no adivinadas son cintas negras lisas, sin ningún dato que adelante la respuesta. Esta etapa es solo diseño y front: no cambian las reglas de Firestore, el modelo de datos ni la lógica del juego. Se trabaja en tres iteraciones (A, B y C).

### Iteración A — Sistema base

**Qué cambió**
- **Variables de diseño** en `src/styles/tokens.css`: colores, radios, sombras, espaciados y tipografías. La interfaz pasa a ser sobria (grafito en oscuro, crema en claro); el color fuerte queda solo en las cintas y en los estados de acierto/error.
- **Tema claro y oscuro** con botón en la barra de navegación. El valor inicial sale de la preferencia del sistema (`prefers-color-scheme`) o de la última elección guardada en `localStorage` (solo esa preferencia de interfaz, nunca datos del juego). Un script chico en `index.html` aplica el tema antes de que cargue React, para que la página no "parpadee". El mueble es igual en los dos temas; cambia la "habitación" (fondo y luz).
- **Tipografías**: Archivo (variable, con eje de ancho: condensada para títulos y lomos, normal para el texto) e IBM Plex Mono para los datos técnicos ("T-120", "DÍA 1"). Se cargan desde Google Fonts con `font-display: swap`.
- **Componente `<VhsTape />`** dibujado solo con CSS, con dos vistas: lomo (estante) y carátula. Cinco combinaciones de colores y franjas; cada título recibe siempre la misma, calculada con un hash de su id (`utils/tapeLook.js`). Del mismo hash salen pequeñas variaciones de alto, ancho e inclinación, para que el estante no parezca una grilla perfecta.
- **Estante** en el perfil, con datos reales: un estante por día desbloqueado, las cintas grabadas primero y el resto negras; los días futuros aparecen como un hueco cerrado. Arriba, la carátula de la última grabación.

**Por qué**
- Variables primero: todas las pantallas cambian juntas y el tema claro/oscuro es solo cambiar valores.
- Archivo tiene eje de ancho: con una sola familia salen el título condensado del lomo y el texto normal (menos archivos para descargar).
- Hash determinista y no azar: si fuera al azar, cada recarga cambiaría los colores de la misma película.

**Alternativas descartadas**
- Tipografías: Oswald + Space Mono (Space Mono es muy ancha para datos chicos en el lomo) y Barlow Condensed + JetBrains Mono (bien, pero son dos familias más y Barlow no tiene eje de ancho). Bebas Neue (V1) solo tiene mayúsculas y un peso.
- Reescribir todo el CSS anterior de una vez: se optó por que los nombres de variables viejos apunten a los nuevos y limpiar en la iteración C, para avanzar en pasos chicos.
- Leer los títulos de cada día para dibujar las cintas negras: habría gastado lecturas y revelado qué títulos hay en cada día. Se usa un archivo con la cantidad de títulos por día (`src/data/day-sizes.json`, sin nombres).

**Dificultades**
- El texto crema sobre la cinta verde no llegaba al contraste mínimo (3,4:1): se oscureció el verde hasta 4,9:1. Se midió el contraste de todas las combinaciones de texto en los dos temas.
- En la carátula angosta el título se cortaba en medio de una palabra: se usó un tamaño relativo al ancho de la carátula (container queries) y corte solo entre palabras.
- Varios colores del diseño anterior estaban escritos a mano (no en variables) y rompían el tema claro: se pasaron a variables.

**Capturas:** `docs/capturas/v2a-*` (perfil y estante en los dos temas, pantalla de juego).

### Iteración B — Interacción

**Qué cambió**
- **Cada lomo es un `<button>`**: se usa con mouse, dedo o teclado y tiene un nombre accesible ("El Rey León (1994). Ver detalles" o "Cinta sin grabar del día 2").
- **"Asomar" la cinta**: con el mouse encima (solo en dispositivos con `hover: hover`) o con Tab, la cinta sube 12 px, se inclina 4° desde la base, queda por encima de las vecinas y muestra un cartel con el título y el año. Si no está grabada, el cartel dice solo "Sin grabar".
- **Popup con `<dialog>` modal** (`showModal()`): póster grande, título, año, dirección, género, sinopsis corta (máx. 6 renglones), en qué pista se adivinó (3, 6 o 10 s), el día y los puntos (con "atrasada" si fue de un día pasado). Se cierra con Esc, con el botón o tocando el fondo oscuro; el foco vuelve al lomo que lo abrió.
- **Cinta sin grabar**: el popup es más chico, no muestra ningún dato y ofrece "Ir a jugar".
- **Borrar un acierto** pasó al popup ("Sacar del estante"); se sacó la lista de aciertos que había debajo del estante.
- **Transición**: el popup sale desde la posición del lomo, achicado y transparente, y viaja hasta el centro (340 ms); al cerrar se desvanece (160 ms).
- **Responsive**: debajo de 640 px cada día se parte en dos estantes de 5 cintas.

**Por qué**
- `<dialog>` con `showModal()` ya resuelve Esc, fondo oscuro y foco atrapado (el resto de la página queda inerte), sin librerías.
- 5 + 5 en vez de scroll horizontal: con 10 cintas en 320 px cada lomo quedaba de unos 25 px; partido en dos mide 47 px (más que los 44 px mínimos para tocar) y se ven todas las cintas sin un scroll escondido. La contra: en celular cada día ocupa dos estantes y el mueble es más alto.
- En pantallas táctiles no hay "asomar": el toque abre el popup directo (el efecto queda dentro de `@media (hover: hover)`).

**Alternativas descartadas**
- **View Transitions API** para animar del lomo al popup: según los datos de compatibilidad de MDN la tienen Chrome 111+, Safari 18+ y Firefox 144+ (muy reciente). Se eligió una animación CSS propia que funciona en todos y se deja View Transitions como posible mejora.
- **Scroll horizontal por fila** en celular: esconde cintas y compite con el scroll de la página.
- **Guardar dirección y sinopsis en cada jugada** para no leerlas: cambiaba el modelo de datos y las reglas. En su lugar, el popup pide el detalle del título **solo al abrir una cinta grabada** (1 lectura, que queda en memoria si se vuelve a abrir).

**Dificultades**
- Con el botón de tema agregado en A, la barra de navegación no entraba en 320 px y la página quedaba más ancha que la pantalla: el botón pasó al lado de la marca y los links bajan a una segunda línea.
- Los carteles invisibles de las cintas del borde ensanchaban la página: el mueble recorta solo hacia los costados (`overflow-x: clip`) y en pantallas táctiles los carteles no se dibujan.
- En la carátula chica del celular el texto técnico ocupaba 4 renglones: se oculta cuando la carátula mide menos de 150 px (container query).

**Pruebas**: 320, 375, 768 y 1280 px sin scroll horizontal (lomos de 47, 58, 52 y 52 px); mouse, Tab + Enter, Esc, click en el fondo, toque en celular; "Sacar del estante" borra en Firestore y sigue borrado al recargar.

**Capturas:** `docs/capturas/v2b-*`.

### Iteración C — Pulido, consistencia y auditoría

**Qué cambió**
- **Madera y luz**: el mueble tiene veta (ruido SVG con `feTurbulence`, generado por código, sin imágenes) y una luz que cambia con el tema: lámpara cálida desde arriba en oscuro, luz de ventana en diagonal en claro.
- **Micro-detalles**: etiquetas de papel con bordes apenas amarillentos y grano fino; etiqueta del día "pegada a mano" (levemente torcida). La carátula sin grabar quedó igual de apagada que el lomo.
- **Mismo sistema en todas las pantallas**: se reescribió el CSS general sin los restos del diseño anterior (atardecer, palmeras, neón).
  - Inicio: tarjeta sobria con una fila de cintas decorativas con textos genéricos ("3 segundos", "Banda sonora", "¿De qué es?") que no adelantan respuestas.
  - Jugar: el recuadro del audio es ahora una **casetera (VCR)** con display ámbar "▶ PLAY / ■ STOP", ecualizador y contador del fragmento.
  - Fichas de puntos como etiquetas de cinta con franjas de color; el podio del ranking lleva la franja de color de una cinta.
- **Estados de carga, vacío y error** con un componente común (`StatusMessage`): un cassette chico cuyas bobinas giran mientras carga; el error se anuncia a lectores de pantalla (`role="alert"`). Se usa en todas las pantallas.

**Auditoría de accesibilidad**
- Se escribió un script propio que recorre los textos visibles y calcula el contraste real con los colores computados (fórmula WCAG). Resultado: todos los textos pasan AA en las 5 pantallas y en los 2 temas. Los textos sobre degradados (etiquetas, madera) se calcularon aparte: el más justo es el contador "2/10" sobre la madera más clara (4,7:1); por eso se le sacó la opacidad que tenía.
- Todo lo interactivo tiene nombre accesible, las imágenes tienen `alt`, los títulos siguen un orden (h1 > h2) y hay foco visible de 3 px en links, botones, campos y lomos. Los botones y áreas táctiles miden al menos 44 px.
- `prefers-reduced-motion`: sin animaciones, sin transiciones y sin inclinaciones.

**Auditoría de rendimiento**
- Prueba del peor caso: 270 cintas (27 días × 10). Insertarlas y calcular el layout tarda unos 20 ms una sola vez, y "asomar" una cinta cuesta 0,09 ms. **No hizo falta virtualizar ni `content-visibility`**; además `content-visibility` recortaría los carteles que suben por encima de cada fila.
- No se agregaron lecturas a Firestore en esta iteración. El paquete de JavaScript (270 KB comprimido) es casi todo Firebase y React; se verificó que no incluya datos del juego (respuestas, ids de Deezer).

**Alternativas descartadas**
- **axe-core** para la auditoría: la herramienta del navegador de pruebas no permite cargar código externo en la página; se reemplazó por un script propio que mide lo mismo para contraste, nombres accesibles, `alt` y títulos.
- **Imágenes de textura de madera**: se prefirió ruido SVG generado por código (pesa unos bytes y se adapta a cualquier tamaño).
- **Separar el panel admin en otro archivo** (carga diferida): ahorraba pocos KB frente a Firebase; no justificaba la complejidad.

**Dificultades**
- El primer chequeo de contraste del tema claro "falló" en la barra de navegación: el navegador devuelve los colores de `color-mix()` en formato `color(srgb …)` con valores de 0 a 1, y el script los leía como 0–255. Se corrigió el script, no el diseño.
- Al reemplazar el recuadro del audio quedó un `<div>` mal cerrado y el build falló; se corrigió antes de seguir.
- La captura del ranking mostraba el apodo de un jugador real: no se guardó en el repositorio.

**Capturas:** `docs/capturas/v2c-*`.

### Publicación y verificación de V2 (27/10)

`diseno-videoteca` pasó a `main` sin reescribir el historial (commit `7c37241`). El push generó un despliegue de producción que terminó en *Ready*. Se abrió la URL pública sin iniciar sesión y mostró el diseño nuevo. La V1 sigue guardada en el tag `v1`.

**Dificultad con las vistas previas:** una compañera no pudo abrir el link de la vista previa porque Vercel las protege con inicio de sesión. Se decidió publicar en producción, que ya era pública, en lugar de quitar esa protección.

**Dificultad con el despliegue:** Vercel bloqueó las vistas previas porque los commits A y B tenían un correo de autor sin cuenta asociada. Se configuró el correo correcto y se agregó un commit nuevo, sin *force push*.

---

## V3 — Versión final

Partió de una prueba real y de revisar la app contra la consigna del TP y del final.

### Correcciones

**1. "No tenés permiso" al abrir Jugar (4/11)**
- **Cómo apareció:** un compañero mandó una captura del error; en mi compu el juego andaba bien.
- **Cómo se investigó:** se simuló el reloj del navegador en la URL publicada. Con el reloj 1 minuto atrasado o en hora, cargaba; con 5 segundos o 1 minuto adelantado, aparecía el mismo mensaje. Queda como causa más probable; falta confirmar la hora de su compu.
- **Causa:** la consulta pedía títulos "desbloqueados hasta ahora" según la compu, y la regla no permite pedir nada posterior a la hora del servidor. Si el reloj está adelantado, Firestore rechaza toda la consulta. La regla estaba bien; el error estaba en la consulta y venía desde la V1.
- **Solución:** el límite de la consulta es ahora la apertura de ese día (`unlockAtFor`), que se calcula con la fecha de inicio. Las reglas no cambiaron.
- **Reloj muy corrido:** si la compu cree que ya es otro día, las reglas siguen rechazando, y la app ahora pide revisar la fecha y la hora en lugar de decir "No tenés permiso".

**2. Jugar vacío al pasar los días cargados (6/11)**
- **Cómo apareció:** al revisar la app contra las fechas de entrega. Hay 14 días cargados, y simulando el 13/11 Jugar abría en el "Día 19" con "No hay canciones para este día".
- **Solución:** el calendario llega hasta el último día cargado (`day-sizes.json`). Después de eso, Jugar abre en ese día y avisa que ya se abrieron todos y que valen la mitad de puntos.

### Cómo se verificó

Pruebas de solo lectura en local, contra la base real:

| Caso | Antes | Ahora |
|---|---|---|
| Reloj 1 minuto atrasado o en hora | Carga | Carga |
| Reloj 5 segundos o 1 minuto adelantado | "No tenés permiso" | Carga |
| Reloj 30 minutos adelantado | — | Carga |
| Reloj 2 días atrasado | — | Carga |
| Reloj 2 días adelantado | — | Pide revisar la fecha y la hora |
| Calendario más allá de los días cargados | Día vacío | Abre en el último día, con pistas de 50, 30 y 15 puntos |

El último caso no se pudo probar con los 14 días, porque en la fecha de la prueba el servidor todavía no los había abierto. Se redujeron a 10 los días cargados solo en local, se simuló el 13/11 y después se restauró el archivo.

**Sin probar:** guardar una jugada con el reloj muy corrido. Queda como limitación conocida en el README.

**Capturas:** `docs/capturas/v3-*`.

### Documentación

- **README:** se corrigieron las tipografías, la estructura de carpetas y la limitación del reloj, que decía algo incorrecto.
- **Informe:** se agregó `INFORME.md`, con lo que pide la entrega.

### Publicación de V3 y marcas de versión (6/11)

`main` avanzó hasta `6ce3fdc` sin merge ni reescribir el historial, y Vercel lo publicó. En la URL pública, con el reloj en hora y adelantado 5 segundos o 1 minuto, Jugar cargó bien; antes, adelantado, mostraba "No tenés permiso". Ranking y Perfil también cargaron. El tope de días en el sitio público recién se ve desde el 9/11; antes se probó en local.

Se marcó cada versión con un tag de Git:

| Tag | Commit | Qué tiene |
|---|---|---|
| `v1` | `0991e43` | Primera versión funcional publicada |
| `v2` | `7c37241` | Diseño "Mi videoteca" (iteraciones A, B y C) |
| `v3` | `6ce3fdc` | Arreglos del reloj y de los días, informe y documentación |
| `v3.1` | `718250e` y su registro | Optimización de la velocidad de carga |

La optimización quedó fuera de `v3` a propósito: cambiaba cómo se guarda todo en la base real, y antes había que probar las escrituras.

---

## V3.1 — Velocidad de carga (6/11)

**Cómo apareció:** la pantalla de juego se sentía lenta. Primero se midió, para no optimizar a ciegas.

| Medición | Antes | Ahora |
|---|---|---|
| Código JavaScript (comprimido) | 270 KB | 158 KB |
| Datos del perfil listos al recargar | ~1280 ms | ~380 ms |
| Abrir una pantalla por primera vez | 195–537 ms | 86–98 ms |
| Volver a una pantalla ya abierta | 135–299 ms | 13–21 ms |
| Canción lista al empezar | Hasta 2,7 s la primera consulta a Deezer | Al instante si ya se adelantó |

Medido en una sola compu y conexión, contra la base real: "antes", en la URL publicada; "ahora", con la versión compilada en local. Son referencias, no valores exactos.

**Qué se cambió**
- **Firestore "lite":** consulta por HTTP en lugar de abrir una conexión permanente, que tardaba unos 750 ms. La app no escucha cambios en vivo, así que no se pierde nada.
- **Auth sin ventana emergente:** `initializeAuth` con los mismos lugares de guardado, para que nadie pierda su sesión. Se comprobó que la sesión anónima siguió siendo la misma.
- **Caché en memoria** (`services/cache.js`): lo ya leído se reutiliza mientras la pestaña está abierta y se actualiza al guardar o borrar. No guarda nada en el navegador.
- **Datos adelantados:** al pasar el mouse o tocar un enlace ya se piden los datos de esa pantalla.
- **Audio adelantado:** se piden la canción actual y la siguiente antes de que el jugador las necesite.
- **Inicio:** no espera a que se abra la sesión, porque no lee datos.
- **YouTube:** se muestra una miniatura y el reproductor, que es pesado, se carga recién al tocar play.
- **Pósters:** se pide el de 342 px en lugar del de 500 px y se adelanta al acercarse a la cinta.
- **Vercel:** los archivos con nombre único se guardan un año en la caché del navegador.
- **Fuentes:** ya no frenan el primer dibujo de la página.
- **CSS:** barra de navegación sin desenfoque, cintas que animan solo `transform` y entradas de pantalla más cortas.
- **Versión nueva con la pestaña abierta:** si faltan archivos viejos, la página se recarga sola en lugar de quedar en blanco (`vite:preloadError`).
- **Botones de día:** el texto quedó centrado; estaba pegado a la izquierda.

**Alternativas descartadas**
- **Un archivo por pantalla (`React.lazy`):** ahorraba solo unos 11 KB y sumaba unos 300 ms, porque React demora mostrar contenido justo después de un estado de carga. Se midió y se dejó aparte solo el panel admin.
- **Reemplazar el ruido SVG de la madera:** dibujarlo tarda 3–6 ms; no era el problema.
- **Guardar datos en `localStorage`:** se descartó para seguir usándolo solo para el tema.

**Limitaciones:** un jugador nuevo sigue esperando la creación de su sesión anónima (cerca de 1,5 s en la prueba), porque la hace Firebase. Tampoco se controla cuánto tarda Deezer en responder la primera vez.

**Sin verificar:** la miniatura de YouTube no cargó desde la compu de las pruebas, ni desde el navegador ni desde la terminal; el botón y la carga del reproductor sí funcionaron. Si la imagen no llega, se ve un fondo negro con el botón de play.

**Dificultades**
- Las escrituras no se podían probar con el navegador automático, porque la base es la real y la herramienta las bloqueó. Por eso la prueba de guardar y borrar se hizo a mano antes de publicar.
- `initializeAuth` falla si se vuelve a ejecutar al editar `firebase.js` con el servidor de desarrollo abierto (`auth/already-initialized`). Solo pasa al editar ese archivo; se resuelve recargando la página.
- El servidor de desarrollo no respondía si se abría desde la herramienta de la IA; arrancó desde una terminal normal.

**Prueba manual antes de publicar** (el autor, en local, contra la base real): guardar una jugada y recargar, elegir y cambiar el apodo, sacar la cinta, salir del ranking y abrir `/admin`.

**Publicación y verificación en producción:** `main` avanzó hasta `718250e` sin merge ni reescribir el historial, y Vercel lo publicó. En la URL pública:

| Prueba | Resultado |
|---|---|
| El sitio sirve el código nuevo | Sí, el mismo archivo que la compilación local |
| JavaScript comprimido que se descarga | 161 KB (276 KB antes, en la misma medición) |
| Caché de `/assets` | `public, max-age=31536000, immutable` |
| Caché de las páginas | `max-age=0`: cada visita recibe la versión vigente |
| Datos del perfil, desde la respuesta de la sesión | Unos 160 ms |
| Abrir una pantalla por primera vez | 93–116 ms |
| Volver a una pantalla ya abierta | 12–13 ms |
| Reloj adelantado 5 segundos o 1 minuto | Jugar carga |
| Audio | La casetera pasa a PLAY al tocar Escuchar |
| Lectura de `titles` sin sesión | Rechazada (403) |
| Errores en la consola | Ninguno |

En la URL pública no se escribieron datos de prueba: guardar y borrar se probó a mano en local, contra la misma base y con el mismo código.

**Pendiente de esta entrega:** hacer público el repositorio o sumar al profesor, grabar el mini video y completar en `INFORME.md` lo marcado con [completar]. Siguen abiertos de V1 el título dudoso (*Cuenta conmigo*) y el ajuste de los fragmentos poco reconocibles.

---

## V3.2 — Mecánica por tiempo y modos de juego

**Por qué:** el profesor comentó que el juego es bastante difícil. Se decidió cambiar la mecánica para hacerlo más dinámico y sumar modos de juego. El actual se va a llamar Popurrí.

**Qué cambió (etapa 1)**
- La canción suena de corrido hasta 30 segundos, en lugar de pistas de 3, 6 y 10 segundos. El tiempo sale del propio audio, así el contador no avanza si se frena para cargar.
- **Puntaje:** 100 hasta el segundo 3 y después pierde 3 por segundo, hasta 19 en el segundo 30. Los días pasados valen la mitad, redondeada para abajo. La misma cuenta está en las reglas.
- **"¡La sé!":** frena la canción y los puntos, y da 10 segundos para escribir. Hay 3 intentos; si se falla o se acaba el tiempo, la canción sigue desde donde estaba.
- **Ayudas:** a los 10 segundos, el tipo de contenido; a los 20, el año.
- Las jugadas viejas se conservan: el estante entiende los dos formatos y las reglas aceptan ambos durante el cambio.

**Alternativas descartadas**
- **Que el reloj siga mientras se escribe:** castigaba escribir lento, sobre todo en el celular.
- **Botón para volver a escuchar sin responder:** permitía frenar los puntos para pensar sin costo; por eso el tiempo agotado gasta un intento.
- **Medir el tiempo en el servidor:** requiere un backend propio. Queda como limitación conocida.

**Pruebas hechas:** 5 pruebas automáticas de la cuenta de puntos (`npm test`). El tablero de juego, con audio real y sin guardar datos: acierto, fallo, tiempo agotado, 3 errores, salteo, día pasado y canción completa. Las reglas compilan (prueba en seco, sin publicar).

**Etapa 2: modos de juego**
- `/jugar` ahora es una pantalla para elegir el juego. El anterior pasó a `/jugar/popurri`.
- **Por contenido:** 10 canciones al azar del tipo elegido. El autocompletado solo ofrece títulos de ese tipo.
- **Tranqui:** 4 opciones mientras suena la canción; las incorrectas son del mismo tipo de contenido cuando alcanzan.
- Estos modos no guardan nada, para que nadie sume al ranking repitiendo canciones.
- También se corrigió que los puntos del día se actualizaban recién al pasar a la siguiente canción; era un pendiente de V1.

**Alternativas descartadas**
- **Consultar por tipo de contenido en Firestore:** necesitaba otro índice publicado. Se traen una vez los títulos abiertos y se filtran en el navegador; cuesta hasta unas 140 lecturas por sesión, que quedan en memoria.
- **Guardar puntajes de los modos libres:** requería una colección y reglas nuevas, sin aporte claro por ahora.

**Pruebas con el emulador de Firebase** (base local de prueba, nunca la real). Se instaló Java 21 en una carpeta del usuario, con la suma de control verificada.
- `npm run test:rules`, 8 pruebas:
  - Cada segundo de 0 a 30 acepta los puntos exactos y rechaza uno más.
  - Días pasados, jugadas sin acertar y formato anterior.
  - Rechazo de segundos inválidos, de los dos sistemas juntos, de otro usuario, de títulos bloqueados y de jugar dos veces.
- La app completa contra el emulador:
  - Popurrí: acierto guardado, recarga y salteo.
  - Perfil: apodo inválido, crearlo y cambiarlo, popup, sacar la cinta (descuenta del ranking) y salir del ranking.
  - Tranqui: partida completa y otra partida.
  - Por contenido: series; sin títulos de anime muestra un aviso; una URL inexistente también.
- `npm test`: 10 pruebas de puntos y modos.

**Etapa 3: más contenido**
- Se sumaron 19 títulos, de 138 a 157: 15 animes (categoría nueva) y 4 videojuegos, para llegar a 13.
- `scripts/add-titles.mjs` los agrega sin mover ningún título ya publicado. Se comprobó que los 138 anteriores conservan su día y su orden.
- Sinopsis y pósters de animes desde TMDB, comprobando año y título de cada resultado. Autores de los animes y datos de videojuegos, cargados a mano. Temas verificados con fragmento en Deezer, sin escucharlos.

**Pruebas con el emulador:** Por contenido con anime y videojuegos, autocompletado por alias ("shingeki" encuentra Attack on Titan), estante con los 16 días y panel admin completo (ingreso, importación de 157 títulos y cambio de fecha, que recalcula todos). `npm test`: 14 pruebas, incluidos los datos de `seed/titles.json`.

**Publicación en la base real (6/11):**
- Se publicaron las reglas nuevas, que aceptan el formato viejo y el nuevo. Se comprobó en la API de reglas que quedaron activas.
- Se agregaron solo los 19 títulos nuevos con la sesión de `firebase-tools`, en una escritura que falla si un título ya existe, para no pisar nada. La base pasó de 138 a 157 títulos. Abren el 8, 9 y 10/11 según la fecha de inicio actual (26/10).
- Después se decidió que el juego arranque de nuevo el 6/11 y que todo el anime esté disponible de entrada:
  - **Fecha de inicio:** 6/11. Se recalcularon los 157 títulos en una sola escritura atómica. Sirve para que el contenido dure más allá de las entregas: el día 15 cae el 20/11.
  - **Anime en el "día 0":** siempre abierto y fuera de Popurrí, solo para los modos libres. Así no quedan días de Popurrí casi solo de anime. Los 4 videojuegos nuevos completan los días 14 y 15.
  - **Efecto en quienes ya jugaron:** hay 123 jugadas guardadas. Conservan sus puntos y el ranking no cambió, pero las cintas de días que ahora están cerrados no se ven hasta que esos días abran, y esos días no se pueden volver a jugar.

**Sin probar:** el teclado en un celular real y guardar jugadas en la base real.

**Catálogo abierto en los modos libres:** al arrancar de nuevo, los modos libres casi no tenían canciones (0 videojuegos, 1 serie). Se decidió que usen todo el catálogo. Las reglas ahora permiten leer los títulos con sesión; Popurrí sigue por días porque no se puede guardar una jugada de un título bloqueado. El costo: alguien con conocimientos técnicos puede leer respuestas futuras, aceptable en un juego sin premios. No afecta datos de usuarios.

**Publicación de V3.2 (6/11):** se publicaron las reglas y `main` avanzó hasta `9d0e74e`, sin merge ni reescribir el historial; Vercel lo desplegó en la URL pública. Sin iniciar sesión en Vercel:

| Prueba | Resultado |
|---|---|
| El sitio sirve el código nuevo | Sí, el mismo archivo que la compilación local |
| Selector de juegos | Se ve, también en celular |
| Películas, Series, Anime y Videojuegos | 10 canciones en cada uno |
| Tranqui | Suena y muestra 4 opciones |
| Popurrí | Abre en el día 1, con todo disponible como "Hoy" |
| Errores en la consola | Ninguno |
| Lectura de `titles` sin sesión | Rechazada (403) |

**Sin probar en la URL pública:** guardar una jugada, porque la herramienta de la IA no permite escribir en la base real. Guardar se probó con el emulador usando las mismas reglas; la prueba final en la base real la tiene que hacer una persona. Tampoco se probó el teclado en un celular real.

**Capturas de V3.2** (URL pública, 13/11): `docs/capturas/v32-01-elegir-juego.jpg` (selector de juegos), `v32-02-popurri-sonando.jpg` (la canción corre y los puntos bajan) y `v32-03-la-se-responder.jpg` (después de "¡La sé!": canción frenada y 10 segundos para responder).

**Revisión para la entrega (13/11):** el sitio público sirve V3.2 y los tres modos cargan. En la base real todavía no había jugadas con el formato nuevo, así que se pidió hacer una prueba a mano de guardar antes de entregar.


## V4 — Diseño final (4/12)

**Por qué:** para el final había que mostrar una mejora notoria desde la entrega del 13/11. Se eligió mejorar la parte visual sin tocar la lógica, porque la entrega estaba muy cerca y la app ya funcionaba. Se mantuvo el concepto "Mi videoteca" (cintas VHS, estante, casetera) y se le subió el nivel.

**Restricciones:** no se cambiaron las reglas de Firestore, el modelo de datos, los servicios ni la lógica del juego. Solo CSS y markup de presentación. Rama `diseno-final`.

**Qué cambió:**
- **Firma visual:** las 5 franjas de las cintas juntas pasaron a ser un token (`--stripes` en `tokens.css`). Se usan en el filo de la barra de anuncio, el logo (un mini lomo de cinta), el borde superior del inicio y la barra de puntos.
- **Textura de video:** líneas de barrido muy suaves sobre toda la pantalla (`body::before`, capa fija sin clicks).
- **Inicio:**
  - Hero más grande, con luz de lámpara sobre las cintas y un punto "REC" que titila.
  - Las cintas decorativas ahora dicen Películas, Series, Anime y Videojuegos. Antes decían "3/6/10 segundos", de la mecánica vieja.
  - Nueva sección "Tres formas de jugar" con los tres modos.
- **Elegir juego:** cada modo es una "cinta" con su franja de color, un número grande de fondo (01, 02, 03) y la etiqueta "Hoy" en Popurrí. Los tipos de contenido son etiquetas crema con el color de su cinta.
- **Popurrí:** los 15 días pasaron de una grilla de dos filas a una sola fila que se desliza.
- **Partida:**
  - Casetera más grande: display ámbar con brillo, líneas de barrido y contador grande.
  - "PLAY" en rojo mientras suena.
  - Barra que muestra cuánto vale todavía la canción.
  - "¡La sé!" en rojo de grabación, con un pulso que invita a tocarlo.
- **Perfil:** tres fichas de resumen (cintas grabadas, puntos y días abiertos), calculadas con los mismos datos que ya se leían, sin lecturas nuevas.
- **Ranking:** el podio (1.º a 3.º) es más grande, con el número de posición en el color de su cinta y un degradado suave.
- El contenido pasó de 760 a 880 px de ancho en escritorio.

**Alternativas descartadas:** cambiar a otra estética, como la prueba "Vice" o la de design.md. Se descartó por falta de tiempo y porque el concepto VHS ya estaba explicado y defendido.

**Dificultad:** en la vista previa, la tarjeta del inicio a veces salía apagada en las capturas. Se comprobó con `getAnimations()` que la animación de scroll estaba en 0 % y la opacidad en 1: era un efecto de la captura, no del sitio.

**Cómo se verificó:**
- `npm run build` sin errores. El aviso de archivo de más de 500 kB ya existía antes.
- `npm run lint` sin avisos.
- `npm test`: 15/15.
- Se revisaron Inicio, Jugar, una partida sonando, Perfil y Ranking en escritorio (1440 px), en celular (375 px, sin scroll horizontal) y en tema claro y oscuro.

**Sin probar:** guardar una jugada con el diseño nuevo, porque la herramienta de la IA no escribe en la base real. La lógica de guardado no cambió.

**Capturas:** `docs/capturas/final-antes-*` y `docs/capturas/final-despues-*`.
