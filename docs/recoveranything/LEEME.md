# RecoverAnything en la web: modo «muy pronto»

La web se publica antes de que existan dos cosas: el repositorio público de
descargas y el Worker de la lista de espera. Dos interruptores en
`docs/tools/recoveranything_config.js` controlan qué muestran las páginas:

| Interruptor | Ahora | Qué hace |
|---|---|---|
| `DESCARGAS_ACTIVAS` | `false` | `false`: los botones de descarga (hero, Live ISO, plan Gratis, menú) pasan a «Disponible muy pronto» y llevan a `/recoveranything/pro/`. `true`: botones de descarga reales hacia `/recoveranything/descargar/*`. |
| `LISTA_ACTIVA` | `false` | `false`: `/recoveranything/pro/` no muestra el formulario, sino un correo a `contacto@capas.dev` con el asunto «Avísame RecoverAnything». `true`: formulario que envía a `/recoveranything/api/avisame`. |

Se aplican al **generar** las páginas, así que funcionan sin JavaScript. Las
fuentes con las dos variantes están en `docs/tools/src/recoveranything/`
(marcadas con `data-on="descargas|lista"` y `data-off="descargas|lista"`); no
edites a mano `docs/recoveranything/` ni `docs/es/recoveranything/`, que son salida.

## Cómo activarlos

1. **Descargas**: crea `AngelazoGit/RecoverAnything-releases`, publica la v1.0.0,
   pon `DESCARGAS_ACTIVAS = true` y descomenta las líneas
   `/recoveranything/descargar*` de `docs/_redirects`.
2. **Lista**: despliega `tienda/` (Worker con el KV `LISTA`), comprueba que
   `/recoveranything/api/avisame` responde y pon `LISTA_ACTIVA = true`.
   (El selector del formulario envía `pro`, `tecnico` o `cualquiera`; este último
   es «la versión gratis, o cualquier plan».)
3. Regenera desde la raíz del repositorio (necesita `playwright`):

```
node docs/tools/make_es_recoveranything.js
node docs/tools/legal_recoveranything.js
```

4. Revisa el resultado y haz commit de `docs/`.

Contacto general del sitio: `contacto@capas.dev`. El soporte técnico del programa
sigue siendo `recoveranything@capas.dev`.

## SEO y guías

Las guías (`/recoveranything/guides/…` y `/es/recoveranything/guias/…`) y el
`docs/sitemap.xml` los genera `docs/tools/make_guias_recoveranything.js`, que
`make_es_recoveranything.js` llama al terminar. El texto de las guías está en
`docs/tools/src/recoveranything/guias/contenido-{es,en}.js`. Plan de palabras
clave, títulos y datos estructurados: `docs/recoveranything/SEO.md`. Comprobación
automática (necesita playwright): `node docs/tools/verificar_seo_ra.js`.
