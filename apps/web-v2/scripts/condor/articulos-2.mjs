/* Segunda tanda de artículos (22-dic-2026): infraestructura, datos y ventas. Mismas reglas que articulos.mjs.
   Todo dato de terceros lleva su fuente en `fuentes`. Lo ilustrativo se dice en el texto. */
export const ARTICULOS_2 = [
  {
    slug: "ley-21719-proteccion-de-datos",
    titulo: "Ley 21.719 de datos personales: nueva fecha y qué debe preparar tu empresa",
    seoTitulo: "Ley 21.719: nueva fecha y qué preparar en tu empresa",
    desc: "La Ley 21.719 de datos personales se postergó al 15 de octubre de 2027. Qué cambia, qué rige hoy y un plan de seis pasos para preparar tu empresa.",
    clave: "ley 21.719 protección de datos empresas",
    categoria: "Tecnología", solucion: "software", min: 7, destacado: false,
    extracto: "La nueva ley de datos personales ya no parte en diciembre de 2026. Qué cambió, qué ley rige mientras tanto y por dónde empezar sin gastar de más.",
    respuesta: "La Ley 21.719 comienza a regir el 15 de octubre de 2027. La fecha original era el 1 de diciembre de 2026, pero la Ley 21.855, publicada el 23 de noviembre de 2026, la postergó. Hasta entonces sigue vigente la Ley 19.628. El primer paso es hacer una lista de los datos que guarda tu empresa, dónde están y para qué los usas.",
    secciones: [
      { id: "que-cambio", h2: "Qué cambió con la postergación", html: `
<p>Durante 2026 muchas empresas se prepararon para el 1 de diciembre. Días antes, el Congreso aprobó postergar la ley y la nueva fecha quedó publicada en el Diario Oficial.</p>
<table>
<thead><tr><th>Tema</th><th>Cómo quedó</th></tr></thead>
<tbody>
<tr><td>Entrada en vigencia</td><td>15 de octubre de 2027</td></tr>
<tr><td>Ley que la postergó</td><td>Ley 21.855, publicada el 23 de noviembre de 2026</td></tr>
<tr><td>Qué rige hoy</td><td>La Ley 19.628, vigente desde 1999</td></tr>
<tr><td>Empresas de menor tamaño</td><td>Durante el primer año, la autoridad puede aplicar una amonestación escrita en vez de una multa</td></tr>
</tbody>
</table>
<p>Si encuentras una guía que todavía habla de diciembre de 2026, está desactualizada.</p>` },
      { id: "a-quien-aplica", h2: "A qué empresas les aplica", html: `
<p>A todas las que guardan datos de personas, sin importar su tamaño. Un dato personal es cualquier información que permite identificar a alguien: nombre, RUT, teléfono, correo, dirección o una conversación de WhatsApp.</p>
<p>Casi cualquier empresa los tiene en estos lugares:</p>
<ul>
<li>La planilla de clientes y el CRM.</li>
<li>Los formularios de la página web.</li>
<li>Los chats del teléfono de ventas.</li>
<li>Las carpetas de contratos, licencias y currículums.</li>
<li>Las grabaciones de las cámaras.</li>
</ul>` },
      { id: "que-exige", h2: "Qué exige la nueva ley", html: `
<ul>
<li><strong>Una razón válida para usar cada dato.</strong> Puede ser el consentimiento de la persona, un contrato o un interés legítimo que puedas demostrar.</li>
<li><strong>Responder a las personas.</strong> Pueden pedir acceso a sus datos, corregirlos, eliminarlos, oponerse a un uso, bloquearlos o llevárselos.</li>
<li><strong>Avisar si hay una filtración.</strong> Cuando existe riesgo para las personas, hay que informar a la autoridad sin demoras injustificadas.</li>
<li><strong>Cuidar la información.</strong> Con medidas de seguridad acordes al tipo de dato.</li>
</ul>
<p>La ley crea una Agencia de Protección de Datos Personales que fiscaliza y sanciona. Los topes de multa son 5.000 UTM para infracciones leves, 10.000 para graves y 20.000 para gravísimas. Son máximos, no montos automáticos.</p>` },
      { id: "plan", h2: "Un plan de seis pasos para prepararte", html: `
<ol>
<li><strong>Haz el inventario.</strong> Una planilla con cinco columnas: qué dato, de quién, dónde está, para qué se usa y quién lo ve.</li>
<li><strong>Borra lo que no necesitas.</strong> Los currículums de hace seis años son un riesgo y no aportan nada.</li>
<li><strong>Cierra los accesos.</strong> Que cada persona vea solo lo de su cargo. Quita los permisos de quienes ya no trabajan contigo.</li>
<li><strong>Revisa tus formularios.</strong> Pide solo lo necesario y explica para qué lo usarás.</li>
<li><strong>Define quién responde.</strong> Un correo y un responsable para las solicitudes de las personas.</li>
<li><strong>Escribe qué harás ante una filtración.</strong> A quién se avisa, quién corta los accesos y quién habla con los clientes.</li>
</ol>
<p>Los tres primeros no requieren contratar nada. Se pueden hacer en una semana y ya bajan el riesgo.</p>` },
      { id: "errores", h2: "Errores comunes al prepararse", html: `
<ul>
<li><strong>Copiar la política de privacidad de otra empresa.</strong> Si dice algo que no haces, te compromete.</li>
<li><strong>Partir por comprar un programa.</strong> Sin inventario, nadie sabe qué tiene que resolver ese programa.</li>
<li><strong>Dejarlo solo en manos del abogado.</strong> La mitad del trabajo está en los sistemas: permisos, respaldos y registros.</li>
<li><strong>Guardar los datos de clientes en teléfonos personales.</strong> Cuando esa persona se va, los datos se van con ella.</li>
</ul>
<p>Esta guía es informativa y no reemplaza una asesoría legal.</p>` },
    ],
    faq: [
      { q: "¿Cuándo entra en vigencia la Ley 21.719?", a: "El 15 de octubre de 2027. La Ley 21.855 la postergó desde el 1 de diciembre de 2026." },
      { q: "¿Una pyme también tiene que cumplir?", a: "Sí. El tamaño no te deja fuera de la ley. Lo que existe para las empresas de menor tamaño es la posibilidad de recibir una amonestación escrita en vez de una multa durante el primer año." },
      { q: "¿Puedo seguir escribiendo por WhatsApp a mis clientes?", a: "Sí, si tienes una razón válida para hacerlo, usas el dato para lo que lo pediste y respetas a quien pide que no le escribas más." },
    ],
    fuentes: [["Ley 21.855 y nueva fecha, estudio AZ", "https://www.az.cl/ley-de-proteccion-de-datos-personales-congreso-aprueba-postergacion-de-su-entrada-en-vigencia-al-15-de-octubre-de-2027/"], ["Ley 21.855 en la Biblioteca del Congreso Nacional", "https://www.bcn.cl/leychile/navegar?idNorma=1230520"], ["Ficha de la Ley 21.719, Biblioteca del Congreso Nacional", "https://www.bcn.cl/balance-legislativo/detalle/ficha_LEY_21719_2024-12-13"]],
    relacionados: ["respaldo-de-informacion-regla-3-2-1", "planilla-de-clientes-se-queda-corta", "como-elegir-un-crm"],
  },
  {
    slug: "respaldo-de-informacion-regla-3-2-1",
    titulo: "Respaldo de información para empresas: la regla 3, 2, 1 explicada",
    seoTitulo: "Respaldo de información para empresas: regla 3-2-1",
    desc: "Cómo respaldar la información de tu empresa con la regla 3-2-1: cuántas copias tener, dónde guardarlas, cada cuánto y cómo comprobar que sirven.",
    clave: "respaldo de información para empresas",
    categoria: "Tecnología", solucion: "servers", min: 6, destacado: false,
    extracto: "Tener los archivos en la nube no siempre es tener un respaldo. Cuántas copias necesitas, dónde van y cómo probar que funcionan.",
    respuesta: "La regla 3, 2, 1 consiste en tener tres copias de la información importante, en dos tipos de almacenamiento distintos y una de ellas fuera de la oficina. Conviene que al menos una copia quede desconectada, para que un ataque no la alcance. Un respaldo solo cuenta cuando ya probaste recuperar archivos desde él.",
    secciones: [
      { id: "que-es", h2: "Qué es la regla 3, 2, 1", html: `
<ul>
<li><strong>Tres copias:</strong> la que usas todos los días y dos más.</li>
<li><strong>Dos medios distintos:</strong> por ejemplo, un equipo de almacenamiento en la oficina y un servicio en la nube.</li>
<li><strong>Una fuera de la oficina:</strong> para que un robo, un incendio o una inundación no se lleve todo.</li>
</ul>
<p>La agencia de ciberseguridad de Estados Unidos, CISA, la recomienda a las empresas. La idea es simple: que ningún accidente pueda dañar todas las copias a la vez.</p>` },
      { id: "nube", h2: "¿Tener todo en la nube ya es un respaldo?", html: `
<p>Depende. Las carpetas que se sincronizan copian también los errores. Si alguien borra una carpeta en su computador, desaparece en la nube. Si un virus cifra los archivos, la versión dañada se sube encima de la buena.</p>
<p>Muchos servicios guardan versiones anteriores durante un tiempo limitado. Revisa cuántos días son en tu plan. Si tu empresa podría darse cuenta de una pérdida dos meses después, ese plazo tiene que ser mayor.</p>
<table>
<thead><tr><th>Situación</th><th>Carpeta sincronizada</th><th>Respaldo separado</th></tr></thead>
<tbody>
<tr><td>Se daña un computador</td><td>Sirve</td><td>Sirve</td></tr>
<tr><td>Alguien borra una carpeta y nadie lo nota en meses</td><td>Puede no servir</td><td>Sirve</td></tr>
<tr><td>Un virus cifra los archivos</td><td>Puede no servir</td><td>Sirve, si está desconectado</td></tr>
<tr><td>Pierdes acceso a la cuenta</td><td>No sirve</td><td>Sirve</td></tr>
</tbody>
</table>` },
      { id: "que-respaldar", h2: "Qué respaldar y cada cuánto", html: `
<p>Hazte dos preguntas por cada tipo de información. ¿Cuánto trabajo puedo perder? ¿Cuánto tiempo puedo estar sin ella? Las respuestas definen todo lo demás.</p>
<table>
<thead><tr><th>Información</th><th>Frecuencia razonable</th></tr></thead>
<tbody>
<tr><td>Facturación, ventas e inventario</td><td>Todos los días, o varias veces al día</td></tr>
<tr><td>Archivos de trabajo y proyectos</td><td>Todos los días</td></tr>
<tr><td>Correo</td><td>Todos los días</td></tr>
<tr><td>Página web y tienda</td><td>Cada semana y antes de cada cambio grande</td></tr>
<tr><td>Configuración de equipos y redes</td><td>Cada vez que cambia</td></tr>
</tbody>
</table>
<p>Es una guía general. Una clínica o una constructora puede necesitar más.</p>` },
      { id: "secuestro", h2: "Cómo protegerte de un secuestro de información", html: `
<p>En este tipo de ataque, un programa cifra los archivos y alguien pide dinero para devolverlos. Muchas variantes buscan primero los respaldos conectados a la red, porque saben que son tu salida.</p>
<p>Por eso CISA recomienda mantener copias cifradas y sin conexión. En la práctica hay dos caminos:</p>
<ul>
<li>Un disco que se conecta solo mientras se hace la copia y después se guarda.</li>
<li>Un servicio que impide modificar o borrar las copias durante un plazo definido.</li>
</ul>` },
      { id: "probar", h2: "Cómo comprobar que tu respaldo sirve", html: `
<ol>
<li>Elige tres archivos al azar de fechas distintas.</li>
<li>Recupéralos en otro computador, sin tocar los originales.</li>
<li>Ábrelos y revisa que estén completos.</li>
<li>Anota cuánto demoraste.</li>
<li>Repítelo cada tres meses y una vez al año recupera un sistema entero.</li>
</ol>
<p>Si nadie en la empresa sabe hacer estos pasos, ese es el primer problema por resolver.</p>` },
    ],
    faq: [
      { q: "¿Sirve un disco externo como respaldo?", a: "Sirve como una de las copias, no como la única. Se puede caer, perder o robar. Combínalo con una copia fuera de la oficina." },
      { q: "¿Quién debería estar a cargo?", a: "Una persona con nombre, aunque el trabajo lo haga un proveedor. Esa persona recibe el aviso cuando una copia falla." },
      { q: "¿Cuánto tiempo hay que guardar las copias?", a: "Depende de tus obligaciones y del tipo de dato. La información tributaria y laboral tiene plazos legales, así que revísalo con tu contador." },
    ],
    fuentes: [["Respaldo de datos para empresas, CISA (en inglés)", "https://www.cisa.gov/back-business-data"], ["Guía contra el secuestro de información, CISA (en inglés)", "https://www.cisa.gov/stopransomware/ransomware-guide"]],
    relacionados: ["servidor-propio-o-nube", "ley-21719-proteccion-de-datos", "computadores-para-empresas-como-elegir"],
  },
  {
    slug: "servidor-propio-o-nube",
    titulo: "Servidor propio o nube: cómo elegir según tu empresa",
    seoTitulo: "Servidor propio o nube: cómo elegir para tu empresa",
    desc: "Servidor propio, nube o una combinación: en qué se diferencian, cuándo conviene cada uno y las ocho preguntas para decidir en tu empresa.",
    clave: "servidor propio o nube para empresas",
    categoria: "Tecnología", solucion: "servers", min: 6, destacado: false,
    extracto: "La respuesta depende del tamaño de tus archivos, de tu conexión y de quién va a mantenerlo. Una comparación directa y ocho preguntas para decidir.",
    respuesta: "La nube conviene cuando el equipo trabaja desde varios lugares y no quieres mantener equipos. Un servidor propio conviene cuando mueves archivos muy pesados, usas un programa que lo exige o necesitas seguir trabajando si se corta internet. Muchas empresas usan ambos: servidor en la oficina y copia en la nube.",
    secciones: [
      { id: "diferencia", h2: "La diferencia en simple", html: `
<p>Un servidor es un computador que guarda información y programas para que los use todo el equipo. Puede estar en tu oficina o en el centro de datos de otra empresa.</p>
<p>Con un servidor propio compras el equipo y lo mantienes. Con la nube arriendas la capacidad y pagas mes a mes. En los dos casos alguien tiene que administrar usuarios, permisos y respaldos.</p>` },
      { id: "comparacion", h2: "Servidor propio, nube o ambos", html: `
<table>
<thead><tr><th></th><th>Servidor propio</th><th>Nube</th><th>Ambos</th></tr></thead>
<tbody>
<tr><td>Inversión inicial</td><td>Alta</td><td>Baja</td><td>Media</td></tr>
<tr><td>Pago mensual</td><td>Bajo: energía y mantención</td><td>Crece con el uso</td><td>Medio</td></tr>
<tr><td>Si se corta internet</td><td>Sigues trabajando en la oficina</td><td>Te detienes</td><td>Sigues con lo local</td></tr>
<tr><td>Trabajo a distancia</td><td>Requiere una conexión segura</td><td>Directo</td><td>Directo en lo que esté en la nube</td></tr>
<tr><td>Archivos pesados</td><td>Rápido</td><td>Depende de tu conexión</td><td>Rápido</td></tr>
<tr><td>Crecer</td><td>Comprar piezas o equipos</td><td>Cambiar de plan</td><td>Flexible</td></tr>
</tbody>
</table>` },
      { id: "cuando-propio", h2: "Cuándo conviene un servidor propio", html: `
<ul>
<li>Tu equipo edita video, planos o modelos 3D guardados en un lugar compartido.</li>
<li>Usas un programa de gestión que solo funciona en un servidor local.</li>
<li>Tu conexión a internet falla o es lenta.</li>
<li>Una operación, como una planta o una bodega, no puede detenerse por un corte.</li>
</ul>
<p>También necesitas un lugar ventilado y cerrado, respaldo de energía y alguien que lo revise.</p>` },
      { id: "cuando-nube", h2: "Cuándo conviene la nube", html: `
<ul>
<li>Trabajan en documentos, planillas y correo.</li>
<li>Tienen varias sucursales o personas en terreno.</li>
<li>La cantidad de usuarios cambia durante el año.</li>
<li>No hay nadie que pueda hacerse cargo de un equipo.</li>
</ul>
<p>Antes de contratar, pregunta cuánto cuesta sacar tu información. Entrar suele ser barato y salir no siempre.</p>` },
      { id: "preguntas-para-decidir", h2: "Ocho preguntas para decidir", html: `
<ol>
<li>¿Cuántas personas usan los archivos al mismo tiempo?</li>
<li>¿Cuánto pesan en total y cuánto crecen al año?</li>
<li>¿Qué programas exigen un servidor local?</li>
<li>¿Qué pasa si no hay internet durante cuatro horas?</li>
<li>¿Quién trabaja fuera de la oficina?</li>
<li>¿Hay un lugar seguro y ventilado para el equipo?</li>
<li>¿Quién lo va a mantener?</li>
<li>¿Dónde quedarán las copias de respaldo?</li>
</ol>
<p>Compara el costo a cinco años, no el del primer mes. Suma equipos, licencias, energía, soporte y el trabajo de migrar.</p>` },
    ],
    faq: [
      { q: "¿Un servidor propio es más seguro que la nube?", a: "Ninguno es más seguro por sí solo. La diferencia la hacen los permisos, las actualizaciones y los respaldos. Un servidor propio sin mantención es un riesgo." },
      { q: "¿Cuánto dura un servidor?", a: "Suele planificarse para unos cinco años. Después es más difícil conseguir repuestos y garantía, así que conviene tener el reemplazo presupuestado." },
      { q: "¿Se puede partir en la nube y cambiar después?", a: "Sí. Ordena las carpetas y los permisos desde el comienzo, porque es lo que más demora en una migración." },
    ],
    fuentes: [],
    relacionados: ["respaldo-de-informacion-regla-3-2-1", "wifi-lento-en-la-oficina", "computadores-para-empresas-como-elegir"],
  },
  {
    slug: "computadores-para-empresas-como-elegir",
    titulo: "Qué computador comprar para cada cargo de tu empresa",
    seoTitulo: "Computadores para empresas: cómo elegir por cargo",
    desc: "Cómo elegir computadores para tu empresa según el cargo: administración, diseño, ingeniería, video y terreno. Memoria, procesador y errores al comprar.",
    clave: "computadores para empresas",
    categoria: "Tecnología", solucion: "computers", min: 6, destacado: false,
    extracto: "Comprar el mismo equipo para todos sale caro: a unos les sobra y a otros no les alcanza. Qué mirar en cada cargo y qué revisar antes de pagar.",
    respuesta: "Elige el computador según los programas que usa cada persona. Para administración y ventas basta un equipo liviano con 16 GB de memoria. Diseño necesita una buena pantalla. Ingeniería y video necesitan más memoria y tarjeta gráfica. En terreno importan la batería y la resistencia. Que todos vengan con Windows 11 o un sistema con soporte vigente.",
    secciones: [
      { id: "por-cargo", h2: "Qué necesita cada cargo", html: `
<table>
<thead><tr><th>Cargo</th><th>Lo más importante</th><th>Memoria sugerida</th><th>Tarjeta gráfica dedicada</th></tr></thead>
<tbody>
<tr><td>Administración y ventas</td><td>Peso, batería y cámara</td><td>16 GB</td><td>No</td></tr>
<tr><td>Diseño</td><td>Pantalla con buen color</td><td>32 GB</td><td>Recomendable</td></tr>
<tr><td>Ingeniería y planos</td><td>Procesador y gráfica</td><td>32 a 64 GB</td><td>Sí, según el programa</td></tr>
<tr><td>Edición de video</td><td>Gráfica y disco rápido</td><td>32 a 64 GB</td><td>Sí</td></tr>
<tr><td>Terreno</td><td>Resistencia y batería</td><td>16 GB</td><td>No</td></tr>
</tbody>
</table>
<p>Es nuestra recomendación para una compra que dure varios años. Revisa siempre los requisitos que publica el fabricante de cada programa.</p>` },
      { id: "windows", h2: "Revisa el sistema antes que el procesador", html: `
<p>El soporte de Windows 10 terminó el 14 de octubre de 2025. Un equipo que se queda ahí deja de recibir las correcciones de seguridad habituales.</p>
<p>Windows 11 pide un procesador compatible de 64 bits, 4 GB de memoria, 64 GB de almacenamiento y un chip de seguridad llamado TPM 2.0. Con ese mínimo el equipo enciende, pero no es cómodo para trabajar.</p>
<p>Si vas a comprar equipos usados, comprueba primero que sean compatibles. Muchos se venden baratos justamente porque no lo son.</p>` },
      { id: "ia", h2: "¿Vale la pena un computador para inteligencia artificial?", html: `
<p>Microsoft llama Copilot+ a los equipos con un chip capaz de ejecutar funciones de inteligencia artificial en el mismo computador. Exigen al menos 16 GB de memoria y 256 GB de almacenamiento.</p>
<p>Si tu equipo usa asistentes por internet, no lo necesitas: ese trabajo ocurre en otro lugar. Puede tener sentido si el equipo ya calza en precio o si usarás funciones que trabajan sin conexión.</p>` },
      { id: "notebook-o-escritorio", h2: "Notebook o computador de escritorio", html: `
<p>Con el mismo presupuesto, un equipo de escritorio rinde más, se repara más fácil y permite cambiar piezas. Un notebook permite moverse.</p>
<p>Para quien pasa el día en la oficina frente a planos o videos, suele convenir el de escritorio. Para quien visita clientes, el notebook con un monitor en su puesto.</p>` },
      { id: "antes-de-pagar", h2: "Qué revisar antes de pagar", html: `
<ol>
<li><strong>Garantía:</strong> cuánto dura y quién la responde en Chile.</li>
<li><strong>Ampliaciones:</strong> si se puede agregar memoria o cambiar el disco. En muchos notebooks la memoria viene soldada.</li>
<li><strong>Conexiones:</strong> que calcen con los monitores y proyectores que ya tienes.</li>
<li><strong>Licencias:</strong> sistema y programas a nombre de la empresa.</li>
<li><strong>Entrega:</strong> quién instala programas, traspasa archivos y borra el equipo antiguo.</li>
<li><strong>Repuesto:</strong> al menos un equipo de reserva si el equipo es grande.</li>
</ol>` },
    ],
    faq: [
      { q: "¿Cada cuánto conviene renovar los computadores?", a: "Muchas empresas planifican entre cuatro y cinco años. Más útil que la edad es mirar si el sistema tiene soporte, si hay repuestos y cuánto tiempo pierde la persona esperando." },
      { q: "¿8 GB de memoria alcanzan?", a: "Para tareas muy simples, sí. Con navegador, correo, planillas y videollamadas abiertos al mismo tiempo se queda corto. Para una compra nueva preferimos 16 GB." },
      { q: "¿Conviene comprar todos los equipos iguales?", a: "Conviene tener pocos modelos, uno por tipo de cargo. Así el soporte y los repuestos son más simples sin pagar de más." },
    ],
    fuentes: [["Fin del soporte de Windows 10, Microsoft (en inglés)", "https://www.microsoft.com/en-us/windows/end-of-support"], ["Requisitos de Windows 11, Microsoft (en inglés)", "https://www.microsoft.com/en-us/windows/windows-11-specifications"]],
    relacionados: ["servidor-propio-o-nube", "wifi-lento-en-la-oficina", "respaldo-de-informacion-regla-3-2-1"],
  },
  {
    slug: "wifi-lento-en-la-oficina",
    titulo: "WiFi lento en la oficina: cómo encontrar la causa y arreglarla",
    seoTitulo: "WiFi lento en la oficina: causas y soluciones",
    desc: "El WiFi de la oficina va lento o se corta. Una prueba de 15 minutos para encontrar la causa y qué hacer en cada caso, antes de contratar más internet.",
    clave: "wifi lento en la oficina",
    categoria: "Tecnología", solucion: "office", min: 5, destacado: false,
    extracto: "Contratar más velocidad no arregla una sala donde no llega la señal. Una prueba de quince minutos para saber qué está fallando.",
    respuesta: "Mide la velocidad con un computador conectado por cable y después por WiFi en el mismo lugar. Si por cable también va lento, el problema es la conexión contratada. Si por cable va bien, el problema es la red interna: distancia, muros, interferencia o demasiados equipos en un solo router.",
    secciones: [
      { id: "prueba", h2: "La prueba de quince minutos", html: `
<ol>
<li>Conecta un computador por cable al router y mide la velocidad. Anótala.</li>
<li>Desconecta el cable y mide por WiFi al lado del router.</li>
<li>Repite en la sala de reuniones, en el puesto más lejano y donde más se quejan.</li>
<li>Vuelve a medir a la hora de más trabajo.</li>
</ol>
<table>
<thead><tr><th>Lo que ves</th><th>Causa probable</th></tr></thead>
<tbody>
<tr><td>Lento por cable y por WiFi</td><td>El plan contratado o el proveedor</td></tr>
<tr><td>Bien por cable, lento al lado del router</td><td>Router antiguo o mal configurado</td></tr>
<tr><td>Bien cerca, mal lejos</td><td>Distancia y muros</td></tr>
<tr><td>Bien temprano, mal al mediodía</td><td>Demasiados equipos conectados o alguien subiendo archivos</td></tr>
<tr><td>Se corta al caminar</td><td>Los equipos no pasan bien de un punto a otro</td></tr>
</tbody>
</table>` },
      { id: "gratis", h2: "Qué puedes arreglar sin comprar nada", html: `
<ul>
<li>Saca el router del mueble, del suelo y de la esquina. Ponlo en alto y al centro.</li>
<li>Aléjalo del microondas, de espejos y de estructuras metálicas.</li>
<li>Conecta por cable lo que no se mueve: computadores de escritorio, impresoras y televisores.</li>
<li>Usa la red de 5 GHz cerca del router y la de 2,4 GHz lejos. La primera es más rápida y la segunda atraviesa mejor los muros.</li>
<li>Actualiza el sistema del router.</li>
</ul>` },
      { id: "repetidor", h2: "Repetidor o punto de acceso", html: `
<p>Un repetidor toma la señal que le llega y la vuelve a emitir. Es barato y sirve para una zona puntual, pero reparte la misma capacidad.</p>
<p>Un punto de acceso se conecta por cable y crea su propia señal. Es la solución adecuada para una oficina con varias salas o muchas personas. Requiere cableado, y ese cableado sirve durante años.</p>` },
      { id: "separar", h2: "Separa las visitas de tu red", html: `
<p>Crea una red para visitas y otra para el trabajo. Quien viene a una reunión no necesita llegar a tus impresoras ni a tus carpetas compartidas.</p>
<p>Haz lo mismo con cámaras, televisores y otros equipos conectados. Y cambia la clave cuando alguien deja la empresa.</p>` },
      { id: "cuando-pedir-ayuda", h2: "Cuándo pedir ayuda", html: `
<p>Cuando hay más de un piso, muros de hormigón, salas de videollamada o una bodega con estanterías metálicas. En esos casos conviene medir la cobertura en terreno antes de comprar equipos. Sin esa medición se compra a ciegas.</p>
<p>Pide que te entreguen un plano con los puntos, el cableado rotulado y las claves a nombre de tu empresa.</p>` },
    ],
    faq: [
      { q: "¿Cuántas personas soporta un router?", a: "Depende del equipo y del uso. Los routers que entrega el proveedor están pensados para una casa. En una oficina con videollamadas simultáneas se saturan mucho antes de su máximo teórico." },
      { q: "¿Sirve contratar más velocidad?", a: "Solo si por cable también va lento. Si el problema es la cobertura, seguirás igual y pagarás más." },
      { q: "¿El WiFi puede ser tan estable como el cable?", a: "Para lo que no se mueve, el cable sigue siendo mejor. El WiFi es para notebooks y teléfonos." },
    ],
    fuentes: [],
    relacionados: ["servidor-propio-o-nube", "computadores-para-empresas-como-elegir", "respaldo-de-informacion-regla-3-2-1"],
  },
  {
    slug: "software-a-medida-o-programa-listo",
    titulo: "Software a medida o programa listo: cuándo conviene cada uno",
    seoTitulo: "Software a medida o programa listo: cuál conviene",
    desc: "Cuándo conviene desarrollar software a medida y cuándo basta un programa del mercado. Señales, costos que se olvidan y qué exigir en el contrato.",
    clave: "software a medida para empresas",
    categoria: "Tecnología", solucion: "software", min: 7, destacado: false,
    extracto: "Desarrollar algo que ya existe es botar plata. Forzar tu operación dentro de un programa que no calza también. Cómo saber en qué caso estás.",
    respuesta: "Un programa listo conviene cuando tu proceso se parece al de otras empresas, como la contabilidad o las remuneraciones. El software a medida conviene cuando el proceso es propio, se repite todos los días y hoy se resuelve con planillas o copiando datos. Entre ambos existe un tercer camino: conectar las herramientas que ya tienes.",
    secciones: [
      { id: "tres-caminos", h2: "Los tres caminos", html: `
<table>
<thead><tr><th></th><th>Programa listo</th><th>Integración</th><th>Desarrollo a medida</th></tr></thead>
<tbody>
<tr><td>Qué es</td><td>Pagas por usar algo que ya existe</td><td>Se conectan los sistemas que tienes</td><td>Se construye para tu proceso</td></tr>
<tr><td>Partida</td><td>Días</td><td>Semanas</td><td>Semanas o meses</td></tr>
<tr><td>Se adapta a tus reglas</td><td>Hasta donde permita</td><td>En parte</td><td>Sí</td></tr>
<tr><td>Costo principal</td><td>Mensualidad por usuario</td><td>Conexión y mantención</td><td>Desarrollo y mantención</td></tr>
<tr><td>Riesgo</td><td>Que no calce o suba de precio</td><td>Que cambie uno de los sistemas</td><td>Que se defina mal al inicio</td></tr>
</tbody>
</table>` },
      { id: "senales", h2: "Señales de que necesitas algo propio", html: `
<ul>
<li>Tus reglas de precio o de operación no caben en ningún programa que hayas probado.</li>
<li>Alguien copia los mismos datos en dos o tres sistemas.</li>
<li>Una planilla se volvió tan importante que nadie se atreve a tocarla.</li>
<li>Un error en ese proceso cuesta plata: un cobro mal hecho, un plazo vencido o un stock equivocado.</li>
<li>Pagas varias licencias y usas una fracción de cada una.</li>
</ul>
<p>Si reconoces una sola, busca primero un programa listo. Con tres o más, vale la pena estudiar un desarrollo.</p>` },
      { id: "partir", h2: "Cómo partir sin arriesgar de más", html: `
<ol>
<li><strong>Elige un proceso.</strong> El que más duele, no todos.</li>
<li><strong>Escríbelo como es hoy.</strong> Con las excepciones, que son las que complican todo.</li>
<li><strong>Pide un prototipo.</strong> Pantallas que puedas recorrer antes de programar.</li>
<li><strong>Prueba con pocas personas.</strong> Con casos reales y durante algunas semanas.</li>
<li><strong>Recién ahí se amplía.</strong></li>
</ol>` },
      { id: "costos", h2: "Costos que casi todos olvidan", html: `
<ul>
<li>Traspasar y limpiar la información antigua.</li>
<li>El tiempo de tu equipo para explicar, probar y aprender.</li>
<li>Servidores y servicios de terceros.</li>
<li>Correcciones y mejoras después de la entrega.</li>
</ul>
<p>Pide que cada uno aparezca en la propuesta, aunque sea para decir que no está incluido.</p>` },
      { id: "contrato", h2: "Qué exigir en el contrato", html: `
<ul>
<li>De quién es el código y cuándo te lo entregan.</li>
<li>Que las cuentas de servidores y dominios estén a nombre de tu empresa.</li>
<li>Entregas parciales que puedas revisar, con pagos asociados a ellas.</li>
<li>Qué es una corrección y qué es un cambio nuevo.</li>
<li>Cuánto demora la respuesta cuando algo falla.</li>
<li>Cómo se cuidan los datos de tus clientes.</li>
</ul>` },
    ],
    faq: [
      { q: "¿Cuánto demora un software a medida?", a: "Depende del alcance. Una herramienta acotada puede estar en semanas y un sistema con varias áreas toma meses. Desconfía de un plazo cerrado antes de haber revisado tu proceso." },
      { q: "¿Qué pasa si cambio de proveedor?", a: "Si tienes el código, la documentación y las cuentas a tu nombre, otro equipo puede continuar. Por eso hay que dejarlo escrito desde el inicio." },
      { q: "¿Sirve una herramienta sin código?", a: "Para probar una idea o resolver algo interno, sí. Revisa antes sus límites de usuarios, de datos y cuánto cuesta crecer." },
    ],
    fuentes: [],
    relacionados: ["planilla-de-clientes-se-queda-corta", "como-elegir-un-crm", "medula-el-cerebro-de-tu-empresa"],
  },
  {
    slug: "agente-de-ia-para-whatsapp",
    titulo: "Agente de IA para WhatsApp: qué puede hacer, qué no y cuánto cobra Meta",
    seoTitulo: "Agente de IA para WhatsApp: qué hace y qué cobra Meta",
    desc: "Qué puede hacer un agente de IA en el WhatsApp de tu empresa, qué debe quedar en manos de una persona y cómo cobra Meta los mensajes desde octubre de 2026.",
    clave: "agente de IA para WhatsApp",
    categoria: "Inteligencia artificial", solucion: "track", min: 7, destacado: false,
    extracto: "Responder a las once de la noche es la parte fácil. Lo difícil es que responda bien y sepa cuándo llamar a una persona. Qué pedir y qué cobra Meta.",
    respuesta: "Un agente de IA para WhatsApp responde preguntas frecuentes, pide los datos necesarios, agenda y deriva a una persona. No debería inventar precios, prometer plazos ni cerrar negociaciones delicadas. Además del servicio, Meta cobra por mensajes: desde octubre de 2026 cada número tiene 1.000 mensajes de servicio gratis al mes y después paga por cada uno.",
    secciones: [
      { id: "diferencia", h2: "Agente de IA, bot de botones y respuesta automática", html: `
<table>
<thead><tr><th></th><th>Respuesta automática</th><th>Bot de botones</th><th>Agente de IA</th></tr></thead>
<tbody>
<tr><td>Cómo funciona</td><td>Un texto fijo</td><td>Un menú de opciones</td><td>Entiende lo que escribe la persona</td></tr>
<tr><td>Audios y mensajes largos</td><td>No</td><td>No</td><td>Sí, si está preparado</td></tr>
<tr><td>Agenda</td><td>No</td><td>A veces</td><td>Sí, si está conectado</td></tr>
<tr><td>Riesgo</td><td>No resuelve</td><td>La persona se aburre</td><td>Responder algo incorrecto</td></tr>
<tr><td>Conviene con</td><td>Pocos mensajes</td><td>Trámites iguales</td><td>Muchas consultas parecidas</td></tr>
</tbody>
</table>` },
      { id: "que-hacer", h2: "Qué dejarle al agente y qué a una persona", html: `
<p><strong>Al agente:</strong> horarios, ubicación, requisitos, disponibilidad, primeras preguntas, agenda y recordatorios.</p>
<p><strong>A una persona:</strong> reclamos, descuentos, casos médicos o legales, clientes molestos y cualquier compromiso que no esté escrito.</p>
<p>La regla que usamos es simple. Si la respuesta está en un documento aprobado por la empresa, puede responder el agente. Si alguien tiene que decidir, responde una persona.</p>` },
      { id: "preparar", h2: "Qué necesitas tener listo", html: `
<ol>
<li>Las veinte preguntas que más se repiten, con su respuesta aprobada.</li>
<li>Los datos que sí o sí hay que pedir. Pocos: cada pregunta de más pierde gente.</li>
<li>La agenda que puede usar y las horas disponibles.</li>
<li>El nombre de quien recibe cada tipo de consulta.</li>
<li>La lista de lo que no puede decir.</li>
</ol>
<p>Pruébalo antes con mensajes reales, incluidos los mal escritos y los audios.</p>` },
      { id: "costo-meta", h2: "Qué cobra Meta por los mensajes", html: `
<p>Los sistemas conectados usan la plataforma de WhatsApp para empresas, que es distinta de la aplicación gratuita del teléfono. Ahí Meta cobra por mensaje entregado:</p>
<ul>
<li><strong>Los mensajes que te envían tus clientes</strong> no se cobran.</li>
<li><strong>Las respuestas dentro de las 24 horas</strong> desde el último mensaje del cliente son mensajes de servicio. Cada número tiene 1.000 gratis al mes. Desde el siguiente se cobran, a partir del 1 de octubre de 2026.</li>
<li><strong>Las plantillas</strong> son mensajes aprobados por Meta y son la única forma de escribir pasadas esas 24 horas. Se cobran según su tipo y el país.</li>
<li><strong>Si la persona llegó desde un anuncio</strong> que abre WhatsApp, existe un período con mensajes sin costo cuando le respondes a tiempo.</li>
</ul>
<p>Las tarifas cambian varias veces al año. Pide que tu propuesta separe el servicio de lo que cobra Meta.</p>` },
      { id: "permitido", h2: "¿Meta permite usar inteligencia artificial?", html: `
<p>Las condiciones de la plataforma prohíben ofrecer por WhatsApp un asistente de uso general, donde la inteligencia artificial es el producto. Esa restricción apunta a la función principal del servicio, no a una función de apoyo. Un agente que atiende consultas de tu propia empresa es un caso distinto.</p>
<p>Evita además las conexiones no oficiales que leen un código QR como si fueran un teléfono. Pueden terminar con tu número bloqueado.</p>` },
      { id: "medir", h2: "Cómo saber si está funcionando", html: `
<ul>
<li>Cuánto demora la primera respuesta.</li>
<li>Cuántas conversaciones llegan a una reunión o a una venta.</li>
<li>Cuántas tuvo que tomar una persona y por qué.</li>
<li>Qué preguntas no supo responder.</li>
</ul>
<p>Lee treinta conversaciones al mes. Es la forma más rápida de encontrar qué corregir.</p>` },
    ],
    faq: [
      { q: "¿El cliente debe saber que habla con una IA?", a: "Sí, recomendamos decirlo al comienzo y ofrecer siempre la opción de hablar con una persona. Evita malos ratos y genera confianza." },
      { q: "¿Puedo usar mi número actual?", a: "En general sí, pero requiere conectarlo a la plataforma de Meta. Antes hay que revisar en qué aplicación está hoy y respaldar los chats." },
      { q: "¿Reemplaza a mis vendedores?", a: "No. Les entrega conversaciones con los datos ya pedidos, para que dediquen el tiempo a vender." },
    ],
    fuentes: [["Precios de la plataforma de WhatsApp, Meta (en inglés)", "https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing"], ["Condiciones de WhatsApp para empresas, Meta", "https://www.facebook.com/legal/Meta-Terms-for-WhatsApp-Business-Platform"]],
    relacionados: ["whatsapp-business-o-crm", "te-escribieron-anoche", "primer-mensaje-respuesta"],
  },
  {
    slug: "como-elegir-un-crm",
    titulo: "Cómo elegir un CRM para tu empresa sin equivocarte",
    seoTitulo: "Cómo elegir un CRM para tu empresa: guía práctica",
    desc: "Guía para elegir un CRM: qué definir antes, qué funciones importan, una prueba de una semana con casos reales y preguntas para el proveedor.",
    clave: "cómo elegir un CRM",
    categoria: "Ventas", solucion: "arm", min: 6, destacado: false,
    extracto: "El mejor CRM es el que tu equipo va a usar. Cómo definir lo que necesitas, probarlo en una semana y evitar un contrato que no puedas dejar.",
    respuesta: "Para elegir un CRM, primero escribe las etapas de tu venta y los datos que necesitas en cada una. Después prueba dos opciones durante una semana con diez clientes reales y con los vendedores que lo usarán. Elige la que se actualiza más rápido desde el teléfono, no la que tiene más funciones.",
    secciones: [
      { id: "antes", h2: "Antes de mirar programas", html: `
<p>Un CRM es el lugar donde queda cada cliente, cada conversación y cada venta pendiente. Si tu proceso no está claro, el programa solo va a mostrar el desorden.</p>
<p>Escribe esto en una hoja:</p>
<ol>
<li>Las etapas de tu venta, entre cuatro y seis. Por ejemplo: consulta, reunión, propuesta y cierre.</li>
<li>Qué tiene que pasar para avanzar de una a otra.</li>
<li>Los datos que de verdad usas para vender.</li>
<li>Por dónde llegan tus clientes: WhatsApp, correo, formularios o llamadas.</li>
<li>Qué quieres saber cada lunes.</li>
</ol>` },
      { id: "funciones", h2: "Funciones que importan y funciones que distraen", html: `
<table>
<thead><tr><th>Importa desde el primer día</th><th>Puede esperar</th></tr></thead>
<tbody>
<tr><td>Anotar desde el teléfono en segundos</td><td>Puntajes automáticos de clientes</td></tr>
<tr><td>Un responsable y una próxima acción por cliente</td><td>Decenas de informes</td></tr>
<tr><td>Ver la conversación junto a la ficha</td><td>Automatizaciones complejas</td></tr>
<tr><td>Saber de dónde llegó cada cliente</td><td>Integraciones que nadie pidió</td></tr>
<tr><td>Exportar toda tu información</td><td>Colores y paneles a medida</td></tr>
</tbody>
</table>` },
      { id: "prueba", h2: "La prueba de una semana", html: `
<ol>
<li><strong>Lunes:</strong> carga diez clientes reales, con sus conversaciones.</li>
<li><strong>Martes a jueves:</strong> dos vendedores trabajan solo ahí, también desde la calle.</li>
<li><strong>Viernes:</strong> pide tres respuestas. ¿Quién quedó sin contacto? ¿Cuánto hay en propuestas? ¿De dónde vinieron?</li>
</ol>
<p>Si obtener esas respuestas exige una planilla aparte, no es el indicado. Pregunta también a los vendedores qué les molestó. Lo que molesta en la prueba se deja de usar al mes.</p>` },
      { id: "costo", h2: "El costo completo", html: `
<p>La mensualidad por usuario es solo una parte. Suma la implementación, el traspaso de datos, la capacitación, los usuarios extra y las conexiones con otros sistemas.</p>
<p>Revisa qué funciones están en el plan que te cotizaron. Es común que la que necesitas esté en el siguiente.</p>` },
      { id: "preguntas-proveedor", h2: "Preguntas para el proveedor", html: `
<ul>
<li>¿Cómo saco mi información si me voy, y en qué formato?</li>
<li>¿Dónde se guardan los datos y quién puede verlos?</li>
<li>¿Cómo se conecta con WhatsApp? ¿Es la conexión oficial?</li>
<li>¿Quién responde cuando algo falla y en qué horario?</li>
<li>¿Qué pasa con el precio cuando sume usuarios?</li>
</ul>` },
      { id: "adopcion", h2: "Cómo lograr que el equipo lo use", html: `
<p>La jefatura tiene que mirarlo primero. Si la reunión del lunes se hace con el CRM abierto, todos lo actualizan. Si se hace con una planilla aparte, nadie.</p>
<p>Parte con pocos campos obligatorios y elimina el registro antiguo en una fecha conocida por todos. Dos sistemas en paralelo terminan en ninguno.</p>` },
    ],
    faq: [
      { q: "¿Desde cuántos clientes necesito un CRM?", a: "No depende tanto de la cantidad. Depende de si más de una persona atiende, si las ventas toman varios contactos o si se te están quedando clientes sin respuesta." },
      { q: "¿Sirve un CRM gratuito?", a: "Sirve para partir y ordenar las etapas. Revisa el límite de usuarios y si puedes exportar tus datos." },
      { q: "¿Cuánto demora ponerlo en marcha?", a: "Depende de cuántos canales y datos haya que conectar. Un equipo chico con etapas claras avanza mucho más rápido que uno grande sin acuerdo sobre su proceso." },
    ],
    fuentes: [],
    relacionados: ["whatsapp-business-o-crm", "planilla-de-clientes-se-queda-corta", "agente-de-ia-para-whatsapp"],
  },
  {
    slug: "cuanto-invertir-en-publicidad",
    titulo: "Cuánto invertir en publicidad: cómo calcular tu presupuesto",
    seoTitulo: "Cuánto invertir en publicidad en Meta y Google",
    desc: "Cómo calcular cuánto invertir en publicidad en Meta y Google según tu ganancia por venta y tu porcentaje de cierre, con un ejemplo paso a paso.",
    clave: "cuánto invertir en publicidad",
    categoria: "Anuncios", solucion: "ads", min: 6, destacado: false,
    extracto: "No existe un monto correcto para todos. Existe una cuenta de cuatro pasos con tus propios números. La hacemos con un ejemplo.",
    respuesta: "Parte por la ganancia que te deja una venta y decide qué parte puedes gastar en conseguirla. Multiplica ese monto por las ventas que quieres lograr al mes y tendrás un presupuesto máximo. Si todavía no conoces tu porcentaje de cierre, usa el primer mes para medirlo con un monto que puedas perder sin problemas.",
    secciones: [
      { id: "cuenta", h2: "La cuenta en cuatro pasos", html: `
<ol>
<li><strong>Ganancia por venta.</strong> Precio sin IVA, menos el costo del producto o servicio, despacho y comisiones.</li>
<li><strong>Costo máximo por venta.</strong> Qué parte de esa ganancia aceptas gastar en publicidad.</li>
<li><strong>Costo máximo por contacto.</strong> El costo máximo por venta multiplicado por tu porcentaje de cierre.</li>
<li><strong>Presupuesto del mes.</strong> El costo máximo por venta multiplicado por las ventas que buscas.</li>
</ol>` },
      { id: "ejemplo", h2: "Un ejemplo con números", html: `
<p>Una empresa instala ventanas. Los montos son inventados, para mostrar la cuenta:</p>
<table>
<thead><tr><th>Dato</th><th>Valor</th></tr></thead>
<tbody>
<tr><td>Ganancia por instalación, antes de publicidad</td><td>$300.000</td></tr>
<tr><td>Máximo para conseguir cada venta (un tercio)</td><td>$100.000</td></tr>
<tr><td>De cada 10 contactos, compran</td><td>2</td></tr>
<tr><td><strong>Máximo por contacto</strong></td><td><strong>$20.000</strong></td></tr>
<tr><td>Ventas que busca al mes</td><td>8</td></tr>
<tr><td><strong>Presupuesto máximo del mes</strong></td><td><strong>$800.000</strong></td></tr>
</tbody>
</table>
<p>Fíjate en el cierre. Si compraran tres de cada diez, podría pagar $30.000 por contacto y seguir ganando lo mismo. Mejorar la atención también agranda tu presupuesto.</p>` },
      { id: "poco", h2: "Qué pasa si inviertes muy poco", html: `
<p>Las plataformas aprenden con resultados. En Meta se usa como referencia llegar a unos 50 resultados por semana en cada conjunto de anuncios para que la entrega se estabilice. Con un presupuesto chico repartido en muchas campañas, ninguna llega.</p>
<p>La salida es concentrar: menos campañas, una oferta clara y un resultado más frecuente de medir, como el contacto en vez de la compra.</p>` },
      { id: "diario", h2: "Cómo se gasta el presupuesto diario", html: `
<p>En Google Ads defines un promedio diario. Un día puede gastar hasta el doble, y otros días menos. En el mes, para la mayoría de las campañas, el tope es ese promedio multiplicado por 30,4. Con $20.000 diarios, el máximo mensual es de $608.000.</p>
<p>Por eso no conviene juzgar una campaña por un solo día.</p>` },
      { id: "primer-mes", h2: "Cómo planificar los primeros tres meses", html: `
<ul>
<li><strong>Primer mes: medir.</strong> Descubre cuánto cuesta un contacto y cuántos compran. No esperes que sea rentable.</li>
<li><strong>Segundo mes: corregir.</strong> Pausa lo que no trae compradores y prueba otra oferta o mensaje.</li>
<li><strong>Tercer mes: decidir.</strong> Con tus números, sube, mantén o detén.</li>
</ul>
<p>Sube de a poco cuando el costo por venta esté bajo tu máximo durante varias semanas.</p>` },
      { id: "otros-costos", h2: "Lo que no está en el presupuesto de anuncios", html: `
<p>Suma los impuestos, la producción de anuncios, la administración y el tiempo de quienes responden. Y revisa a dónde llega la gente. Pagar por visitas a una página lenta o a un WhatsApp que nadie contesta es la forma más rápida de perder la inversión.</p>` },
    ],
    faq: [
      { q: "¿Qué porcentaje de las ventas se destina a publicidad?", a: "Varía mucho según el rubro y el margen. Por eso preferimos partir de tu ganancia por venta, que sí puedes calcular, en vez de copiar el porcentaje de otra empresa." },
      { q: "¿Es mejor partir en Meta o en Google?", a: "Google sirve cuando la gente ya busca lo que vendes. Meta sirve para mostrar algo que todavía no están buscando." },
      { q: "¿En cuánto tiempo se ven resultados?", a: "Los contactos pueden llegar los primeros días. Saber si es rentable toma al menos lo que demora tu cliente en decidir la compra." },
    ],
    fuentes: [["Presupuesto diario promedio, Google Ads", "https://support.google.com/google-ads/answer/6385083?hl=es"], ["Límites de gasto, Google Ads", "https://support.google.com/google-ads/answer/10486637?hl=es"]],
    relacionados: ["anuncios-en-meta-mensajes-o-ventas", "google-ads-o-meta-ads", "primer-mensaje-respuesta"],
  },
  {
    slug: "google-ads-o-meta-ads",
    titulo: "Google Ads o Meta Ads: dónde anunciar según lo que vendes",
    seoTitulo: "Google Ads o Meta Ads: cuál conviene a tu empresa",
    desc: "Google Ads muestra tu empresa a quien ya busca. Meta Ads la muestra a quien aún no lo hace. Cómo elegir según tu producto, tu ticket y tu presupuesto.",
    clave: "Google Ads o Meta Ads",
    categoria: "Anuncios", solucion: "ads", min: 5, destacado: false,
    extracto: "Uno responde a una búsqueda y el otro interrumpe con algo interesante. Una tabla por tipo de negocio y cómo probar sin dividir mal la plata.",
    respuesta: "Elige Google Ads si las personas ya buscan lo que vendes, como un gasfíter o un arriendo de maquinaria. Elige Meta Ads si tu producto se entiende al verlo o si la gente todavía no sabe que existe. Con presupuesto para una sola plataforma, parte por la que calce mejor y agrega la otra cuando la primera sea rentable.",
    secciones: [
      { id: "diferencia", h2: "La diferencia principal", html: `
<p>En Google, la persona escribe lo que necesita y tu anuncio aparece como respuesta. La intención ya existe.</p>
<p>En Instagram y Facebook, la persona está mirando otra cosa. Tu anuncio tiene que ganarse su atención con una imagen, un video o una oferta.</p>
<table>
<thead><tr><th></th><th>Google Ads (búsqueda)</th><th>Meta Ads</th></tr></thead>
<tbody>
<tr><td>Momento</td><td>Está buscando</td><td>Está mirando</td></tr>
<tr><td>Lo que más pesa</td><td>Las palabras y la página</td><td>El anuncio</td></tr>
<tr><td>Límite</td><td>Cuánta gente busca</td><td>Cuánto dura la atención</td></tr>
<tr><td>Funciona bien con</td><td>Urgencias y servicios específicos</td><td>Productos visuales y ofertas</td></tr>
</tbody>
</table>` },
      { id: "por-negocio", h2: "Qué conviene según tu negocio", html: `
<table>
<thead><tr><th>Negocio</th><th>Partiríamos por</th><th>Por qué</th></tr></thead>
<tbody>
<tr><td>Urgencias del hogar</td><td>Google</td><td>Nadie espera a ver un anuncio</td></tr>
<tr><td>Ropa, decoración, regalos</td><td>Meta</td><td>Se compra al verlo</td></tr>
<tr><td>Servicios para empresas</td><td>Google</td><td>Buscan una solución concreta</td></tr>
<tr><td>Cursos y academias</td><td>Ambos</td><td>Unos buscan y otros se motivan</td></tr>
<tr><td>Producto nuevo</td><td>Meta</td><td>Aún no hay búsquedas</td></tr>
<tr><td>Restaurante o local</td><td>Perfil de Google y Meta</td><td>Cercanía y antojo</td></tr>
</tbody>
</table>
<p>Es un punto de partida según nuestra experiencia. Tus propios números mandan.</p>` },
      { id: "comprobar", h2: "Cómo comprobar si te buscan en Google", html: `
<ol>
<li>Escribe en Google lo que vendes y tu comuna. Mira si aparecen anuncios.</li>
<li>Revisa las sugerencias mientras escribes.</li>
<li>Usa el Planificador de palabras clave de Google Ads para ver volúmenes aproximados.</li>
<li>Pregunta a tus últimos diez clientes cómo te encontraron.</li>
</ol>` },
      { id: "juntos", h2: "Cómo usarlos juntos", html: `
<p>Una persona ve tu anuncio en Instagram, no compra y a la semana busca tu nombre en Google. Si miras solo el último clic, parecerá que Google hizo todo el trabajo.</p>
<p>Usa el mismo mensaje en ambos y anota en cada venta cómo llegó el cliente. Después mira el resultado total del mes, no solo lo que informa cada plataforma.</p>` },
      { id: "errores", h2: "Errores que salen caros", html: `
<ul>
<li>Dividir un presupuesto chico en partes iguales. Ninguna plataforma alcanza a aprender.</li>
<li>En Google, no revisar los términos de búsqueda. Terminas pagando por quienes buscan trabajo o cosas gratis.</li>
<li>En Meta, usar un solo anuncio durante meses.</li>
<li>Enviar todo el tráfico a la portada en vez de a la página del servicio.</li>
</ul>` },
    ],
    faq: [
      { q: "¿Cuál es más barato?", a: "El clic suele costar distinto, pero esa comparación engaña. Lo que importa es cuánto cuesta una venta en cada una." },
      { q: "¿Necesito página web para anunciar?", a: "En Meta puedes llevar a la gente a WhatsApp o a un formulario. En la búsqueda de Google, una buena página hace mucha diferencia." },
      { q: "¿Puedo administrarlo yo?", a: "Sí, sobre todo al comienzo y con una oferta. Reserva tiempo todas las semanas para revisar y corregir." },
    ],
    fuentes: [],
    relacionados: ["cuanto-invertir-en-publicidad", "anuncios-en-meta-mensajes-o-ventas", "google-maps"],
  },
  {
    slug: "que-publicar-en-instagram-empresa",
    titulo: "Qué publicar en el Instagram de tu empresa: 30 ideas y un calendario",
    seoTitulo: "Qué publicar en Instagram: 30 ideas para tu empresa",
    desc: "Qué publicar en el Instagram de tu empresa: 30 ideas ordenadas por objetivo, un calendario semanal simple y cómo saber qué contenido trae clientes.",
    clave: "qué publicar en Instagram empresa",
    categoria: "Contenido", solucion: "content", min: 7, destacado: false,
    extracto: "Las mejores ideas ya están en tu WhatsApp: son las preguntas de tus clientes. Treinta temas, un calendario que se puede cumplir y qué medir.",
    respuesta: "Publica lo que ayuda a una persona a decidirse: respuestas a preguntas frecuentes, trabajos terminados, comparaciones, precios o rangos y cómo es comprarte. Dos o tres publicaciones por semana que puedas sostener valen más que una diaria durante un mes. Parte por las diez preguntas que más te hacen.",
    secciones: [
      { id: "de-donde", h2: "De dónde salen las buenas ideas", html: `
<p>Abre el WhatsApp de ventas y anota las últimas veinte preguntas. Cada una es una publicación. Si alguien lo preguntó, otros diez se quedaron con la duda.</p>
<p>Suma los motivos por los que la gente no compra. “Es caro”, “no sé si me sirve” y “tengo que verlo con mi pareja” también son temas.</p>` },
      { id: "ideas", h2: "Treinta ideas ordenadas por objetivo", html: `
<h3>Para que te conozcan</h3>
<ol>
<li>El problema que resuelves, en una frase.</li>
<li>Un error común en tu rubro.</li>
<li>Un mito que escuchas todas las semanas.</li>
<li>Cómo se hace tu producto.</li>
<li>Un día de trabajo en la empresa.</li>
<li>Un dato útil de temporada.</li>
<li>Una comparación visual, bien hecho y mal hecho.</li>
<li>La historia de por qué partieron.</li>
<li>Una herramienta que usas y para qué sirve.</li>
<li>Lo que nadie cuenta de tu servicio.</li>
</ol>
<h3>Para que confíen</h3>
<ol start="11">
<li>Un trabajo antes y después.</li>
<li>Un caso con el problema, la solución y el resultado.</li>
<li>El comentario de un cliente, con su permiso.</li>
<li>Quién va a atender a la persona.</li>
<li>Qué hacen cuando algo sale mal.</li>
<li>Qué incluye la garantía.</li>
<li>Los materiales o marcas con las que trabajan.</li>
<li>Una pregunta difícil respondida sin rodeos.</li>
<li>Cuándo no conviene comprarte.</li>
<li>Un proyecto en desarrollo.</li>
</ol>
<h3>Para que compren</h3>
<ol start="21">
<li>Cómo se pide, paso a paso.</li>
<li>Qué incluye y qué no.</li>
<li>De qué depende el precio.</li>
<li>Cuál elegir según tu caso.</li>
<li>Plazos de entrega y zonas.</li>
<li>Formas de pago.</li>
<li>Las cinco preguntas antes de comprar.</li>
<li>Una oferta con fecha real.</li>
<li>El producto en uso.</li>
<li>Últimas horas o cupos, solo si es cierto.</li>
</ol>` },
      { id: "calendario", h2: "Un calendario que se puede cumplir", html: `
<table>
<thead><tr><th>Día</th><th>Objetivo</th><th>Formato</th></tr></thead>
<tbody>
<tr><td>Martes</td><td>Que te conozcan</td><td>Reel de 20 a 40 segundos</td></tr>
<tr><td>Jueves</td><td>Que confíen</td><td>Carrusel con un caso</td></tr>
<tr><td>Sábado</td><td>Que compren</td><td>Post o historia con el siguiente paso</td></tr>
</tbody>
</table>
<p>Graba un día al mes. Con tres o cuatro horas bien preparadas alcanza para varias semanas.</p>` },
      { id: "inicio", h2: "Cómo empezar cada publicación", html: `
<p>La primera frase decide si alguien sigue mirando. Di de inmediato para quién es y qué gana.</p>
<ul>
<li>Débil: “Hoy les queremos contar sobre nuestro nuevo servicio”.</li>
<li>Mejor: “Si tu bodega tiene humedad, revisa esto antes de pintar”.</li>
</ul>` },
      { id: "medir", h2: "Qué medir", html: `
<p>Los me gusta dicen poco. Mira los guardados, los envíos a otras personas, las visitas al perfil y, sobre todo, los mensajes. Pregunta a cada persona qué publicación vio.</p>
<p>A fin de mes elige las dos que más conversaciones trajeron y haz otra versión de cada una.</p>` },
    ],
    faq: [
      { q: "¿Cuántas veces por semana hay que publicar?", a: "Las que puedas sostener seis meses. Para la mayoría de las empresas, dos o tres publicaciones más algunas historias es un buen comienzo." },
      { q: "¿Tengo que salir en cámara?", a: "No es obligatorio. Ayuda, porque la gente confía en personas. También funcionan las manos trabajando, el producto en uso y una voz explicando." },
      { q: "¿Sirve usar inteligencia artificial?", a: "Sirve para ordenar ideas y hacer borradores. Lo que no puede inventar son tus casos, tus precios y tu experiencia, que es justamente lo que la gente quiere ver." },
    ],
    fuentes: [],
    relacionados: ["primer-mensaje-respuesta", "anuncios-en-meta-mensajes-o-ventas", "cuanto-invertir-en-publicidad"],
  },
  {
    slug: "aparecer-en-chatgpt-y-google",
    titulo: "Cómo aparecer en ChatGPT y en las respuestas de IA de Google",
    seoTitulo: "Cómo aparecer en ChatGPT y en la IA de Google",
    desc: "Qué ayuda a que ChatGPT y Google mencionen a tu empresa: acceso al sitio, páginas claras, datos coherentes y menciones de terceros. Y qué no sirve.",
    clave: "cómo aparecer en ChatGPT",
    categoria: "Web", solucion: "sites", min: 6, destacado: true,
    extracto: "No existe un truco ni un pago para salir primero. Existen cosas que puedes revisar hoy en tu página. Las separamos de las que te venden y no sirven.",
    respuesta: "Para aparecer en ChatGPT y en las respuestas de IA de Google, tu página tiene que ser accesible para sus buscadores, estar indexada y responder con claridad qué haces, dónde y para quién. Google dice que no exige archivos ni marcas especiales. También ayudan un perfil de Google completo, datos iguales en todas partes y otros sitios que te mencionen.",
    secciones: [
      { id: "como-eligen", h2: "De dónde sacan sus respuestas", html: `
<p>Estos sistemas combinan lo que aprendieron con lo que encuentran en la web en ese momento. Cuando alguien pregunta por un proveedor en su ciudad, suelen buscar páginas y mostrar enlaces a ellas.</p>
<p>Por eso el trabajo se parece mucho al de aparecer en Google. Nadie puede garantizarte un lugar en esas respuestas, porque cambian según la persona, la pregunta y el día.</p>` },
      { id: "acceso", h2: "Primero, que puedan entrar a tu sitio", html: `
<ol>
<li><strong>Revisa el archivo robots.txt.</strong> Está en tudominio.cl/robots.txt. Si bloquea a Googlebot o a OAI-SearchBot, te estás dejando fuera. OAI-SearchBot es el que usa OpenAI para las búsquedas de ChatGPT.</li>
<li><strong>Comprueba que Google te conoce.</strong> Busca site:tudominio.cl y mira qué páginas aparecen.</li>
<li><strong>Usa Search Console.</strong> Es gratis y muestra qué páginas están indexadas y con qué búsquedas llegan. Revisa ahí también que tu sitio esté incluido en las funciones de IA de la búsqueda.</li>
<li><strong>Que el texto sea texto.</strong> Lo que está dentro de una imagen se entiende peor.</li>
</ol>` },
      { id: "claridad", h2: "Después, que se entienda qué haces", html: `
<ul>
<li>Una página por servicio, con su nombre común. Si la gente busca “página web para empresas”, usa esas palabras.</li>
<li>La respuesta al comienzo y el detalle después.</li>
<li>Ciudad, zonas de atención, horarios y contacto a la vista.</li>
<li>Preguntas reales con respuestas completas.</li>
<li>Quién escribe y cuándo se actualizó.</li>
<li>Experiencia propia: casos, fotos y datos que solo tú tienes.</li>
</ul>` },
      { id: "fuera", h2: "Lo que dicen otros de tu empresa", html: `
<p>Mantén el mismo nombre, teléfono y dirección en tu página, tu perfil de Google y tus redes. Si cada lugar dice algo distinto, es difícil saber cuál creer.</p>
<p>Consigue menciones de verdad: clientes que muestran el trabajo, proveedores, gremios, prensa del rubro y reseñas de personas que te compraron.</p>` },
      { id: "no-sirve", h2: "Qué no necesitas comprar", html: `
<table>
<thead><tr><th>Te ofrecen</th><th>Qué dice Google</th></tr></thead>
<tbody>
<tr><td>Un archivo llms.txt para salir en la IA</td><td>No es necesario para sus funciones de IA</td></tr>
<tr><td>Marcas especiales para la IA</td><td>No existen requisitos adicionales</td></tr>
<tr><td>Cientos de páginas escritas en serie</td><td>Puede ir contra sus políticas de contenido masivo</td></tr>
<tr><td>Un lugar garantizado</td><td>Nada garantiza aparecer</td></tr>
</tbody>
</table>
<p>Un archivo llms.txt no hace daño. Solo no pagues por él como si fuera la solución.</p>` },
      { id: "medir", h2: "Cómo saber si está funcionando", html: `
<ol>
<li>Escribe diez preguntas que haría un cliente, sin nombrar tu empresa.</li>
<li>Hazlas una vez al mes en ChatGPT y en Google.</li>
<li>Anota si apareces, con qué descripción y qué fuentes citan.</li>
<li>Pregunta a cada cliente nuevo cómo te encontró e incluye la opción “me lo recomendó una IA”.</li>
</ol>
<p>Si te describen mal, busca de dónde salió ese dato y corrígelo en su origen.</p>` },
    ],
    faq: [
      { q: "¿Se puede pagar por aparecer en ChatGPT?", a: "Una mención dentro de la respuesta no se compra. Si una plataforma ofrece publicidad, aparece identificada como tal." },
      { q: "¿Cuánto demora?", a: "Depende de cuándo vuelvan a visitar tu sitio y de cuánta competencia tenga la pregunta. Piensa en meses, igual que en el posicionamiento tradicional." },
      { q: "¿Sirve escribir artículos?", a: "Sí, cuando responden una duda real con información propia. Repetir lo que ya dicen otras veinte páginas aporta poco." },
    ],
    fuentes: [["Funciones de IA en la búsqueda, Google (en inglés)", "https://developers.google.com/search/docs/appearance/ai-features"], ["Contenido creado con IA, Google (en inglés)", "https://developers.google.com/search/docs/fundamentals/using-gen-ai-content"], ["Buscadores de OpenAI (en inglés)", "https://developers.openai.com/api/docs/bots"]],
    relacionados: ["google-maps", "web-profesional-2026", "que-preparar-antes-de-hacer-tu-web"],
  },
];
