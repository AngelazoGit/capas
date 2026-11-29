# Changelog

Todas las novedades relevantes de CAPAS. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/)
y el versionado [SemVer](https://semver.org/lang/es/).

## [0.1.7] — 2026-11-29

### Añadido
- **Metadatos**: lee EXIF/GPS/XMP (JPEG, PNG, WebP), la ficha de PDF, las
  propiedades de Office/OpenDocument y las etiquetas ID3 de MP3. Cada bloque
  guarda `metadatos.txt` y avisa si hay datos identificativos (ubicación GPS,
  autor, nº de serie…). Botón **Metadatos** y opción `--metadatos ARCHIVO`.
- **Copia limpia**: guarda una copia SIN metadatos (el original no se toca).
  Sin pérdida en imágenes y MP3; en PDF y Office se vacían la ficha y las
  propiedades y se avisa de lo que puede quedar. Botón **Copia limpia** y
  opción `--limpiar-metadatos ARCHIVO`.
- **Vista previa integrada**: imágenes (PNG, JPEG, GIF, WebP, BMP, ICO), hojas
  de cálculo (xlsx, xls, xlsb, ods) como tabla, texto de Word/PowerPoint/
  OpenDocument y de PDF, y texto plano. Solo decodifica: no ejecuta nada.
- **Abrir fuera**: abre el bloque con la aplicación del sistema (vídeo, audio…).
- **Guardar como ZIP**: reempaqueta un contenedor (RAR, 7z, CAB, ISO, TAR…)
  en un ZIP estándar.

### Seguridad
- **Abrir fuera** solo lanza formatos de datos conocidos (imagen, audio, vídeo,
  PDF, documentos); para ejecutables, scripts y accesos directos abre su
  carpeta en vez de ejecutarlos.

### Cambiado
- El botón que abre el archivo generado de una capa pasa a llamarse
  **Resultado**; **Vista previa** es ahora la vista previa del propio archivo.

## [0.1.6] — 2026-11-27

### Añadido — más idiomas (中文 / Русский / Português)
- La interfaz, además de inglés y español, ofrece **chino simplificado, ruso y
  portugués** en la superficie más visible (menú, títulos, botones, edición,
  barra de estado); lo no traducido cae a inglés. Selector de idioma en la
  cabecera y en Ajustes, y `--idioma zh|ru|pt` en consola. Se embebe un
  subconjunto de fuente CJK (~35 KB) para que el chino se vea bien.

### Añadido — pulidos
- **`--buscar TEXTO`** en la línea de comandos: tras analizar, busca texto (o
  bytes con `hex:…`) en toda la salida y lista las coincidencias (lo mismo que el
  botón «Buscar en todo», ahora también para terminal/MCP/automatización).
- **Copiar SHA-256** del bloque con un clic en su ficha.

### Añadido — visor integrado (hex / cadenas)
- En la ficha de cada bloque, botones **Hex** y **Cadenas** para ver el
  contenido DENTRO de la app (volcado offset/hex/ASCII y cadenas ASCII+UTF-16),
  sin abrir nada fuera. Se suma a la **Vista previa** del decompilado/estructura.

### Añadido — búsqueda global en todas las capas
- **Buscar en todo**: botón en la app que busca **texto** (sin distinguir
  mayúsculas) o **bytes** (`hex:DEADBEEF`) en TODOS los archivos extraídos y
  generados, y lista las coincidencias con su ruta y contexto (clic para abrir).
  Ideal para saltar directo a la capa donde aparece una cadena.

### Añadido — escáner de secretos/credenciales
- **Detección de secretos** en cada bloque analizado: claves API conocidas (AWS,
  Google, Stripe, GitHub, Slack), **claves privadas** PEM, **JWTs** y
  asignaciones del tipo `password = "..."` con alta entropía. Genera
  `secretos.txt` y un aviso en la ficha del bloque. Los valores salen **siempre
  redactados** (prefijo + longitud), nunca el secreto entero.

### Añadido — fuerza bruta de ZipCrypto mucho más rápida (CPU y GPU)
- **Chequeo rápido del byte de control.** Al probar contraseñas contra un ZIP
  con ZipCrypto tradicional, ahora se comprueba primero el byte de control de la
  cabecera cifrada de 12 bytes (descarta ~255/256 de las erróneas al instante) y
  solo se descifra la entrada entera cuando ese chequeo pasa. En una prueba,
  ~457.000 candidatas en ~1,2 s con 4 hilos.
- **Aceleración por GPU (opcional).** La misma comprobación corre en la GPU,
  masivamente en paralelo: cada hilo genera una contraseña desde su índice,
  ejecuta el key-schedule de ZipCrypto y comprueba el byte de control; los
  aciertos se confirman en CPU. Interruptor «Usar GPU» en el módulo de Claves
  (solo si se detecta una GPU utilizable) y `--gpu` en la línea de comandos; si
  no hay GPU, cae a CPU automáticamente. La GPU solo acelera esta fuerza bruta,
  no la decompilación. Se puede compilar sin ella con `--no-default-features`.

### Añadido — archivos grandes (varios GiB) y claridad de la interfaz
- **Mapeo en memoria (mmap) del archivo de entrada.** El fichero de nivel 0 ya
  no se carga entero en RAM: el sistema trae las páginas bajo demanda, así que
  una ISO o un juego de varios GiB se puede analizar sin agotar la memoria.
- **Volcado a disco en streaming de los ficheros grandes de una ISO.** Los
  ficheros de una imagen que no caben en el presupuesto de memoria se escriben
  directamente a la carpeta de salida en trozos (sin cargarlos en RAM) y
  aparecen como resultados abribles. Los que caben siguen el análisis por capas.
- **Interfaz explicada de arriba abajo.** Cada vista del menú, cada sección
  (Núcleos, Memoria, Motores, Parámetros, Claves) y cada botón (Analizar,
  Extraer, Vista previa…) dicen para qué sirven, con subtítulos y con ayuda al
  pasar el ratón. Objetivo: que quien no conozca la herramienta sepa siempre qué
  está tocando (analizar vs decompilar).

### Corregido — ISO grandes (imágenes de disco de varios GiB)
- **Una ISO ya no se descarta entera por el límite de memoria.** Antes, una
  imagen ISO 9660 mayor que el límite por bloque fallaba con «¿bomba de
  descompresión?», lo cual era engañoso: una ISO no está comprimida (ratio 1:1),
  el límite es de MEMORIA (CAPAS mantiene lo extraído en RAM). Ahora extrae los
  ficheros que caben, los grandes se vuelcan a disco (ver arriba) y, si no hay
  dónde volcarlos, se omiten con una nota y un resumen claro.

## [0.1.5] — 2026-11-27

### Corregido — autoactualización en bucle
- **La versión del binario ahora coincide con la etiqueta de la release.** El
  workflow de release sella en `Cargo.toml` el número de la etiqueta (`vX.Y.Z`)
  **antes de compilar**. Antes, el `.exe` publicado como v0.1.4 reportaba
  internamente 0.1.3, así que tras «actualizar» la app volvía a ver una versión
  mayor en GitHub y **pedía actualización sin parar**. (La release v0.1.4 quedó
  afectada por esto; v0.1.5 la sustituye.)
- **Reemplazo del ejecutable más robusto en Windows.** El script de
  autoactualización renombra el `.exe` en marcha (en vez de intentar borrarlo en
  un bucle infinito), con reintentos acotados y cierre garantizado de la
  consola: ya no se queda una ventana `cmd` abierta.

## [0.1.3] — 2026-11-26

### Añadido — recuperación de ZipCrypto (sin contraseña)
- **Detección de cifrado**: CAPAS distingue **ZipCrypto** (clásico, débil) de
  **AES** (fuerte) en cada ZIP y lo dice en claro: ZipCrypto se puede recuperar
  sin la contraseña con un texto plano conocido; AES no se rompe (solo con
  contraseña / diccionario / fuerza bruta con abecedario).
- **Ataque de texto plano conocido** (Biham–Kocher, implementación nativa en
  Rust): con una copia sin cifrar de una de las entradas STORED (`--texto-plano
  ARCHIVO`, o el selector del módulo de Claves en la app), rompe el ZipCrypto
  **sin la contraseña**, recupera el estado del cifrador y descifra TODAS las
  entradas, que siguen el análisis por capas. No toca AES.
- **Autodetección de cabeceras conocidas** (`--auto-texto-plano`, o la casilla
  del módulo de Claves): si una entrada STORED es XML/SVG/HTML/plist…, CAPAS
  prueba su cabecera típica (p. ej. `<?xml version="1.0" encoding="`) como texto
  plano y rompe el ZipCrypto **sin aportar ninguna copia**. Es más lento (cada
  intento cuesta unos minutos) y va desactivado por defecto.

### Añadido — metadatos de Unity IL2CPP
- **`global-metadata.dat`** (magia `0xFAB11BAF`) se detecta y se le extraen los
  **nombres** (tipos, métodos, campos, espacios) y los **literales de cadena**
  del juego, sin herramientas externas. Es lo más útil para reversing de juegos
  Unity compilados con IL2CPP. (Reconstruir las firmas C# completas correlacionando
  con el binario nativo queda para más adelante.)

### Añadido — desensamblador nativo de bytecode Lua (5.4)
- **Bytecode Lua 5.4** (`\x1bLuaT`) se detecta y se desensambla de forma nativa:
  árbol de funciones, constantes (sobre todo las **cadenas**, muy útiles para
  reversing) e instrucciones con nombres de opcode (estilo `luac -l`), sin Lua
  instalado. Muy común en scripts de juegos y mods. LuaJIT se detecta (su
  formato es distinto; soporte completo más adelante).

### Añadido — lector nativo de .NET / CLI
- **Ensamblados .NET** (PE con cabecera CLR) se detectan y se les lee la
  **estructura** de forma nativa (metadatos ECMA-335, sin .NET instalado):
  espacios de nombres, clases, campos y métodos (con `static`), estilo `ildasm`.
  Muy útil para la lógica de juegos Unity (`Assembly-CSharp.dll`). Además del
  análisis PE habitual. Disponible con `--listar-codigo`/`--decompilar` y en la
  app.
- **Cuerpo CIL desensamblado** (fase 2): además de la estructura, se desensambla
  el bytecode CIL de cada método (opcodes + operandos, estilo ildasm), con los
  **`ldstr` resueltos a su literal** del heap `#US`. (El pseudo-C# con control de
  flujo y la resolución de tokens de llamada a nombres quedan para más adelante.)
- **Robustez**: los lectores nativos (.NET, Lua, IL2CPP) se endurecieron contra
  archivos malformados (lecturas acotadas, tope de anidamiento) para no provocar
  pánicos con entrada no confiable.

### Añadido — decompilador de shaders (SPIR-V → WGSL)
- **Shaders SPIR-V** (Vulkan/OpenGL/WebGPU) se detectan por contenido y se
  decompilan a **WGSL legible** de forma nativa (con naga, ya incluido). Sigue el
  análisis por capas, con `--decompilar`/`--listar-codigo` y en la app.

### Añadido — motor 100 % nativo
- **Contenedores sin herramientas externas**: 7z (incluido AES y cabeceras
  cifradas), RAR v2–v5 (cifrados y sólidos), CAB, MSI/MSP y cualquier archivo
  compuesto OLE (Office 97-2003, thumbs.db…), y CHD de MAME (las pistas de
  datos de CD pasan a ISO). Prueban las contraseñas del módulo de Claves.
- **Decompilador Java nativo** a pseudo-fuente legible: nombres reales de
  variables, `if/else`, `while`, `? :`, lambdas en línea, concatenación de
  cadenas, `new`, arrays inicializados e imports. Además, listado tipo
  `javap -c -p` sin JDK.
- **Decompilador Python nativo** para `.pyc` de 3.6 a 3.14: clases,
  decoradores, comprensiones, `try/except/finally`, comparaciones encadenadas,
  f-strings, `async/await`, `and/or`. Desensamblado exacto (verificado contra
  `dis` en las 7 versiones).
- **Android DEX nativo**: clases, campos, métodos y bytecode Dalvik con
  cadenas, tipos y miembros resueltos.
- **WebAssembly → WAT** nativo.
- **Desensamblado ARM64, ARM/Thumb y MIPS** (además de x86/x64), con destinos
  de salto y símbolos; cabeceras ELF completas (segmentos, sección dinámica,
  reubicaciones, build-id). Ya no hacen falta `readelf` ni `objdump`.
- Nuevas opciones: `--decompilar ARCHIVO` y `--listar-codigo ARCHIVO`.
- Puente MCP: nueva herramienta `capas_decompile_file` (Studio).
- Herramientas: lo cubierto por el motor nativo aparece como **INTEGRADO**;
  solo Ghidra, RetDec, radare2 y wasm-decompile quedan como opcionales.

### Cambiado
- Las herramientas externas pasan a ser **respaldo opcional**: CAPAS intenta
  primero la vía nativa y solo recurre a ellas si están instaladas y la nativa
  no puede.

## [0.1.2] — 2026-11-26

### Añadido
- **Motores con un clic.** En la vista de Herramientas, cada subsistema
  externo ausente (7-Zip, jadx, radare2, CFR, pycdc, Ghidra…) muestra un
  botón para instalarlo: en Windows lanza `winget` con el id del paquete, y
  en el resto abre la página oficial de descarga. Botón **Rescan** para
  volver a detectar sin reiniciar y contador «activas/total».
- **Puente MCP para IA (Studio).** Servidor MCP por `stdio` (`capas --mcp`)
  con las herramientas `capas_analyze_file`, `capas_list_formats` e
  `capas_inspect_output`. Se activa y configura desde Ajustes para Claude
  Desktop, un modelo local (Ollama) o la nube. Gated a edición Studio.
- **Autoactualización dentro de la app.** Cuando hay una versión nueva en
  GitHub Releases aparece un aviso (o desde Ajustes); al aceptar, el
  programa se cierra, se reemplaza solo y se vuelve a abrir.
- **Aviso de 7-Zip** en la vista de Formatos cuando falta, con botón de
  instalación directa.

### Corregido
- **Archivos protegidos con contraseña** (RAR/7z/CAB/ISO): se prueba la
  contraseña indicada y las habituales, con tope de intentos, en lugar de
  descartar el archivo. No rompe cifrado fuerte.
- Los archivos de entrada de nivel superior ya no se descartaban por el
  límite de tamaño por bloque.
- En Windows se detecta 7-Zip en `Program Files` aunque no esté en el PATH,
  y también junto al propio ejecutable (uso portable).

## [0.1.1] — 2026-11

### Añadido
- Rebranding completo de la interfaz: barra lateral, tarjetas, tres paneles,
  tipografía Inter y paleta índigo; tema «Serio» por defecto.
- Vistas de Explorar, Comparar (Pro), Formatos y Ajustes.

## [0.1.0]

### Añadido
- Primera versión: motor de análisis por capas, detección por contenido de
  cientos de formatos, extracción recursiva, índice SQLite, auditoría de
  packs y mods, módulo de claves e informes. Núcleo gratuito; Pro y Studio
  por licencia firmada (Ed25519) sin conexión.

[0.1.6]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.6
[0.1.5]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.5
[0.1.3]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.3
[0.1.2]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.2
[0.1.1]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.1
[0.1.0]: https://github.com/AngelazoGit/capas/releases/tag/v0.1.0
