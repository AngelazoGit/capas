# SEO de RecoverAnything en capas.dev

Qué buscamos, qué páginas lo cubren y cómo se genera. Las páginas son SALIDA de los
generadores (ver `LEEME.md`): no se editan a mano.

> Metodología y límites: sin herramientas de pago ni datos de volumen. Las
> intenciones y formulaciones salen del conocimiento general del autor del texto y
> de cómo suele buscar la gente; **no hay cifras de búsquedas medidas**. Cuando
> exista Search Console (ver al final), los datos reales mandan sobre esta lista.

## 1. Intenciones de búsqueda

### Español (España y Latinoamérica)

| Intención | Formulaciones típicas | Página que la cubre |
|---|---|---|
| Recuperar lo borrado (genérica) | recuperar archivos borrados, programa para recuperar archivos borrados (gratis), recuperar archivos eliminados, cómo recuperar archivos borrados permanentemente | Principal `/es/recoveranything/` |
| Fotos | recuperar fotos borradas, recuperar fotos borradas del móvil / de la tarjeta SD / del ordenador, recuperar fotos eliminadas | Guía fotos |
| USB / SD formateado | recuperar archivos de un USB formateado, recuperar tarjeta SD formateada, recuperar pendrive formateado, recuperar fotos de tarjeta SD | Guía USB/SD |
| Disco pide formatear / RAW | el disco pide formatear, «debe formatear el disco antes de usarlo», disco duro RAW, disco duro no reconocido, recuperar disco duro RAW sin formatear | Guía RAW |
| Papelera | recuperar archivos de la papelera vaciada, recuperar archivos borrados de la papelera de reciclaje, recuperar archivos borrados con Shift+Supr | Guía papelera |
| Por sistema | recuperar archivos borrados Windows 10 / Windows 11, recuperar archivos borrados Mac, recuperar archivos borrados Linux | Guías Windows y Mac (Linux: pendiente, ver plan) |
| Alternativas | alternativa a PhotoRec, alternativa a Recuva, alternativa a Disk Drill / EaseUS | Comparativa PhotoRec (solo lo medido) |
| Técnicos | tallado de archivos (file carving), recuperar particiones perdidas, imagen de disco ddrescue, recuperar NTFS/APFS/ext4 | Principal (secciones de formatos y límites) |

### Inglés

| Intención | Formulaciones típicas | Página |
|---|---|---|
| Genérica | recover deleted files, data recovery software (free), file recovery software, undelete files, how to recover deleted files | Principal `/recoveranything/` |
| Fotos | recover deleted photos, recover deleted photos from SD card / phone | Guide photos |
| USB / SD | recover files from formatted USB, recover formatted SD card, recover formatted flash drive | Guide USB/SD |
| RAW / format prompt | you need to format the disk before you can use it, RAW drive recovery, disk asks to be formatted | Guide RAW |
| Recycle bin | recover emptied recycle bin, recover files after emptying recycle bin, recover permanently deleted files | Guide recycle bin |
| OS | recover deleted files windows 10 / 11, recover deleted files mac, mac trash recovery | Guides Windows, Mac |
| Alternatives | PhotoRec alternative, Recuva alternative, Disk Drill alternative | PhotoRec comparison |

Cada consulta tiene una **pareja de página por idioma**, con hreflang recíproco.
Las formulaciones largas («cómo…», «¿se pueden…?») se cubren con H2/H3 y con las
preguntas de FAQ, que reproducen cómo pregunta la gente.

### Reglas de honestidad (no negociables)

- Nada de «100 % garantizado», «el mejor» ni «recupera todo». Cada página dice sus
  límites (SSD con TRIM, datos sobrescritos, formateo completo en Windows, móviles
  cifrados, SSD internos de Mac con T2/Apple silicon).
- **Comparativas**: solo lo que podemos respaldar. Hoy, solo la evaluación publicada
  contra PhotoRec 7.1 (`docs/evaluacion.md` del programa: Digital Corpora y NIST CFReDS),
  con dónde gana PhotoRec y que está medida por el autor con imágenes pequeñas.
  No se hace ninguna afirmación sobre Recuva, Disk Drill, EaseUS ni otras: la página
  lo dice expresamente. Se nombran solo en sentido descriptivo («no los hemos comparado»).
- En modo «muy pronto» (`DESCARGAS_ACTIVAS=false`) ninguna página dice que se pueda
  descargar; los pasos «con RecoverAnything» llevan un aviso encima y el CTA es
  «Avísame». El JSON-LD no incluye `offers` hasta que se active la descarga.
- Sin `aggregateRating` ni reseñas inventadas.

## 2. Objetivo por página, título y descripción

Longitudes entre paréntesis (caracteres). Títulos ~50-60, descripciones ~145-160.

