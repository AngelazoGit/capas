# capas — desmonta cualquier archivo, capa a capa

**por @angelazo**

> 🇬🇧 English: [README.md](README.md) · [capas.dev/es](https://capas.dev/es/)

[![Download](https://img.shields.io/badge/⬇_Descargar_para_Windows-capas.exe-6d5cf5?style=for-the-badge)](https://capas.dev/capas.exe) [![Release](https://img.shields.io/github/v/release/AngelazoGit/capas?style=for-the-badge&color=6d5cf5)](https://github.com/AngelazoGit/capas/releases/latest) [![License](https://img.shields.io/badge/license-MIT-6d5cf5?style=for-the-badge)](LICENSE) [![Rust](https://img.shields.io/badge/Rust-2024-6d5cf5?style=for-the-badge)](Cargo.toml)

**[⬇ Descargar `capas.exe`](https://capas.dev/capas.exe)** — un solo archivo portable, sin instalar y sin cuenta. Si CAPAS te resulta útil, una ⭐ ayuda a que otros lo encuentren.

> **Mira lo que hay de verdad dentro de un archivo.** Suéltale un comprimido, un
> ejecutable, un mod de un juego o un binario misterioso y capas lo abre capa a
> capa: descomprime, decompila, extrae ficheros escondidos y te dice, con pruebas,
> qué es cada pieza. Rápido, sin conexión y **nunca ejecuta** lo que analiza.

![capas en funcionamiento](docs/capas_demo.gif)

![vista de análisis de capas](docs/capas-app.png)

**Nuevo en la 0.1.7** — lee los **metadatos** ocultos de fotos, PDF, documentos de Office
y MP3 (ubicación GPS, autor, nº de serie de la cámara…), guarda una **copia limpia** sin
ellos, **previsualiza** imágenes, hojas de cálculo y documentos dentro de la app, y
reempaqueta cualquier contenedor como ZIP. [Historial completo](CHANGELOG.md).

**Gratis y completo.** Todo el motor de análisis es gratuito: 729 formatos de
todas las plataformas, extracción por capas en paralelo, niveles de confianza,
relaciones de familia, un índice SQLite consultable e informes completos. Las ediciones
de pago **Pro/Studio** añaden el desempaquetado de bundles de motor y herramientas de
equipo/automatización, pero nunca te chocas con un muro solo por querer entender un archivo.

- 🧅 **Capa a capa**: extracción y decompilación en paralelo en todos los núcleos
- 🔬 **Detección por contenido** de **729 formatos** en 11 categorías (Windows, macOS, Linux, Android/iOS, consolas), no solo por extensión
- 🧩 **Decompiladores propios**: Java, Python `.pyc`, .NET/C# (CIL), Lua 5.4, Android DEX, WebAssembly, shaders SPIR-V, metadatos de Unity IL2CPP — y desensamblado x86/ARM/MIPS
- 🔑 **Escáner de secretos**: claves API, claves privadas, JWT y contraseñas incrustadas, siempre censuradas
- 🕵️ **Metadatos**: EXIF/GPS, autor, software y fechas de fotos, PDF, Office y MP3 — y una copia limpia sin ellos
- 👁️ **Vista previa integrada** de imágenes, hojas de cálculo y texto de Word/PowerPoint/PDF, y búsqueda global en todas las capas
- 🏷️ **Niveles de confianza** (Confirmado / Compatible / Probable / Desconocido) con la evidencia de cada decisión
- 🔗 **Relaciones de familia** + **índice SQLite** que puedes consultar y comparar entre versiones
- 🛡️ **Auditoría de paquetes** (APROBADO / CUARENTENA / RECHAZADO) para asset packs y mods, antes de que un servidor los cargue
- 🎮 **Desempaquetado de bundles** de motor (Unity, Godot) — *Pro*
- 🖥️ **Interfaz gráfica + consola**, `.exe` portable de Windows, **inglés, español, chino, ruso y portugués**, cinco máscaras
- 🧭 **Interfaz de producto**: barra lateral (Inicio · Análisis · Explorador · Comparar · Formatos · Herramientas · Ajustes), tarjetas de estado, análisis en tres paneles (árbol de capas · tabla de contenido · ficha del bloque) y análisis recientes
- 🤖 **Puente MCP** (`capas --mcp`): deja que una IA local o en la nube (Claude Desktop, Ollama, clientes con OpenAI) use el análisis de CAPAS como herramientas — CAPAS sigue sin conexión — *Studio*. Ver [MCP.md](MCP.md)

Desmonta y decompila archivos **capa a capa** usando los recursos del ordenador:
todos los núcleos de la CPU y un límite de memoria ajustado a la RAM libre.
**Todo el motor va integrado**: RAR, 7z, CAB, ISO, CHD y MSI, Java, `.pyc` de Python,
DEX de Android, WebAssembly y binarios x86/ARM/MIPS **no necesitan instalar nada**.
Los motores pesados (Ghidra, RetDec, radare2…) se conectan opcionalmente, con un clic.

```
prueba.tar.gz  (GZIP)
└─ prueba.tar  (TAR)
   └─ interno.zip  (ZIP)
      ├─ app.jar (ZIP) ─ Hola.class ─> listado + Java decompilado (integrado)
      ├─ hola (ELF x86-64 / ARM64) ─> cabeceras, símbolos, desensamblado (integrado), Ghidra...
      ├─ autoextraible (ELF) ─ tallado_0x3e78.zip ─ h.c      ← zip escondido tras el binario
      └─ instalar.sh (texto) ─ base64_0x13.gz ─ secreto.txt   ← payload en base64
```

## Cómo funciona

Cada archivo es un **bloque**. Para cada bloque, `capas`:

1. **Identifica** el formato por su contenido (números mágicos), no por la extensión.
2. **Analiza / decompila** según lo que sea: desensambla los ejecutables, saca sus
   cabeceras y símbolos, descompila bytecode, extrae los textos y mide la entropía.
3. **Extrae la siguiente capa**: descomprime, abre el contenedor, talla archivos
   incrustados por firma… y obtiene los bloques hijo.
4. **Repite** con cada hijo, en **paralelo** sobre todos los núcleos, hasta que no
   quedan más capas o se alcanza la profundidad máxima.

El tamaño máximo de cada bloque en memoria se ajusta a la **RAM libre** y al número
de hilos. Los bloques con el mismo contenido (SHA-256) se analizan una sola vez, y
hay límites por bloque y totales para frenar las bombas de descompresión.

Al terminar, el **módulo de clasificación** agrupa todos los archivos finales por
categoría y el **módulo de claves** habrá abierto, por el camino, los ZIP
protegidos cuya contraseña estuviera entre las candidatas.

![pantalla de inicio: selección, accesos y análisis recientes](docs/capas-home.png)

## Windows: `.exe` portable

`capas.exe` (x64) es **portable**: un único archivo, sin instalación ni DLLs
externas (solo usa las de Windows).

**Descarga directa:** [capas.dev/capas.exe](https://capas.dev/capas.exe)

Descárgalo y:

- **doble clic** → abre la interfaz gráfica;
- desde `cmd`/PowerShell → `capas.exe archivo.zip` funciona en consola.

Al ejecutarlo, Windows SmartScreen puede avisar de que es de un autor desconocido
(el ejecutable no está firmado con certificado): *Más información → Ejecutar de todas formas*.

## Compilar

```bash
cargo build --release
```

El ejecutable queda en `target/release/capas` (en Windows `capas.exe`). Es un único
programa: con interfaz gráfica y con modo consola.

En Linux, la interfaz necesita las bibliotecas de escritorio habituales
(`libxkbcommon-x11`, OpenGL); cualquier escritorio las trae.

Para generar el `.exe` desde Linux (compilación cruzada, un solo archivo portable):

```bash
rustup target add x86_64-pc-windows-gnu
sudo apt-get install -y gcc-mingw-w64-x86-64
cargo build --release --target x86_64-pc-windows-gnu
```

## Interfaz gráfica

```bash
./target/release/capas
```

```bash
./target/release/capas --gui archivo.zip
```

El primero abre la ventana vacía; el segundo la abre y empieza a analizar `archivo.zip`.

- **Muestras**: arrastra archivos o carpetas a la ventana (o usa *+ ARCHIVOS* / *+ CARPETA*) y pulsa **▶ INICIAR DESCOMPOSICIÓN**. *■ ABORTAR* lo detiene.
- **01 Núcleos**: un hexágono por núcleo; se encienden en verde mientras trabajan.
- **02 Memoria** y **03 Subsistemas externos**: RAM libre, límite por bloque y qué decompiladores se han encontrado.
- **04 Parámetros**: hilos, profundidad, timeout, búsqueda de archivos incrustados.
- **A Clasificación**: el último formato detectado, en grande.
- **B Profundidad**: cuántos bloques hay en cada capa.
- **C Rendimiento**: bloques por segundo en tiempo real.
- **E Árbol de estratos** y **F Ficha**: navega por las capas; pulsa un resultado (desensamblado, cabeceras, javap…) para verlo en el **visor** con resaltado.
- **Registro**: todo lo que ocurre, con marca de tiempo.

![vista de análisis: árbol de capas, tabla de contenido y ficha del bloque](docs/capas-app.png)

## Modo consola

```bash
./target/release/capas archivo1 archivo2 carpeta/ -s salida
```

Con archivos como argumentos (y sin `--gui`) funciona en la terminal.

```bash
./target/release/capas --recursos
```

`--recursos` muestra CPU, RAM y qué herramientas externas se han encontrado.

Opciones principales: `-j` hilos, `-p` profundidad máxima, `-t` timeout por
herramienta, `--max-archivo-mb`, `--max-total-mb`, `--sin-tallado`,
`--sin-externas`, `--max-instrucciones`.

## Qué hace en cada capa

| Formato | Interno (Rust) | Externo si está instalado |
|---|---|---|
| gzip, bzip2, xz, lzma, zlib, zip/jar/apk/docx, tar, ar/.deb, Mach-O fat | extracción | — |
| 7z (incl. AES y cabeceras cifradas), RAR v2–v5 (incl. cifrado/sólido), CAB | extracción; prueba tus contraseñas del módulo de Claves | `7z` (solo respaldo) |
| Cifrado de ZIP | detecta **ZipCrypto** vs **AES**; ZipCrypto se recupera SIN la contraseña por ataque de texto plano conocido (`--texto-plano`, un archivo STORED conocido); AES solo con la contraseña | — |
| MSI / MSP / Office 97-2003 / cualquier archivo compuesto OLE | todos los flujos, nombres MSI decodificados; los CAB incrustados siguen a la siguiente capa | — |
| CHD (MAME) | decodifica imágenes CD/DVD/HDD; las pistas de datos de CD pasan a ISO | `chdman` (solo respaldo) |
| PDF | extrae y descomprime los flujos | — |
| ELF / PE / Mach-O | cabeceras, segmentos, sección dinámica, reubicaciones, build-id, importaciones, símbolos; desensamblado **x86/x64, ARM64, ARM/Thumb y MIPS** con etiquetas y destinos de salto | `objdump` (otras arquitecturas), `r2`, `retdec-decompiler`, Ghidra (`analyzeHeadless` o `GHIDRA_HOME`) → C |
| Clase Java | listado tipo `javap -c -p` **y decompilador nativo** a Java legible (nombres reales, `if/else`, bucles, lambdas, concatenación, ternarios) | `cfr`, `procyon` (salida recompilable) |
| DEX | clases, campos, métodos y bytecode Dalvik con cadenas/tipos/miembros resueltos | `jadx` (fuente Java completa) |
| .pyc (Python **3.6 – 3.14**) | desensamblado exacto (igual que `dis`) **y decompilador nativo**: clases, decoradores, comprensiones, `try/except/finally`, comparaciones encadenadas, f-strings, `async` | `pycdc`, `decompyle3`, `uncompyle6` |
| WebAssembly | binario → texto WAT | `wasm-decompile` |
| Texto/scripts | detecta cargas base64 embebidas | — |
| Audio/vídeo/fuentes/BD | OGG, WAV, MP3, FLAC, MP4, WebM, AVI, SQLite, TTF/OTF/WOFF… por contenido | — |
| Cualquier binario | cadenas ASCII/UTF-16, entropía y búsqueda de archivos incrustados por firma | — |

Lo que no se reconoce por contenido se recoge en **`desconocidos.txt`**: agrupa los
archivos por sus bytes mágicos y extensión, para poder ampliar la detección con los
formatos propios que aparezcan.

## Informe de plugins / código activo

Siempre que aparece **código** (ELF/PE/Mach-O o bytecode Java/DEX/.pyc/WASM), capas
escribe **`plugins.md`**: una lista consolidada de cada plugin/librería con sus
**funciones** y las **APIs que importa**, resaltando las **capacidades sensibles**:
red, ficheros, procesos, registro/persistencia y cripto. Así ves de un vistazo "qué
hace y qué toca" cada plugin, sin abrir carpeta por carpeta.

Combinado con la vigilancia de caché del cliente (`--solo-informe`), un plugin que un
servidor deje en tu caché queda capturado, clasificado como ejecutable, marcado por la
auditoría como código activo (→ cuarentena) y con sus funciones en `plugins.md`.
**capas no ejecuta el código**: es detección y análisis, no bloqueo.

## Módulo de clasificación

Al terminar, `capas` decide la **categoría** de cada archivo (por su contenido y su
extensión) y reúne una copia de todos en `extraidos/<categoria>/`, con un informe
`clasificacion.md`. Así tienes juntas todas las imágenes, los ejecutables, los
recursos de juego (`.blocky`, `.dds`, `.pak`, `.nbt`…), el código fuente, etc.

Categorías: imágenes, audio, vídeo, ejecutables, bytecode, código fuente,
documentos, comprimidos, recursos de juego / 3D, datos, texto y desconocidos.

Se desactiva con `--sin-clasificar`.

### Agrupar recursos relacionados

Los archivos que comparten nombre base en la misma carpeta (un `mundo.blocky` y su
`mundo.png`, su `mundo.json`…) son un mismo recurso repartido en varios archivos.
Con `--agrupar`, capas los junta en **un `.zip` por conjunto** en
`extraidos/conjuntos/<nombre>.zip`, y lista los conjuntos en `conjuntos.md`.

```bash
./target/release/capas pack.zip --agrupar -s salida
```

### Reconstruir paquetes (que vuelvan a funcionar)

`--reconstruir` rearma cada paquete con su **estructura de carpetas original** en
`extraidos/reconstruido/<paquete>/` y en un **`.zip` cargable**, usando los bytes ya
extraídos. Así cada archivo vuelve a encontrar sus dependencias por su ruta; si el
paquete venía **con contraseña**, el reconstruido sale ya descifrado y se abre sin
clave.

```bash
./target/release/capas pack.zip --reconstruir -s salida
```

Nota honesta: esto restaura la **estructura** (co-locación y rutas), que es lo que
hace que un pack cargue. No interpreta las referencias internas propias de cada
formato (eso es específico de cada juego); para esos casos, dime el formato.

## Módulo de claves (ZIP protegidos)

Para archivos **que tengas derecho a abrir** (tus propios ZIP con la contraseña
olvidada, retos CTF, análisis forense autorizado). Cuando `capas` encuentra un ZIP
cifrado, prueba las contraseñas candidatas; si acierta, lo abre y sigue pelándolo.

```bash
./target/release/capas paquete.zip --clave "mi clave"      # una o varias (--clave a --clave b)
```

```bash
./target/release/capas paquete.zip --comunes               # lista de contraseñas habituales
```

```bash
./target/release/capas paquete.zip --diccionario lista.txt # una contraseña por línea
```

```bash
./target/release/capas paquete.zip --fuerza-bruta d --fuerza-long 6   # solo dígitos, hasta 6
```

Soporta ZipCrypto clásico y AES. Alfabetos de fuerza bruta: `d` dígitos, `l`
minúsculas, `a` alfanumérico, `A` completo con mayúsculas, o los caracteres que
escribas. La prueba de cada contraseña se reparte entre todos los núcleos y hay un
tope de intentos (`--max-intentos`). No descifra AES con contraseña fuerte: solo
la encuentra si está entre las que se prueban. En la interfaz está en el panel
**05 CLAVES**.

![herramientas: subsistemas, parámetros y claves](docs/capas-tools.png)

## Módulo de auditoría (asset packs / mods)

Revisión **defensiva** de paquetes (asset packs, mods…) **antes de activarlos**:
sobre el árbol ya extraído —sin ejecutar nada— aplica reglas y da un veredicto por
paquete: **APROBADO**, **CUARENTENA** o **RECHAZADO**.

```bash
./target/release/capas pack1.zip pack2.zip --auditar -s revision
```

Reglas (alineadas con la guía de captura y auditoría de assets):

- **Rutas de escape** (zip-slip): `../`, rutas absolutas o `C:\…` → RECHAZADO.
- **Manifest** `manifest.json` ausente o no válido → RECHAZADO; si falta algún
  campo recomendado (Group, Name, Version, Authors, Dependencies…) se avisa.
- **Código activo / librerías nativas** (`.exe .dll .so .jar .class .bat .ps1`…) o
  ejecutables detectados por contenido → CUARENTENA.
- **Allowlist** de extensiones de recursos (`.json .png .ogg .model .animation`…);
  lo que queda fuera → CUARENTENA (revisar).
- Calcula SHA-256 (ya lo hacía) y escribe `auditoria.md` / `auditoria.json`.

En la interfaz es el panel **H AUDITORÍA DE PAQUETES** y se activa con la casilla
*AUDITAR PAQUETES*. Recuerda: un hash demuestra identidad, no inocencia; analiza los
paquetes en cuarentena con antivirus/sandbox y mantén el software actualizado.

![formatos compatibles: 729 extensiones en 11 categorías](docs/capas-formats.png)

### Modo vigilancia (puerta antes de la carga del servidor)

Para que **ningún pack llegue al servidor sin auditar**, capas puede vigilar una
carpeta y encaminar solo cada pack que aparece. La interceptación se hace
**controlando la carpeta de la que el servidor carga los mods**, no tocando la red
ni el TLS:

```
fuente no confiable ─▶ incoming/ ─▶ [capas audita] ─▶ approved/ (= Mods del servidor)
                                            └────────▶ quarantine/  (rechazados / a revisar)
```

```bash
./target/release/capas --vigilar /ruta/incoming \
    --aprobados /ruta/servidor/Mods \
    --cuarentena /ruta/quarantine \
    --reportes  /ruta/reports
```

Observa `incoming/`; cuando un pack termina de escribirse lo audita y lo mueve:
**APROBADO → `approved/`** (la carpeta de Mods), **lo demás → `quarantine/`**, con
el informe por pack en `reports/`. El servidor solo carga de `approved/` y el único
que escribe ahí es capas, así que la auditoría es obligatoria por diseño. Corre en
bucle (Ctrl-C para parar); `--intervalo` ajusta el sondeo. Si no indicas las
carpetas, se crean junto a `incoming/`.

> Interceptar por red/TLS o falsificar la carga **no** es el enfoque: hazlo sobre
> archivos que controlas, en la carpeta de la que el servidor lee, antes de activarlos.

### Vigilancia de caché del cliente (solo informe)

Si eres el **cliente** y un servidor te escribe archivos en tu **caché**, no puedes
moverlos ni borrarlos (el juego los necesita) ni bloquearlos antes de que se
carguen sin enganchar el cliente. Lo que sí puedes es **detectarlos**: capas vigila
la carpeta de caché (recursivo), y de cada archivo nuevo **audita y clasifica una
copia sin tocar el original**, avisándote del veredicto y de lo peligroso.

```bash
./target/release/capas --vigilar "/ruta/a/la/cache" --solo-informe
```

No mueve ni borra nada; los informes van a una carpeta `reports/` **fuera** de la
caché. Es **detección, no bloqueo previo**: el cliente puede haber cargado ya el
archivo cuando lo ves, pero te queda el aviso, la clasificación y una copia en
`reports/` para decidir (desconectar, borrar, revisar en sandbox). No toca la red
ni el cliente.

### Localizar la caché de una aplicación

¿No sabes dónde deja la caché una app? capas la busca por ti (solo mira el sistema
de archivos; no engancha el proceso ni la red):

```bash
# por nombre, en las carpetas de caché estándar del sistema
./target/release/capas --localizar-cache "MiJuego"

# observando: arranca la app y mira qué carpeta escribe de verdad (lo más fiable)
./target/release/capas --localizar-cache "MiJuego" --observar 15

# además, pistas de ruta dentro del propio ejecutable
./target/release/capas --localizar-cache "MiJuego" --exe "C:\\Juego\\juego.exe"
```

Busca en AppData/LocalLow/Temp (Windows), `~/.cache` · `~/.local/share` (Linux) o
`~/Library/Caches` (macOS). Con `--observar N` arrancas la app y capas detecta qué
carpeta recibe archivos nuevos en esos N segundos —esa es la caché, coincida o no
el nombre— y te da directamente el comando para vigilarla con `--solo-informe`.

## Salida

```
salida/
  informe.md         árbol de capas legible
  informe.json       el mismo árbol, para procesar
  clasificacion.md   archivos agrupados por categoría
  clasificacion.json
  desconocidos.txt   magic + extensión de lo no reconocido (para ampliar la detección)
  plugins.md         código activo con sus funciones y APIs (si hay ejecutables/bytecode)
  plugins.json
  conjuntos.md       recursos agrupados por nombre base (con --agrupar)
  auditoria.md       veredicto por paquete (con --auditar)
  auditoria.json
  extraidos/conjuntos/<nombre>.zip     cada conjunto de recursos junto (con --agrupar)
  extraidos/reconstruido/<pack>/ y .zip  paquete rearmado y cargable (con --reconstruir)
  extraidos/<categoria>/   una copia de cada archivo final, por categoría
  <archivo>/
    analisis/     cabeceras.txt, desensamblado.asm, objdump.asm, javap.txt, cadenas.txt...
    capas/<hijo>/ el archivo extraído + su propio analisis/ y capas/ (recursivo)
```

## Ediciones (Core / Pro / Studio)

capas es **gratis y, por sí solo, completo**: todo el motor de análisis —extracción
capa a capa (ahora también **Zstandard** y **LZ4**), detección de **729 formatos
de todas las plataformas**, clasificación, niveles de confianza, relaciones de familia,
índice SQLite, todos los informes, la auditoría de paquetes, el módulo de claves y las
herramientas de vigilancia/localización de caché— es **Core, y gratuito**. Las ediciones
de pago añaden funciones operativas y de automatización para equipos y pipelines; se
eligen con `--edicion` (o la variable `CAPAS_EDICION`) y, en un lanzamiento, se activan
con una clave de licencia firmada. La edición mínima de cada función es una constante de
una línea, así que mover una función de plan es trivial.

| Edición | Qué incluye |
|---|---|
| **Core** — gratis | El analizador completo: extracción (zip/gzip/bzip2/xz/lzma/zstd/lz4/tar/7z/rar…), detección por contenido de 729 formatos, clasificación, **niveles de confianza**, **relaciones de familia**, **índice SQLite**, todos los informes, **auditoría de paquetes**, **módulo de claves**, **informe de plugins/código activo** y las herramientas de **vigilancia/localización** de caché. |
| **Pro** | **`--desempaquetar`** (abre bundles de motor Unity/Godot), **`--politica`** (política operativa PERMITIR/ADVERTIR/REVISAR/BLOQUEAR → `politica.md`), **`--comparar base.db`** (diff entre dos índices → `comparacion.md`). |
| **Studio** | Todo lo de Pro, más **`--ci`** (CI/CD: línea de máquina en stdout + código de salida 0/1/2/3) **`--api <puerto>`** (REST local de solo lectura) y **`--mcp`** (puente MCP para IA: Claude Desktop, Ollama, clientes con OpenAI — ver [MCP.md](MCP.md)). |

```bash
capas bundle.unity3d --desempaquetar --edicion pro -s salida   # abre un bundle de Unity
capas mod.zip --politica --edicion pro -s salida               # veredicto → acción
capas v2.zip --indice v2.db --comparar v1.db --edicion pro -s salida
capas mod.zip --ci --edicion studio -s salida                  # código de salida para pipelines
capas --api 8080 --indice capas.db --edicion studio            # sirve el índice
```

## Seguridad

- Las rutas de los archivos extraídos se sanean (sin `..` ni rutas absolutas).
- Límite por bloque y total de extracción contra bombas de descompresión.
- Los contenidos duplicados (mismo SHA-256) se analizan una sola vez.
- Los archivos analizados **nunca se ejecutan**; las herramientas externas tienen timeout.
- El módulo de claves es para archivos que tengas derecho a abrir (contraseñas
  propias olvidadas, CTF, forense autorizado). Trabaja sobre un único archivo que
  tú le das; tiene un tope de intentos y no descifra cifrado fuerte por fuerza bruta.

## Autor

Creado por **@angelazo**. La firma aparece en la ventana, en `capas --help`
y al final de cada `informe.md`. Licencia MIT (ver `LICENSE`).

La interfaz es un diseño de producto original y moderno: tema oscuro índigo con
barra lateral, tarjetas de estado y análisis en tres paneles (más una máscara clara
"Limpio"). No usa logotipos, nombres ni recursos de ninguna obra existente.
