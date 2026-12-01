// Interruptores de la web de RecoverAnything (modo "muy pronto").
// Se aplican al GENERAR las páginas (node docs/tools/make_es_recoveranything.js),
// así que las páginas funcionan igual sin JavaScript. Ver docs/recoveranything/LEEME.md.
module.exports = {
  // true cuando exista AngelazoGit/RecoverAnything-releases con la v1.0.0 publicada
  // y estén activas las líneas /recoveranything/descargar* de docs/_redirects.
  DESCARGAS_ACTIVAS: false,
  // true cuando el Worker de tienda/ esté desplegado (KV LISTA) y responda en
  // /recoveranything/api/avisame.
  LISTA_ACTIVA: false,
};