| Página | Keyword principal (ES / EN) | Título |
|---|---|---|
| Principal (ES) `/es/recoveranything/` | recuperar archivos borrados | Recuperar archivos borrados, sin conexión \| RecoverAnything (59) |
| Principal (EN) `/recoveranything/` | recover deleted files | Recover Deleted Files: Offline & Read-Only \| RecoverAnything (60) |

Descripción principal ES (modo «muy pronto», 161): «Recupera archivos borrados, fotos y datos
de un USB o tarjeta SD formateada en Windows, macOS y Linux. Sin conexión y en solo lectura.
Versión gratis muy pronto.» Con las descargas activas cambia a «Gratis para uso personal, sin
conexión y sin escribir en tu disco» (atributos `data-desc-soon` / `data-es-desc-soon`). EN: ver
la página.

Guías (cada una en ES y EN; el índice `/es/recoveranything/guias/` y `/recoveranything/guides/`
agrupa todas):

| Keyword (ES / EN) | URL (ES / EN) | Título ES / EN (caracteres) | Descripción (ES / EN) |
|---|---|---|---|
| recuperar fotos borradas / recover deleted photos | /es/recoveranything/guias/recuperar-fotos-borradas/ <br> /recoveranything/guides/recover-deleted-photos/ | Recuperar fotos borradas: guía paso a paso | RecoverAnything (60) <br> Recover Deleted Photos: Step-by-Step Guide | RecoverAnything (60) | 149 / 160 |
| recuperar archivos usb / tarjeta sd formateada / recover formatted sd card / usb | /es/recoveranything/guias/recuperar-usb-o-tarjeta-sd-formateada/ <br> /recoveranything/guides/recover-formatted-usb-or-sd-card/ | Recuperar archivos de un USB o tarjeta SD formateada (52) <br> Recover Files from a Formatted USB or SD Card (45) | 161 / 161 |
| disco pide formatear / raw / disk asks to be formatted raw | /es/recoveranything/guias/disco-pide-formatear-raw/ <br> /recoveranything/guides/disk-asks-to-format-raw/ | Windows pide formatear el disco o USB: qué hacer (RAW) (54) <br> Windows Asks to Format the Disk or USB (RAW): What to Do (56) | 144 / 156 |
| recuperar papelera vaciada / recover emptied recycle bin | /es/recoveranything/guias/recuperar-papelera-vaciada/ <br> /recoveranything/guides/recover-emptied-recycle-bin/ | Recuperar archivos de la papelera vaciada (Windows y Mac) (57) <br> Recover Files After Emptying the Recycle Bin (Windows, Mac) (59) | 158 / 159 |
| recuperar archivos borrados windows / recover deleted files windows 10/11 | /es/recoveranything/guias/recuperar-archivos-borrados-windows/ <br> /recoveranything/guides/recover-deleted-files-windows/ | Recuperar archivos borrados en Windows 10 y 11: guía (52) <br> Recover Deleted Files on Windows 10 and 11: Guide (49) | 154 / 159 |
| recuperar archivos borrados mac / recover deleted files mac | /es/recoveranything/guias/recuperar-archivos-borrados-mac/ <br> /recoveranything/guides/recover-deleted-files-mac/ | Recuperar archivos borrados en Mac: Time Machine y más (54) <br> Recover Deleted Files on Mac: Time Machine and More (51) | 160 / 148 |
| alternativa a photorec / photorec alternative | /es/recoveranything/guias/alternativa-a-photorec/ <br> /recoveranything/guides/photorec-alternative/ | Alternativa a PhotoRec: comparativa con datos públicos (54) <br> PhotoRec Alternative: Comparison on Public Forensic Images (58) | 152 / 147 |
Índice de guías: «Guías para recuperar archivos borrados, fotos y discos» / «Guides to Recover
Deleted Files, Photos and Disks».

URLs: las guías en español van bajo `/es/` (convención del sitio: `/x/` en inglés y `/es/x/`
en español), con slug en español; las inglesas con slug en inglés. Todas con barra final y
canonical absoluto `https://capas.dev/...`.

## 3. Plan de contenido

Hecho (esta rama): principal reescrita (H1 en palabras llanas, primer párrafo que responde
a la pregunta, H2 que imitan búsquedas reales, FAQ ampliada con papelera, SD formateada,
SSD y sistemas), 6 guías + 1 comparativa + índice por idioma, enlaces internos entre guías
y de vuelta a la principal, sección «¿Qué le ha pasado a tus archivos?» en la principal,
enlace «Guías» en el menú (escritorio) y en el pie de todas las páginas.

Pendiente, por orden de valor:

