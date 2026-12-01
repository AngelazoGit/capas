// Contenido de las guías de RecoverAnything en ESPAÑOL (fuente; la salida es docs/es/recoveranything/guias/).
// Tokens en el HTML: {{img:clave|alt|pie}} (clave: recover, results, home, live),
// {{g:id|texto}} enlace a otra guía, {{home|texto}} enlace a la página principal,
// {{pro|texto}} enlace a la lista de espera.
// Solo se afirma lo que el programa hace de verdad (README y docs/evaluacion.md de RecoverAnything).
module.exports = {
photos: {
  slug: 'recuperar-fotos-borradas',
  title: 'Recuperar fotos borradas: guía paso a paso | RecoverAnything',
  desc: 'Cómo recuperar fotos borradas del ordenador, de una tarjeta SD o del móvil: qué hacer ya, dónde mirar primero y cómo rescatarlas con RecoverAnything.',
  h1: 'Cómo recuperar fotos borradas del ordenador, la tarjeta SD o el móvil',
  card: 'Fotos borradas',
  cardText: 'Del ordenador, una tarjeta SD o el móvil.',
  lead: '<p><strong>Sí, muchas veces se pueden recuperar fotos borradas</strong>, porque al borrar un archivo el sistema normalmente solo lo marca como libre: los datos siguen en el disco hasta que otro archivo los pisa. Cuanto menos uses el disco desde el borrado, más posibilidades tienes. Esta guía te dice qué hacer en los primeros minutos, dónde mirar antes de usar ningún programa y cómo rescatarlas con RecoverAnything.</p>',
  sections: [
    { h2: 'Qué hacer ahora mismo', html: `<ol>
<li><strong>Deja de usar el disco o la tarjeta.</strong> Sacar fotos nuevas, copiar archivos o instalar programas puede escribir encima de las fotos que buscas.</li>
<li><strong>No formatees</strong> aunque el sistema te lo ofrezca, y no instales el programa de recuperación en el mismo disco.</li>
<li>Si son fotos de una cámara, <strong>apágala y saca la tarjeta</strong>: la recuperarás con un lector de tarjetas.</li>
<li>Si el disco hace ruidos raros o va muy lento, no sigas probando y haz antes una imagen: RecoverAnything puede hacerla en cuatro pasadas, con mapa reanudable.</li>
</ol>` },
    { h2: 'Mira primero si tienes una copia (sin programas)', html: `<p>Restaurar desde una copia es más fácil y devuelve la foto entera. Mira estos sitios antes de nada:</p>
<ul>
<li><strong>Papelera de reciclaje</strong> (Windows) o <strong>Papelera</strong> (Mac): clic derecho en la foto y «Restaurar» o «Devolver».</li>
<li><strong>iPhone:</strong> Fotos, Álbumes, «Eliminado recientemente» (las fotos se guardan allí unos 30 días). <strong>Google Fotos:</strong> Papelera (hasta 60 días si estaba copiada). La galería de la mayoría de móviles Android también tiene su papelera.</li>
<li><strong>OneDrive, Dropbox, Google Drive o iCloud Drive:</strong> tienen papelera y versiones anteriores, que se restauran desde su web.</li>
<li><strong>Historial de archivos o Windows.old</strong> en Windows, y <strong>Time Machine</strong> en Mac.</li>
</ul>
<p>RecoverAnything incluye una búsqueda de copias olvidadas y te avisa de las que están dentro del disco que escaneas.</p>` },
    { h2: 'Cómo recuperar fotos borradas con RecoverAnything', html: `<ol>
<li><strong>Pon el programa en otro disco.</strong> Es portátil: se descomprime y se ejecuta, sin instalar. Si vas a rescatar un disco, ejecútalo como administrador (el programa se ofrece a reiniciarse así).</li>
<li><strong>Conecta la tarjeta o el disco</strong> y ve a <em>Recuperar</em>. Elige el disco en <em>Origen</em>. Los discos con el sistema de archivos dañado salen con el aviso «No lo formatees aunque el sistema te lo pida».</li>
<li><strong>Elige una carpeta de destino en OTRO disco</strong> (por ejemplo, un USB o un disco externo). El programa no te deja guardar en el disco que rescatas.</li>
<li><strong>Marca «Imágenes»</strong> (o «Fotos y vídeos») y deja activadas las dos opciones de siempre: «Borrados con nombre» y «Buscar por contenido». Si la tarjeta se formateó, marca también «También en el espacio ocupado».</li>
<li>Pulsa <strong>Empezar la recuperación</strong>. Buscar no escribe nada en el origen.</li>
<li>En <em>Resultados</em> verás cada foto con su estado: <em>Validado</em> (completa y correcta; las fotos se decodifican enteras), <em>Dañado</em> o <em>Parcial</em>. Mira la vista previa, marca las que quieras y pulsa <strong>Guardar marcados</strong>.</li>
</ol>
{{img:results|Pantalla de resultados de RecoverAnything con 22 fotos encontradas y validadas, la lista por tipo y estado y el panel de detalles|Resultados: cada foto, su estado y su vista previa antes de guardar.}}
{{img:recover|Pantalla Recuperar de RecoverAnything: disco de origen, carpeta de destino en otro disco, métodos y categorías de archivos a recuperar|Elige el origen, un destino en otro disco y qué buscar.}}
<p>Las fotos encontradas por contenido no conservan su nombre original (salen con un nombre generado), y en FAT la primera letra del nombre se pierde al borrar. Si una foto sale dañada, la pestaña <em>Reparar</em> puede arreglar JPEG cortados.</p>` },
    { h2: 'Fotos del móvil', html: `<p>La memoria interna de un móvil moderno se cifra archivo a archivo: lo que se borró de verdad no lo recupera ningún programa. Lo que sí se puede es leer una <strong>copia de seguridad de iPhone</strong> hecha en tu ordenador (también cifrada, con su contraseña), la papelera de la galería de Android por USB, las miniaturas y los archivos de WhatsApp. Una tarjeta microSD sí se trata como cualquier tarjeta, con un lector.</p>` },
    { h2: 'Límites: cuándo no se puede', html: `<ul>
<li><strong>Fotos sobrescritas:</strong> si otro archivo ocupa ya esos bloques, la original se perdió. El programa la marca como Dañada y dice por qué.</li>
<li><strong>SSD con TRIM:</strong> el SSD borra de verdad los bloques libres y ningún programa los devuelve. RecoverAnything detecta si el origen es un SSD y si el espacio libre está a ceros, y te lo dice.</li>
<li><strong>Fragmentos desordenados:</strong> de momento solo se reensamblan los JPEG de dos trozos.</li>
</ul>
<p>Nadie puede prometerte el 100 %: el programa te enseña qué se puede recuperar y en qué estado antes de que guardes nada.</p>` },
  ],
  faq: [
    ['¿Se pueden recuperar fotos borradas de la tarjeta SD?', 'Sí, mientras no se haya escrito encima. Saca la tarjeta, no hagas más fotos y escanéala con un lector. Si la formateaste, no la vuelvas a formatear ni la uses hasta intentarlo.'],
    ['¿Puedo recuperar fotos borradas del móvil sin copia de seguridad?', 'Casi nunca. La memoria interna de un móvil moderno está cifrada y lo que se borró de verdad no se recupera. Mira primero «Eliminado recientemente» o la papelera de la galería, y las copias en el ordenador o en la nube.'],
    ['¿Recuperará las fotos con su nombre original?', 'Si el sistema de archivos conserva el registro, sí. Las que se encuentran solo por contenido salen con un nombre generado.'],
    ['¿Escribe algo en mi disco o tarjeta?', 'No. El origen se abre en solo lectura y el programa se niega a guardar en el mismo disco.'],
  ],
  related: ['sd', 'bin', 'win'],
},

sd: {
  slug: 'recuperar-usb-o-tarjeta-sd-formateada',
  title: 'Recuperar archivos de un USB o tarjeta SD formateada',
  desc: 'Formateaste un pendrive o una tarjeta SD por error. Cuándo se pueden recuperar fotos y archivos, qué no hacer y cómo rescatarlos paso a paso con RecoverAnything.',
  h1: 'Cómo recuperar archivos de un USB o una tarjeta SD formateada',
  card: 'USB o SD formateada',
  cardText: 'Pendrive o tarjeta formateada por error.',
  lead: '<p><strong>Un formateo rápido no borra los datos: borra el índice</strong> que dice dónde está cada archivo. Por eso muchas veces se pueden recuperar fotos y documentos de un pendrive o una tarjeta SD formateada, aunque ya sin sus nombres. La condición es que no hayas escrito nada nuevo encima y que el formateo no haya sido «completo».</p>',
  sections: [
    { h2: 'Qué hacer ahora mismo', html: `<ol>
<li><strong>No copies nada a la unidad</strong> ni hagas fotos con esa tarjeta. Cada archivo nuevo puede pisar lo que buscas.</li>
<li><strong>No vuelvas a formatear</strong>, ni siquiera «para probar». Si Windows o la cámara te piden formatear, di que no.</li>
<li>Desconéctala con seguridad y trabaja con un lector de tarjetas o directamente con el USB.</li>
<li>Prepara un <strong>disco distinto</strong> con espacio libre: ahí guardarás lo recuperado.</li>
</ol>` },
    { h2: 'Formateo rápido o completo: de qué depende', html: `<ul>
<li><strong>Formateo rápido</strong> (lo habitual, y la casilla marcada por defecto en Windows): los datos siguen ahí. Las posibilidades son buenas si no escribiste nada después.</li>
<li><strong>Formateo completo en Windows</strong> (sin marcar «Formato rápido»): desde Windows Vista escribe ceros en todo el disco, y no hay nada que recuperar.</li>
<li><strong>Formateo desde la cámara o el móvil:</strong> normalmente es rápido, pero depende del aparato. Se puede intentar sin riesgo, porque el escaneo no modifica la tarjeta.</li>
</ul>
<p>La mayoría de pendrives y tarjetas SD no reciben órdenes TRIM, a diferencia de muchos SSD, así que suelen conservar los datos mejor que un SSD tras borrar.</p>` },
    { h2: 'Paso a paso con RecoverAnything', html: `<ol>
<li>Descomprime el programa <strong>en otro disco</strong> (no en la unidad formateada) y ejecútalo como administrador.</li>
<li>Conecta la unidad y ve a <em>Recuperar</em>. Selecciónala en <em>Origen</em>.</li>
<li>Elige una carpeta de <em>Destino</em> en otro disco.</li>
<li>En <em>Métodos</em> deja marcados «Borrados con nombre» y «Buscar por contenido», y <strong>marca «También en el espacio ocupado (disco formateado)»</strong>. Elige las categorías (por ejemplo, «Fotos y vídeos» o «Documentos»).</li>
<li>Pulsa <em>Empezar la recuperación</em>. Tras un formateo rápido el programa recupera nombres de los restos del sistema de archivos cuando quedan, y busca por contenido el resto (116 formatos).</li>
<li>En <em>Resultados</em>, filtra por «Validados», mira las vistas previas y guarda los marcados en el otro disco.</li>
</ol>
{{img:recover|Pantalla Recuperar de RecoverAnything con una tarjeta SD como origen, el método «También en el espacio ocupado (disco formateado)» y las categorías de archivos|Para un disco formateado, activa «También en el espacio ocupado».}}
<p>Si la unidad se desconecta a mitad del escaneo, el programa lo detecta; y si la búsqueda se cancela, la siguiente en la misma carpeta continúa donde se quedó.</p>` },
    { h2: 'Qué esperar y límites', html: `<ul>
<li>Lo encontrado solo por contenido <strong>no conserva su nombre ni su carpeta</strong>: saldrá ordenado por formato (Imágenes/jpg, Documentos/pdf…).</li>
<li>Los archivos de un tamaño grande pueden estar fragmentados; solo se reensamblan los JPEG de dos trozos.</li>
<li>Si ya escribiste mucho después de formatear, parte de los archivos se habrá perdido; el programa los marca como dañados.</li>
</ul>` },
  ],
  faq: [
    ['¿Se pueden recuperar los archivos de una tarjeta SD formateada?', 'Normalmente sí tras un formateo rápido, si no se escribió nada después. Tras un formateo completo en Windows, no.'],
    ['¿Recuperará los nombres de las carpetas y archivos?', 'A veces: tras un formateo rápido salen nombres de los restos del sistema de archivos. Lo que se halla solo por contenido sale con un nombre generado.'],
    ['¿Puedo recuperar el USB en el mismo USB?', 'No. Guarda siempre lo recuperado en otro disco; el programa no te deja usar el que rescatas.'],
    ['¿Es mejor probar con un programa gratis o llevarlo a un técnico?', 'Escanear no modifica nada, así que probar es seguro. Si el soporte está roto físicamente (no lo reconoce nadie), conviene un servicio especializado.'],
  ],
  related: ['raw', 'photos', 'win'],
},

raw: {
  slug: 'disco-pide-formatear-raw',
  title: 'Windows pide formatear el disco o USB: qué hacer (RAW)',
  desc: '«Debe formatear el disco antes de usarlo»: no formatees. Qué significa RAW, cómo no perder tus archivos y cómo recuperarlos con RecoverAnything.',
  h1: 'Windows me pide formatear el disco o el USB (RAW): qué hacer sin perder los archivos',
  card: 'Pide formatear / RAW',
  cardText: 'Dice «debe formatear el disco» o aparece como RAW.',
  lead: '<p><strong>Pulsa «Cancelar»: no formatees.</strong> Si Windows dice «Debe formatear el disco antes de usarlo» o el disco aparece como RAW, casi siempre significa que el sistema de archivos está dañado, o que es de Mac o Linux. Formatear borraría el índice de archivos y haría mucho más difícil rescatarlos.</p>',
  sections: [
    { h2: 'Por qué pasa', html: `<ul>
<li>El sistema de archivos se dañó (corte de luz, expulsar sin avisar, un fallo del disco o de un virus).</li>
<li>La partición se borró o cambió de tamaño.</li>
<li>El disco usa un formato que Windows no lee (APFS, ext4…).</li>
<li>El disco o su cable fallan. Si hace ruidos o va muy lento, no insistas: haz antes una imagen.</li>
</ul>` },
    { h2: 'Qué hacer, en orden', html: `<ol>
<li><strong>Cancela</strong> el aviso de formatear. En Mac, ante «Inicializar…» pulsa Ignorar.</li>
<li><strong>No ejecutes tampoco CHKDSK (ni «reparar el disco») antes de recuperar:</strong> puede reescribir estructuras del sistema de archivos. Primero rescata, después repara.</li>
<li>Prueba otro puerto o cable. A veces solo es eso.</li>
<li>Rescata los archivos <strong>a otro disco</strong> con un programa de solo lectura, y solo entonces repara o formatea el original.</li>
</ol>` },
    { h2: 'Paso a paso con RecoverAnything', html: `<ol>
<li>Ejecuta el programa desde <strong>otro disco</strong>, como administrador.</li>
<li>En <em>Recuperar</em> verás el disco con el aviso <strong>«No lo formatees aunque el sistema te lo pida»</strong>: el programa marca así los discos con el sistema de archivos dañado.</li>
<li>Selecciónalo, elige una carpeta de destino en otro disco y las categorías que quieres.</li>
<li>Deja activados «Borrados con nombre» y «Buscar por contenido». El programa encuentra particiones perdidas por su sector de arranque (o su copia) y busca por contenido lo que ya no tiene nombre. Si el disco no abre, la opción «Incluir archivos no borrados» saca también lo que sigue ahí.</li>
<li>Pulsa <em>Empezar la recuperación</em>, revisa <em>Resultados</em> y guarda lo marcado.</li>
</ol>
{{img:home|Pantalla de inicio de RecoverAnything con los discos detectados y las acciones: recuperar todo, borrados con nombre, disco formateado o dañado y reparar archivos|Inicio: «Disco formateado o dañado» busca por contenido aunque no quede sistema de archivos.}}
<p>Si el disco falla físicamente, el programa mira su salud SMART antes de empezar y puede hacer una imagen en cuatro pasadas, con mapa reanudable, para que trabajes sobre la copia y no fuerces el disco.</p>` },
    { h2: 'Límites', html: `<ul>
<li>BitLocker se detecta pero no se descifra.</li>
<li>Los discos con daño físico grave pueden requerir un laboratorio especializado.</li>
<li>Por contenido no se conservan nombres ni carpetas.</li>
</ul>` },
  ],
  faq: [
    ['¿Qué hago si Windows me pide formatear el disco?', 'Pulsa Cancelar. Suele significar que el sistema de archivos está dañado (RAW) y formatear borraría el índice de archivos. Rescata primero lo que puedas a otro disco.'],
    ['¿Qué significa que un disco aparezca como RAW?', 'Que Windows no reconoce su sistema de archivos. Los datos suelen seguir ahí; lo que falta es el índice que los describe.'],
    ['¿Puedo arreglarlo con CHKDSK?', 'Puede funcionar, pero reescribe estructuras del disco. Si los archivos importan, recupera primero y repara después.'],
    ['¿Funciona en discos de Mac o Linux?', 'Sí: lee APFS, HFS+, ext4, XFS y Btrfs, además de NTFS, FAT y exFAT.'],
  ],
  related: ['sd', 'win', 'photos'],
},

bin: {
  slug: 'recuperar-papelera-vaciada',
  title: 'Recuperar archivos de la papelera vaciada (Windows y Mac)',
  desc: 'Vaciaste la papelera de reciclaje y necesitas un archivo. Cómo restaurarlo desde copias o la nube y cuándo se puede recuperar el original con RecoverAnything.',
  h1: 'Cómo recuperar archivos de la papelera de reciclaje después de vaciarla',
  card: 'Papelera vaciada',
  cardText: 'La vaciaste y necesitas un archivo.',
  lead: '<p><strong>Al vaciar la papelera, el archivo no desaparece al instante</strong>: el sistema marca su espacio como libre y el contenido sigue en el disco hasta que otro lo pisa. Por eso a veces se puede recuperar; en un SSD con TRIM, no. Esta guía va de lo más fácil a lo más difícil.</p>',
  sections: [
    { h2: 'Lo primero: no uses el disco', html: `<p>Cierra programas y deja de descargar o copiar. Si es el disco del sistema, ya está escribiendo (el sistema, el navegador…): hazlo cuanto antes, y mejor desde otro equipo o desde un USB de arranque.</p>` },
    { h2: 'Antes de un programa: copias y nube', html: `<ul>
<li><strong>Windows:</strong> clic derecho en la carpeta donde estaba el archivo, Propiedades, <em>Versiones anteriores</em> (existen si hay Historial de archivos o puntos de restauración). Mira también Historial de archivos y la carpeta Windows.old.</li>
<li><strong>Mac:</strong> abre Time Machine (también tiene instantáneas locales) y navega hasta la carpeta.</li>
<li><strong>OneDrive, Dropbox, Google Drive, iCloud Drive:</strong> cada uno tiene su propia papelera en su web, de 30 días en general (93 en cuentas de empresa de OneDrive).</li>
<li><strong>Shift + Suprimir o discos externos y USB:</strong> estos archivos no pasan por la papelera de Windows. Se tratan igual que un borrado: sigue la guía de {{g:win|recuperar archivos borrados en Windows}}.</li>
</ul>` },
    { h2: 'Recuperar con RecoverAnything', html: `<ol>
<li>Ejecuta el programa desde otro disco, como administrador.</li>
<li>Elige el disco donde estaba la papelera en <em>Recuperar</em> y una carpeta de destino en <strong>otro disco</strong>.</li>
<li>Deja marcado «Borrados con nombre»: en NTFS recupera los elementos de la papelera con su <strong>ruta original</strong> y, con ayuda del diario del sistema, más nombres de archivo. Añade «Buscar por contenido» para lo que haya perdido el nombre.</li>
<li>Pulsa <em>Empezar la recuperación</em>, revisa <em>Resultados</em> (busca por nombre, formato o ruta) y guarda los marcados.</li>
</ol>
{{img:results|Resultados de RecoverAnything con una lista de archivos recuperados, su estado Validado y el panel de detalles con el método, el tamaño y el SHA-256|Busca por nombre y comprueba el estado antes de guardar.}}
<p>También lee las copias de sombra de Windows (VSS, «versiones anteriores»): un archivo que se sobrescribió después puede volver entero desde la instantánea.</p>` },
    { h2: 'Límites', html: `<ul>
<li><strong>SSD con TRIM:</strong> tras vaciar la papelera, el SSD suele borrar de verdad los bloques; el programa lo detecta y te avisa.</li>
<li><strong>Sobrescritos:</strong> si el espacio se reutilizó, el archivo sale Dañado.</li>
<li><strong>Mac moderno:</strong> en el SSD interno de un Mac con chip T2 o Apple silicon, los datos van cifrados por hardware y el espacio libre se descarta: recuperar del disco interno suele ser inviable.</li>
</ul>` },
  ],
  faq: [
    ['¿Se pueden recuperar archivos de la papelera después de vaciarla?', 'A veces: si el disco no es un SSD con TRIM y no se escribió encima. Antes mira copias, versiones anteriores y la nube.'],
    ['¿Y si eliminé con Shift + Supr?', 'Es lo mismo que un borrado normal: el archivo no pasó por la papelera, pero sus datos pueden seguir en el disco.'],
    ['¿Se puede recuperar la papelera de un Mac?', 'Mira Time Machine primero. En el SSD interno de un Mac moderno es muy improbable; en discos externos y tarjetas sí tiene sentido.'],
    ['¿Se mantienen los nombres de archivo?', 'En NTFS, normalmente sí si el registro no se reutilizó. Lo hallado por contenido tiene nombre generado.'],
  ],
  related: ['win', 'mac', 'photos'],
},

win: {
  slug: 'recuperar-archivos-borrados-windows',
  title: 'Recuperar archivos borrados en Windows 10 y 11: guía',
  desc: 'Archivos borrados en Windows: dónde mirar primero (papelera, versiones anteriores, OneDrive) y cómo recuperarlos de NTFS, FAT y exFAT con RecoverAnything.',
  h1: 'Cómo recuperar archivos borrados en Windows 10 y Windows 11',
  card: 'Windows',
  cardText: 'Borrados en Windows 10 y 11.',
  lead: '<p><strong>Los archivos borrados en Windows muchas veces se pueden recuperar</strong>, pero el orden importa: primero lo fácil (la papelera, las versiones anteriores, la nube) y después un programa que lea el disco. Y cuanto antes, mejor, porque Windows sigue escribiendo en el disco mientras lo usas.</p>',
  sections: [
    { h2: 'Qué hacer ahora', html: `<ul>
<li>Deja de instalar programas y de guardar archivos en ese disco.</li>
<li>Si es el disco del sistema, usa el ordenador lo mínimo. El mejor momento para recuperar es antes de seguir trabajando.</li>
<li>No instales el programa de recuperación en el mismo disco: ponlo en otro (un USB, por ejemplo).</li>
</ul>` },
    { h2: 'Dónde mirar primero', html: `<ol>
<li><strong>Papelera de reciclaje:</strong> clic derecho en el archivo, <em>Restaurar</em>.</li>
<li><strong>Versiones anteriores:</strong> clic derecho en la carpeta, <em>Propiedades</em>, pestaña <em>Versiones anteriores</em> (en Windows 11, «Mostrar más opciones» si hace falta).</li>
<li><strong>Historial de archivos</strong> (si lo tenías activado) y la carpeta <strong>Windows.old</strong>, que queda tras una actualización grande.</li>
<li><strong>OneDrive:</strong> su papelera en la web (30 días; 93 en cuentas de trabajo o escuela). Lo mismo para Dropbox, Google Drive…</li>
</ol>
<p>Microsoft ofrece además «Windows File Recovery», una herramienta gratuita de línea de comandos. Esta guía usa un programa con interfaz gráfica.</p>` },
    { h2: 'Con RecoverAnything en Windows', html: `<ol>
<li>Descomprime el programa en otro disco y ejecútalo como administrador (acepta cuando te ofrezca reiniciarse así).</li>
<li>En <em>Recuperar</em>, elige la unidad (por ejemplo, C: o una letra de disco externo) y una carpeta en otro disco.</li>
<li>Marca las categorías y deja activados «Borrados con nombre» (NTFS, FAT12/16/32, exFAT) y «Buscar por contenido».</li>
<li>Pulsa <em>Empezar la recuperación</em>. Los archivos borrados vuelven con su nombre y carpeta cuando el sistema conserva el registro; lo demás sale por contenido.</li>
<li>En <em>Resultados</em>, filtra por «Validados» y guarda lo que necesites.</li>
</ol>
{{img:recover|Pantalla Recuperar de RecoverAnything en Windows con la lista de discos, el destino y las categorías de archivos|Recuperar: origen, un destino en otro disco y qué buscar.}}
<p>El programa recupera además los elementos de la papelera con su ruta original, y lee las copias de sombra de Windows (VSS).</p>` },
    { h2: 'Límites que conviene conocer', html: `<ul>
<li><strong>SSD y TRIM:</strong> Windows envía TRIM al borrar en SSD y el SSD puede vaciar los bloques libres. Si es así, ningún programa lo recupera.</li>
<li><strong>Cuanto más uses el disco, menos recuperas.</strong></li>
<li>BitLocker se detecta, pero no se descifra.</li>
</ul>` },
    { h2: 'Para que no te vuelva a pasar', html: `<ul>
<li>Activa el <strong>Historial de archivos</strong> con un disco externo, o usa OneDrive u otra nube con versiones.</li>
<li>Guarda una segunda copia fuera del ordenador de lo que no puedas perder. Una copia que nunca has probado a restaurar no es una copia fiable.</li>
<li>Antes de «limpiar» un disco o formatear, mira dos veces qué unidad es.</li>
</ul>` },
  ],
  faq: [
    ['¿Se pueden recuperar archivos borrados permanentemente en Windows?', 'Muchas veces sí, si el espacio no se reutilizó y no es un SSD con TRIM. Prueba primero copias y versiones anteriores.'],
    ['¿Funciona con unidades NTFS, FAT y exFAT?', 'Sí: recupera nombres y carpetas en NTFS, FAT12/16/32 y exFAT, y busca por contenido en cualquier otro caso.'],
    ['¿Tengo que ejecutarlo como administrador?', 'Para leer discos directamente, sí. Las imágenes de disco funcionan sin ello.'],
    ['¿Es seguro? ¿Escribe en mi disco?', 'No escribe en el origen. Se abre en solo lectura y se niega a guardar en el mismo disco.'],
  ],
  related: ['bin', 'raw', 'mac'],
},

mac: {
  slug: 'recuperar-archivos-borrados-mac',
  title: 'Recuperar archivos borrados en Mac: Time Machine y más',
  desc: 'Archivos borrados en un Mac: Papelera, Time Machine, iCloud y cuándo se puede recuperar de discos externos, USB o tarjetas SD con RecoverAnything, sin conexión.',
  h1: 'Cómo recuperar archivos borrados en un Mac (macOS)',
  card: 'Mac',
  cardText: 'Borrados en macOS, discos externos y SD.',
  lead: '<p><strong>En un Mac, lo más fiable suele ser una copia</strong>, no un programa de recuperación: la Papelera, Time Machine o iCloud. Y hay un límite importante: en el SSD interno de un Mac moderno, lo que se borró de verdad casi nunca se recupera. Sí tiene sentido para discos externos, USB y tarjetas SD.</p>',
  sections: [
    { h2: 'Primero, mira estos sitios', html: `<ol>
<li><strong>Papelera:</strong> clic derecho en el archivo y «Devolver» (Put Back).</li>
<li><strong>Time Machine:</strong> abre Time Machine, ve a la carpeta donde estaba y pulsa «Restaurar». También guarda instantáneas locales en el propio Mac.</li>
<li><strong>iCloud Drive:</strong> en icloud.com, Drive, «Eliminados recientemente» (hasta 30 días). <strong>Fotos:</strong> álbum «Eliminados recientemente» (30 días).</li>
<li>Dropbox, Google Drive y OneDrive: su papelera en la web.</li>
</ol>` },
    { h2: 'Qué se puede y qué no recuperar en un Mac', html: `<ul>
<li><strong>Disco externo, USB o tarjeta SD</strong> (APFS, HFS+, exFAT, FAT): sí tiene sentido intentarlo.</li>
<li><strong>SSD interno con chip T2 o Apple silicon:</strong> los datos van cifrados por hardware y el espacio libre se descarta; recuperar un borrado del disco interno suele ser inviable. RecoverAnything detecta si el origen es un SSD y si su espacio libre está a ceros, y te avisa para que no te hagas ilusiones.</li>
<li>Si el Mac no arranca, mira las opciones de Time Machine o de un servicio especializado.</li>
</ul>` },
    { h2: 'Con RecoverAnything en macOS', html: `<ol>
<li>Usa la versión de macOS (universal) en <strong>otro disco</strong>. La primera vez: clic derecho sobre la app y <em>Abrir</em>.</li>
<li>Ejecútala como administrador (te ofrece reiniciarse así) y conecta el disco o la tarjeta. Si el Mac pide «Inicializar…», pulsa <strong>Ignorar</strong>.</li>
<li>En <em>Recuperar</em>, elige el disco (aparece como <code>disk4</code>, por ejemplo) y una carpeta de destino en otro disco.</li>
<li>Deja activados «Borrados con nombre» (HFS+, APFS) y «Buscar por contenido». Pulsa <em>Empezar la recuperación</em>.</li>
<li>En <em>Resultados</em>, revisa y guarda los marcados.</li>
</ol>
{{img:home|Pantalla de inicio de RecoverAnything en español con los discos detectados y acciones rápidas|La pantalla de inicio: recuperar todo, borrados con nombre, disco dañado o reparar.}}
<p>También abre imágenes de disco DMG y lee Pages, Numbers, Keynote, plist y otros formatos de Mac por contenido.</p>` },
    { h2: 'Para que no te vuelva a pasar', html: `<ul>
<li>Conecta un disco a <strong>Time Machine</strong>: es la copia más sencilla en un Mac, y guarda versiones anteriores.</li>
<li>Activa «Escritorio y Documentos» en iCloud Drive solo si entiendes que un borrado se sincroniza en todos tus dispositivos; su papelera guarda 30 días.</li>
<li>Guarda una segunda copia fuera del Mac de lo que no puedas perder, y prueba a restaurarla alguna vez.</li>
</ul>` },
  ],
  faq: [
    ['¿Se puede recuperar la Papelera de un Mac después de vaciarla?', 'Primero mira Time Machine e iCloud. En el SSD interno de un Mac moderno es muy improbable; en discos externos y tarjetas puede funcionar.'],
    ['¿Funciona en un Mac con Apple silicon?', 'El programa lee discos externos y tarjetas. El disco interno cifrado de estos Mac es el caso más difícil, y lo que ya se borró de verdad no suele recuperarse.'],
    ['¿Qué hago si el Mac me pide inicializar un disco?', 'Pulsa Ignorar y no lo inicialices: inicializar borra el índice del disco.'],
    ['¿Lee discos de Windows desde el Mac?', 'Sí: NTFS, FAT y exFAT, además de APFS, HFS+, ext4, XFS y Btrfs.'],
  ],
  related: ['bin', 'win', 'photos'],
},

photorec: {
  slug: 'alternativa-a-photorec',
  title: 'Alternativa a PhotoRec: comparativa con datos públicos',
  desc: 'RecoverAnything frente a PhotoRec 7.1 medido en imágenes forenses públicas (NIST y Digital Corpora), con dónde gana cada uno y los límites de la prueba.',
  h1: 'Alternativa a PhotoRec: qué dicen las pruebas con imágenes forenses públicas',
  card: 'Alternativa a PhotoRec',
  cardText: 'Comparativa medida y con sus límites.',
  lead: '<p>PhotoRec es una herramienta gratuita y de código abierto muy conocida que <strong>talla archivos por su contenido</strong>. RecoverAnything también lo hace, pero además lee los metadatos del sistema de archivos para devolver archivos borrados con su nombre y carpeta. Esta página resume una comparación que el autor midió con imágenes forenses públicas, <strong>incluido dónde PhotoRec gana</strong>.</p>',
  sections: [
    { h2: 'Qué se midió', html: `<p>Tres conjuntos públicos con verdad conocida: la tarjeta SD de cámara <em>nps-2009-canon2</em> de Digital Corpora, las 30 imágenes de <em>File Carving</em> de NIST CFReDS y las 78 de <em>Deleted File Recovery</em> de NIST. Se cuenta un archivo como recuperado solo si sale <strong>byte a byte igual</strong>. Misma comprobación para las dos herramientas (RecoverAnything 0.1.0 y PhotoRec 7.1).</p>
<div class="tblw"><table class="tbl"><thead><tr><th>Conjunto</th><th>Recuperables</th><th>RecoverAnything</th><th>PhotoRec 7.1</th><th>Falsos positivos (RA / PhotoRec)</th></tr></thead><tbody>
<tr><td>Digital Corpora nps-2009-canon2 (tarjeta SD, FAT)</td><td class="n">37</td><td class="n">35 (94,6 %)</td><td class="n">31 (83,8 %)</td><td class="n">4 / 0</td></tr>
<tr><td>NIST CFReDS File Carving (30 imágenes)</td><td class="n">150</td><td class="n">84 (56,0 %)</td><td class="n">65 (43,3 %)</td><td class="n">8 / 75</td></tr>
<tr><td>NIST CFReDS Deleted File Recovery (78 imágenes)</td><td class="n">527</td><td class="n">397 (75,3 %)</td><td class="n">0 (0,0 %)</td><td class="n">150 / 65</td></tr>
</tbody></table></div>` },
    { h2: 'Cómo leer los números', html: `<ul>
<li>El último conjunto prueba la <strong>recuperación por metadatos</strong> del sistema de archivos. PhotoRec, un tallador, no está pensado para eso: el 0 no es un fallo suyo, es otro tipo de herramienta.</li>
<li><strong>PhotoRec aún gana en algunos casos</strong> del conjunto de tallado, como vídeos anidados encadenados (6 de 6 frente a 4 de 6 en esa categoría).</li>
<li>Ninguna de las dos reensambla fragmentos desordenados o trenzados (0 de 60).</li>
<li>RecoverAnything da más falsos positivos en el conjunto de borrados (150 frente a 65), y marca cada archivo como Verificado, Dañado o Parcial para que lo sepas.</li>
<li>Medido por el autor, con imágenes pequeñas. <strong>Tus resultados dependerán de tu disco.</strong></li>
</ul>` },
    { h2: 'Cuándo usar cada una', html: `<ul>
<li><strong>RecoverAnything:</strong> si quieres nombres y carpetas, una interfaz gráfica, comprobación de cada archivo y avisos (TRIM, sobrescritos). Es de solo lectura y no escribe en el disco de origen. Hoy está en modo «muy pronto»: aún no se puede descargar.</li>
<li><strong>PhotoRec:</strong> gratuito, de línea de comandos, muy veterano en tallado por contenido y con casos en los que gana. Si ya lo usas y te funciona, sigue.</li>
</ul>
<p>No hemos comparado RecoverAnything con otros programas (Recuva, Disk Drill, EaseUS…), así que no afirmamos nada sobre ellos.</p>` },
    { h2: 'Qué hacer mientras tanto', html: `<p>Sea cual sea la herramienta, lo importante es lo mismo: deja de usar el disco, no formatees y guarda lo recuperado en otro disco. Mira nuestras guías de {{g:photos|fotos borradas}} y {{g:sd|USB o tarjeta SD formateada}}.</p>` },
  ],
  faq: [
    ['¿Es RecoverAnything mejor que PhotoRec?', 'En las pruebas públicas recuperó más archivos exactos en los tres conjuntos, pero PhotoRec gana en casos concretos y las pruebas son pequeñas. No lo presentamos como «mejor» en general.'],
    ['¿Por qué PhotoRec saca 0 en el conjunto de borrados?', 'Porque esas pruebas miden recuperación por metadatos del sistema de archivos, para la que un tallador no está diseñado.'],
    ['¿Se compara con Recuva, Disk Drill o EaseUS?', 'No. Solo hemos medido contra PhotoRec y no hacemos afirmaciones sobre otras herramientas.'],
    ['¿Dónde está la evaluación completa?', 'Está en el repositorio del programa (docs/evaluacion.md), con el método y los scripts.'],
  ],
  related: ['photos', 'sd', 'raw'],
},
};