1. **Linux** (`recuperar-archivos-borrados-linux`): ext4/XFS/Btrfs, `/dev/sdX`, Live USB.
2. **Móvil**: una guía propia «recuperar fotos y WhatsApp del móvil» (iPhone con copia,
   Android con papelera de galería; sin prometer lo imposible) — alta demanda.
3. **Disco que no arranca / Live USB**: «recuperar archivos de un ordenador que no arranca».
4. **Vídeos que no abren / reparar JPEG o MP4** (función Reparar).
5. **Capturas propias en inglés y español de Mac y Windows** (hoy las capturas son de una
   sola plataforma, la imagen de prueba); cuando haya vídeo o GIF corto, incrustarlo.
6. Cuando se active la descarga: página de descarga por sistema (`/recoveranything/descargar/…`)
   y reactivar `Offer` en el JSON-LD (ya lo hace el generador).
7. Revisar con datos de Search Console qué consultas traen impresiones y ajustar títulos.

No hacer: páginas casi idénticas por modelo de tarjeta/marca (puerta de entrada), texto
generado en masa, ni comparativas con herramientas que no hemos probado.

## 4. Datos estructurados

| Página | Tipos |
|---|---|
| Principal | `SoftwareApplication` (name, operatingSystem, applicationCategory `UtilitiesApplication`, description, url, inLanguage, softwareHelp; `offers` solo si hay descarga), `FAQPage` (generado desde las preguntas visibles, en el idioma de la página), `BreadcrumbList` |
| Guía | `Article` (headline, description, dates, author), `FAQPage` (idéntico al FAQ visible), `BreadcrumbList` |
| Índice de guías | `CollectionPage` + `ItemList`, `BreadcrumbList` |

- **HowTo**: no se usa. Google retiró los resultados enriquecidos de HowTo (2023); los
  pasos van como lista ordenada `<ol>`.
- **FAQPage**: Google limita desde 2023 los resultados enriquecidos de FAQ a sitios
  oficiales de salud y gobierno, así que aquí no esperamos fragmento enriquecido; se
  mantiene porque es válido, coherente con el texto visible y lo aprovechan otros motores
  y asistentes.
- **Modo «muy pronto»**: `ComingSoon` no existe en `schema.org/ItemAvailability`, y
  `PreOrder` afirmaría que se puede reservar, así que se omite `offers`. Con descargas
  activas: `Offer` precio 0 EUR, `InStock`.
- **Sin** `aggregateRating`, `review` ni valoraciones.
- El software de aplicación no cumple los requisitos de resultado enriquecido de Google
  (exigen valoración); el marcado sirve para entender la entidad, no para estrellas.

## 5. Técnico

- Sitemap `docs/sitemap.xml` generado por `make_guias_recoveranything.js`: CAPAS, principal,
  pro, índices y guías (en y es), con `lastmod` y `hreflang` (en, es, x-default). Las páginas
  legales (`noindex`) y `gracias-lista` no entran.
- `robots.txt` correcto (`Allow: /` y `Sitemap:`).
- Cada página: `lang`, canonical absoluto con barra final, hreflang recíproco, OG y Twitter
  (`og:locale`; imagen social en español `og-es.png`, 53 KB, para las páginas en español).
- Rendimiento: hoja de Google Fonts **no bloqueante** (`media=print` + `onload`, con
  `noscript`), imagen principal de la portada `eager` + `fetchpriority=high`, el resto
  `lazy`, todas con `width`/`height` (sin CLS: 0 en las pruebas), ninguna imagen > 200 KB.
  Un solo script en línea (cambio de tema).
- Ver `docs/tools/verificar_seo_ra.js`: automatiza todo esto (`node docs/tools/verificar_seo_ra.js`).

## 6. Qué necesita al autor (no se puede hacer desde el código)

1. **Search Console**: verificar `capas.dev` (propiedad de dominio por DNS, en Cloudflare)
   y enviar `https://capas.dev/sitemap.xml`. Sin esto no hay datos reales de consultas.
2. Bing Webmaster Tools (importa el sitio desde Search Console en un clic).
3. **Backlinks honestos**: la ficha del repositorio público (README con enlace a la web),
   un mensaje de «Show» en comunidades afines (Hacker News Show HN, r/DataHoarder,
   r/software, foros de fotografía) **cuando se pueda descargar**, y la entrada en
   directorios de software gratuito. Sin comprar enlaces ni intercambios masivos.
4. Activar la descarga y la lista de espera (`LEEME.md`) y regenerar: hasta entonces las
   páginas posicionan, pero no convierten.
5. Revisar los textos legales (siguen `noindex`) antes de quitarlos de ese estado.
6. Decidir si se quiere cargar Zilla Slab: `ra.css` la nombra pero no se carga (cae a
   serif del sistema); no se ha tocado para no cambiar el diseño.
7. Capturas de Windows y Mac reales de la interfaz para las guías de cada sistema.
