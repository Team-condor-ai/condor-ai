/* Artículos del blog de Cóndor AI (reescritura SEO, 21-dic-2026). Solo contenido: la plantilla vive en blog.mjs.
   Regla de la casa: ninguna cifra, cita ni caso que no se pueda respaldar. Lo ilustrativo se dice en el texto.
   Hechos de terceros revisados en fuentes oficiales (WhatsApp Business, Google Business Profile, Meta, SERNAC, NIC Chile). */
import { ARTICULOS_2 } from "./articulos-2.mjs";
export const ARTICULOS = [
  {
    slug: "te-escribieron-anoche",
    titulo: "Mensaje fuera de horario en WhatsApp: qué responder para no perder al cliente",
    seoTitulo: "Mensaje fuera de horario en WhatsApp: ejemplos y método",
    desc: "Ejemplos de mensaje fuera de horario para WhatsApp Business, cómo configurarlo y qué hacer a la mañana siguiente para que la consulta no se enfríe.",
    clave: "mensaje fuera de horario WhatsApp",
    categoria: "Ventas", solucion: "track", min: 6, destacado: false,
    extracto: "Te escribieron anoche y nadie respondió. Aquí tienes textos listos para copiar, cómo programarlos y una rutina para retomar cada consulta al día siguiente.",
    respuesta: "Un buen mensaje fuera de horario confirma que la consulta llegó, dice a qué hora responderá una persona y pide un dato útil para avanzar. En WhatsApp Business se programa como mensaje de ausencia. A la mañana siguiente alguien tiene que retomar cada chat, porque el aviso por sí solo no cierra ventas.",
    secciones: [
      { id: "que-pasa-cuando-nadie-responde", h2: "Qué pasa cuando te escriben de noche y nadie responde", html: `
<p>Imagina una clínica dental que cierra a las siete. A las diez de la noche alguien ve una publicación y escribe: “Hola, ¿tienen hora para esta semana?”. El mensaje queda sin leer. A la mañana siguiente la recepcionista abre, atiende a quien está en el mesón, contesta el teléfono y recién a las once llega a ese chat.</p>
<p>Para entonces, esa persona pudo haberle escrito a otras dos clínicas. Quien pide una hora, un precio o un despacho suele preguntar en varias partes a la vez, y sigue conversando con quien le dio una señal primero.</p>
<p>La consulta se puede enfriar en cuatro momentos distintos, y conviene saber cuál es el tuyo:</p>
<ol>
<li><strong>Al llegar.</strong> Es de noche, es domingo o estás con otro cliente.</li>
<li><strong>En la primera respuesta.</strong> Llega tarde, o llega rápido pero no dice nada.</li>
<li><strong>Al anotar.</strong> El chat queda en el teléfono de una persona y nadie más sabe que existe.</li>
<li><strong>Al retomar.</strong> El cliente dijo “déjame pensarlo” y nadie volvió a escribirle.</li>
</ol>
<p>El mensaje fuera de horario resuelve el primer momento y ayuda en el segundo. Los otros dos necesitan una rutina, que está más abajo.</p>` },
      { id: "que-debe-decir", h2: "Qué debe decir un mensaje fuera de horario", html: `
<p>El texto típico dice “Gracias por contactarnos, a la brevedad le responderemos”. Es amable, pero deja a la persona igual que antes: no sabe cuándo le van a contestar ni si vale la pena esperar.</p>
<p>Un mensaje que sirve tiene cuatro partes:</p>
<ul>
<li><strong>Confirmación.</strong> Tu mensaje llegó.</li>
<li><strong>Hora concreta.</strong> “Mañana desde las 9:00” se entiende; “a la brevedad” puede ser cualquier cosa.</li>
<li><strong>Una pregunta que adelante trabajo.</strong> La comuna del despacho, la medida, la fecha, el modelo del auto.</li>
<li><strong>Una salida si no puede esperar.</strong> Un enlace para reservar hora, ver precios o comprar.</li>
</ul>
<p>Pide un solo dato, o dos como máximo. Si pides seis, parece un formulario y mucha gente lo deja hasta ahí. Y promete solo una hora que puedas cumplir: si abres a las nueve pero respondes los chats a las diez, escribe las diez.</p>` },
      { id: "ejemplos-para-copiar", h2: "Ejemplos de mensaje fuera de horario para copiar", html: `
<p>Son textos de muestra. Cambia el nombre, el horario y la pregunta por los de tu negocio.</p>
<table>
<thead><tr><th>Tipo de negocio</th><th>Mensaje</th></tr></thead>
<tbody>
<tr><td>Servicios con hora (clínica, peluquería, taller)</td><td>Hola, gracias por escribir. A esta hora estamos cerrados, pero tu mensaje ya quedó registrado. Mañana desde las 9:00 te respondemos. Para avanzar, cuéntanos qué servicio necesitas y si prefieres mañana o tarde.</td></tr>
<tr><td>Tienda con despacho</td><td>Hola. Recibimos tu mensaje y te respondemos mañana desde las 10:00. Si buscas un producto, mándanos el nombre o una foto y la comuna de despacho. Así te contestamos con precio y stock al tiro.</td></tr>
<tr><td>Venta por cotización</td><td>Hola, gracias por contactarnos. Preparamos cotizaciones de lunes a viernes, de 9:00 a 18:00. Déjanos aquí las medidas o la cantidad que necesitas y mañana te escribe una persona del equipo.</td></tr>
<tr><td>Fin de semana</td><td>Hola. Hoy descansamos y volvemos el lunes a las 9:00. Cuéntanos qué necesitas y para cuándo, y partimos por tu mensaje el lunes.</td></tr>
<tr><td>Feriado o vacaciones</td><td>Hola. Estaremos cerrados hasta el jueves 2. Ese día respondemos por orden de llegada. Si es una urgencia de un trabajo en curso, llama al número que aparece en tu orden.</td></tr>
</tbody>
</table>
<p>Fíjate en que ninguno se disculpa tres veces ni explica la historia de la empresa. Se leen en segundos desde la pantalla bloqueada del teléfono.</p>` },
      { id: "como-configurarlo", h2: "Cómo configurarlo en WhatsApp Business", html: `
<p>La aplicación WhatsApp Business trae dos mensajes que la gente suele confundir. El <strong>mensaje de bienvenida</strong> se envía cuando un cliente nuevo inicia una conversación. El <strong>mensaje de ausencia</strong> responde a lo que llega fuera de tu horario de atención. Para la noche necesitas el segundo.</p>
<ol>
<li>Abre WhatsApp Business y entra a Herramientas para la empresa.</li>
<li>Elige Mensaje de ausencia y actívalo.</li>
<li>Escribe el texto. Si copiaste uno de la tabla, revisa que la hora sea la tuya.</li>
<li>Elige el horario en que debe enviarse.</li>
<li>Guarda y pruébalo: pídele a alguien que te escriba desde otro número fuera de horario.</li>
</ol>
<p>El paso a paso oficial está en la <a href="https://whatsappbusiness.com/es-la/resources/resource-library/automation-101-whatsapp-business-app/">guía de WhatsApp Business</a>. Los nombres del menú pueden variar un poco según la versión de tu teléfono.</p>
<p>Un error común es dejar configurado el aviso de las vacaciones pasadas. Anota en tu calendario cuándo cambiarlo y cuándo volver al normal.</p>` },
      { id: "la-manana-siguiente", h2: "La mañana siguiente: una rutina para retomar cada consulta", html: `
<p>Aquí se gana o se pierde la venta. El cliente ya hizo su parte: escribió, leyó tu aviso y quizás contestó tu pregunta. Si a las diez nadie aparece, el aviso quedó como una promesa incumplida.</p>
<ol>
<li><strong>Define quién abre los chats.</strong> Una persona con nombre, y otra que la reemplace cuando falte.</li>
<li><strong>Parte por los de anoche.</strong> Antes de los correos y antes de los pendientes del día.</li>
<li><strong>Responde con lo que ya te dijeron.</strong> Si dejó la comuna, contesta con el costo del despacho. Preguntárselo de nuevo demuestra que nadie leyó.</li>
<li><strong>Termina con un paso concreto.</strong> Dos horas para elegir, un enlace de pago o una cotización con fecha.</li>
<li><strong>Anota cuándo vuelves a escribir.</strong> Si no contesta, retoma en la fecha que anotaste.</li>
</ol>
<p>Para el punto tres te puede servir esta guía sobre <a href="/blog/primer-mensaje-respuesta/">cómo responder a un cliente por WhatsApp</a>, con plantillas para precio, stock y seguimiento.</p>` },
      { id: "cuando-no-alcanza", h2: "Cuándo el mensaje de ausencia deja de alcanzar", html: `
<p>El mensaje de ausencia dice lo mismo a todos. Si alguien pregunta por un presupuesto grande y otro por la dirección, ambos reciben el mismo texto. Tampoco reparte los chats, ni avisa si uno quedó olvidado, ni cubre lo que entra por Instagram o por el formulario de tu web.</p>
<p>Haz esta revisión con tus últimas diez consultas:</p>
<ul>
<li>¿Cuántas llegaron fuera de horario?</li>
<li>¿Cuánto tardó la primera respuesta de una persona?</li>
<li>¿Cuántas quedaron sin un segundo mensaje tuyo?</li>
<li>¿Puedes decir en qué terminó cada una sin abrir los chats?</li>
</ul>
<p>Si llegan pocas y las respondes todas a primera hora, sigue así. Si varias quedaron en el aire, el problema está en el seguimiento y ahí ayuda un sistema que registre cada conversación. En Cóndor lo resolvemos con <a href="/soluciones/track/">Cóndor Track</a>, donde un agente de IA contesta al instante, también de noche, y le asigna cada interesado a una persona de tu equipo.</p>
<p>Si todavía dudas de si necesitas dar ese paso, compara primero <a href="/blog/whatsapp-business-o-crm/">WhatsApp Business con un CRM</a> según cuántos canales y personas atienden en tu negocio.</p>` },
    ],
    faq: [
      { q: "¿Qué diferencia hay entre el mensaje de bienvenida y el de ausencia?", a: "El de bienvenida se envía a clientes nuevos que inician una conversación. El de ausencia responde a los mensajes que llegan fuera de tu horario de atención. Puedes usar los dos, cuidando que no repitan lo mismo." },
      { q: "¿Puedo poner un mensaje de ausencia en WhatsApp normal?", a: "El mensaje de ausencia es una función de WhatsApp Business, la aplicación para empresas. Si atiendes clientes desde tu WhatsApp personal, pasarte a la versión para empresas también te da respuestas rápidas, etiquetas y catálogo." },
      { q: "¿Conviene responder a los clientes a las once de la noche?", a: "Si puedes y quieres, responde. Pero evita que tu venta dependa de eso. Un aviso claro por la noche y una respuesta completa a primera hora se pueden sostener todo el año." },
      { q: "¿Cuánto debe medir un mensaje fuera de horario?", a: "Entre dos y cuatro frases cortas: recibimos tu mensaje, te respondemos a tal hora, cuéntanos este dato. Si necesitas explicar más, pon un enlace a tu web." },
    ],
    relacionados: ["primer-mensaje-respuesta", "whatsapp-business-o-crm", "planilla-de-clientes-se-queda-corta"],
  },
  {
    slug: "web-profesional-2026",
    titulo: "¿Por qué tener una página web si ya vendes por Instagram?",
    seoTitulo: "Por qué tener una página web si ya vendes por Instagram",
    desc: "Qué resuelve una página web que Instagram no puede, cuándo todavía no la necesitas y qué debe tener para que te escriban, reserven o te compren.",
    clave: "por qué tener una página web",
    categoria: "Web", solucion: "sites", min: 6, destacado: false,
    extracto: "Instagram sirve para que te descubran. La web sirve para que decidan. Cómo se reparten el trabajo, cuándo puedes esperar y qué debe tener tu sitio.",
    respuesta: "Tener una página web te da un lugar propio donde un cliente encuentra tus servicios, precios, ubicación y contacto sin pedirlos por mensaje. También permite que te encuentren en Google por lo que vendes. Instagram ayuda a que te descubran, pero la cuenta, el formato y el alcance dependen de la plataforma.",
    secciones: [
      { id: "con-instagram-me-basta", h2: "“Con Instagram me basta”: cuándo es cierto", html: `
<p>Partamos por lo incómodo para alguien que hace páginas web: hay negocios que hoy no necesitan una. Si vendes tortas por encargo, tienes la agenda llena y tus clientes llegan por recomendación, puedes estar bien solo con Instagram y WhatsApp.</p>
<p>La pregunta cambia cuando quieres crecer, cuando vendes algo que se compara antes de comprar o cuando tu cliente es otra empresa. En esos casos la persona investiga. Busca tu nombre, mira si existes fuera de las redes y trata de entender qué haces antes de escribirte.</p>
<p>Imagina que una administradora de edificios necesita una empresa de aseo y tiene tres nombres. Dos tienen un sitio donde se ven los servicios, las comunas que cubren y un correo de la empresa. El tercero tiene una cuenta de Instagram con fotos lindas y un “precios por interno”. Puede ser el mejor de los tres, pero le está pidiendo a ella que haga el trabajo de averiguarlo.</p>` },
      { id: "instagram-y-web", h2: "Qué hace bien Instagram y qué hace bien una web", html: `
<p>Cada canal tiene su trabajo. La confusión empieza cuando uno intenta hacer el del otro.</p>
<table>
<thead><tr><th>Lo que necesita el cliente</th><th>Instagram</th><th>Página web</th></tr></thead>
<tbody>
<tr><td>Descubrirte sin haberte buscado</td><td>Muy bueno: reels, historias, recomendaciones</td><td>Limitado, salvo que te encuentre en Google</td></tr>
<tr><td>Encontrarte cuando busca lo que vendes</td><td>Limitado</td><td>Muy bueno si cada servicio tiene su página</td></tr>
<tr><td>Ver trabajos recientes</td><td>Muy bueno</td><td>Bueno, si alguien la actualiza</td></tr>
<tr><td>Entender servicios, precios y condiciones</td><td>Incómodo: hay que revisar publicaciones y destacados</td><td>Muy bueno: todo ordenado en un lugar</td></tr>
<tr><td>Mostrarle tu empresa a su jefe o a su socio</td><td>Débil</td><td>Muy bueno: se manda un enlace y listo</td></tr>
<tr><td>Comprar, reservar o cotizar</td><td>Suele terminar en un mensaje</td><td>Puede resolverse ahí mismo</td></tr>
</tbody>
</table>
<p>Por eso funcionan mejor juntos. El reel despierta el interés y el enlace del perfil lleva a una página donde la persona resuelve sus dudas.</p>` },
      { id: "razones", h2: "Cinco razones concretas para tener tu propio sitio", html: `
<h3>1. Respondes una vez lo que hoy respondes todos los días</h3>
<p>Horario, comunas de despacho, formas de pago, si haces factura, cuánto demora. Cada respuesta que pones en tu web es un mensaje menos que escribir, y las consultas que sí llegan vienen más avanzadas.</p>
<h3>2. Te pueden encontrar por lo que vendes</h3>
<p>Alguien que escribe “arriendo de andamios en Maipú” en Google todavía no conoce tu nombre. Para aparecer ahí necesitas una página que hable de eso. Una cuenta con tu marca rara vez responde a esa búsqueda.</p>
<h3>3. La cuenta puede fallar</h3>
<p>Una suspensión, un robo de contraseña o un cambio de reglas te deja sin vitrina de un día para otro. Con dominio y sitio propios, tus clientes todavía tienen dónde encontrarte y tú tienes dónde mandarlos.</p>
<h3>4. Lo importante no queda enterrado</h3>
<p>La publicación donde explicaste tu garantía hace ocho meses está ahí, pero nadie la va a encontrar. En una web, la garantía tiene su lugar en el menú.</p>
<h3>5. Tus anuncios tienen un destino</h3>
<p>Si inviertes en publicidad, una página pensada para esa oferta explica, filtra y permite medir de dónde vino cada consulta.</p>` },
      { id: "que-debe-tener", h2: "Qué debe tener una página web para traerte clientes", html: `
<p>Una web puede existir y no servir de nada. Usa esta lista para revisar la tuya, o para exigirla si la vas a encargar:</p>
<ul>
<li><strong>Una frase inicial que se entienda.</strong> Qué haces, para quién y dónde. “Mantención de aire acondicionado para oficinas en Santiago” dice más que “Soluciones de climatización”.</li>
<li><strong>Una acción principal.</strong> Escribir, reservar, cotizar o comprar. Si pones cinco botones iguales, nadie sabe cuál apretar.</li>
<li><strong>Una página por servicio importante.</strong> Ayuda al cliente y también a Google.</li>
<li><strong>Precio, o cómo se calcula.</strong> Si no puedes publicarlo, explica de qué depende y cuánto tardas en cotizar.</li>
<li><strong>Fotos propias.</strong> Tu local, tu equipo, tus trabajos. La gente reconoce una foto de catálogo.</li>
<li><strong>Contacto a un clic.</strong> WhatsApp visible en el celular, teléfono que se pueda tocar, formulario corto.</li>
<li><strong>Datos al día.</strong> Un horario viejo hace dudar de todo lo demás.</li>
</ul>
<p>Si vas a encargar el sitio, revisa antes <a href="/blog/que-preparar-antes-de-hacer-tu-web/">qué se necesita para hacer una página web</a>. Tener los textos y las fotos listos acorta bastante el proceso.</p>` },
      { id: "ejemplo-antes-despues", h2: "Un ejemplo: la misma consulta con y sin web", html: `
<p>Imagina una empresa de mudanzas que recibe consultas por Instagram. Así va una conversación normal:</p>
<ol>
<li>“Hola, ¿cuánto cuesta una mudanza?”</li>
<li>“Hola, depende. ¿De dónde a dónde?”</li>
<li>“De Ñuñoa a Maipú.”</li>
<li>“¿Casa o departamento? ¿Qué piso? ¿Hay ascensor?”</li>
<li>El cliente contesta en la noche. La empresa vuelve a escribir al día siguiente.</li>
</ol>
<p>Van dos días y todavía no hay precio. Ahora supón que el perfil lleva a una página que explica qué cambia el valor, muestra los tamaños de camión y tiene un formulario con origen, destino, piso, ascensor y fecha. La consulta llega completa y la empresa puede responder con un valor en el primer mensaje.</p>
<p>La página no reemplazó la conversación. Se llevó la parte repetida y dejó a la persona encargada con lo que sí requiere criterio: revisar el caso, coordinar la fecha y cerrar. Piensa cuáles son esas cinco preguntas en tu negocio. Ahí tienes el contenido de tu primera página.</p>` },
      { id: "prueba-cinco-minutos", h2: "Una prueba de cinco minutos para saber si te hace falta", html: `
<p>Hazla ahora, desde el celular y en una ventana de incógnito:</p>
<ol>
<li>Busca el nombre de tu negocio en Google. ¿Lo que aparece es tuyo y está al día?</li>
<li>Busca lo que vendes más tu comuna. ¿Apareces tú o aparecen otros?</li>
<li>Entra a tu Instagram como si no te conocieras. ¿En cuánto rato averiguas precio, horario y dirección?</li>
<li>Pídele a alguien que no trabaja contigo que explique qué vendes después de mirar un minuto.</li>
<li>Cuenta cuántos mensajes de esta semana preguntaban algo que podría estar escrito en una página.</li>
</ol>
<p>Si en dos o más puntos la respuesta te incomodó, una web te va a ahorrar trabajo. Si todo salió bien, puedes esperar y dedicar esa plata a otra cosa.</p>` },
      { id: "como-partir", h2: "Cómo partir sin complicarte", html: `
<p>No necesitas veinte páginas. Para la mayoría de los negocios de servicios alcanza con un inicio, una página por servicio principal, una de quiénes son y una de contacto. Se publica, se mira qué preguntan los clientes y se va completando.</p>
<p>Hay tres caminos: hacerla tú con un constructor, encargarla y hacerte cargo después, o contratarla como un servicio mensual donde otro la mantiene. El último es el que ofrecemos en <a href="/soluciones/sites/">Cóndor Sites</a>, con el diseño, el hosting y los ajustes menores incluidos. Para comparar los tres con calma, revisa <a href="/blog/cuanto-cuesta-una-pagina-web-en-chile/">cuánto cuesta una página web en Chile</a> y qué gastos vienen después de publicarla.</p>
<p>Elijas el que elijas, cuida dos cosas desde el primer día: que el dominio quede a nombre de tu empresa y que haya una persona encargada de avisar cuando algo cambie. Con eso, tu sitio va a seguir siendo útil cuando pase la emoción del lanzamiento.</p>` },
    ],
    faq: [
      { q: "¿Una página web reemplaza a Instagram?", a: "No. Instagram te ayuda a que te descubran y a mostrar el día a día. La web ordena la información y permite cotizar, reservar o comprar. Lo más útil es enlazarlas entre sí." },
      { q: "¿Sirve un enlace con botones en vez de una web?", a: "Sirve para repartir visitas desde tu perfil, pero explica poco y casi no ayuda a que te encuentren en Google. Es un buen comienzo si todavía estás probando tu negocio." },
      { q: "¿Mi página va a aparecer primera en Google?", a: "Nadie puede garantizarlo. Sí puedes mejorar tus posibilidades con una página clara por servicio, textos que respondan lo que la gente busca y una ficha de Google completa si atiendes en un lugar físico." },
      { q: "¿Qué pasa si ya tengo una web antigua?", a: "Revisa si los datos son correctos, si se lee bien en el celular y si el contacto funciona. Si eso falla, corrígelo primero. Un rediseño vale la pena cuando la estructura ya no representa lo que vendes." },
    ],
    relacionados: ["cuanto-cuesta-una-pagina-web-en-chile", "que-preparar-antes-de-hacer-tu-web", "google-maps"],
  },
  {
    slug: "tienda-abierta-no-es-tienda-que-vende",
    titulo: "Mi tienda online no vende: qué revisar, en orden",
    seoTitulo: "Mi tienda online no vende: qué revisar y en qué orden",
    desc: "Si tu tienda online no vende, el problema está en las visitas, la ficha, el despacho o el pago. Diagnóstico paso a paso y lista para corregirlo hoy.",
    clave: "mi tienda online no vende",
    categoria: "Tiendas online", solucion: "sites", min: 6, destacado: false,
    extracto: "Publicar la tienda es el comienzo. Un diagnóstico para encontrar en qué paso se te van los compradores antes de gastar en rediseños o en más anuncios.",
    respuesta: "Una tienda online que no vende falla en uno de cuatro puntos: no llegan visitas, llegan personas que no buscan ese producto, la ficha no convence, o algo frena el pago, como un despacho caro o sorpresivo. Revisa en ese orden y corrige primero el punto donde se pierde más gente.",
    secciones: [
      { id: "donde-se-pierde-la-venta", h2: "Primero, ubica dónde se pierde la venta", html: `
<p>Cuando una tienda no vende, la reacción típica es cambiar los colores, bajar los precios o poner más plata en anuncios. A veces funciona por casualidad. Es mejor mirar el recorrido completo y encontrar el paso donde la gente se va.</p>
<p>Las plataformas de tienda y las herramientas de medición muestran cuántas personas visitan, cuántas agregan al carro, cuántas inician el pago y cuántas compran. Con esos cuatro números ya puedes orientarte:</p>
<table>
<thead><tr><th>Lo que ves</th><th>Dónde está el problema</th><th>Qué revisar primero</th></tr></thead>
<tbody>
<tr><td>Casi no hay visitas</td><td>Nadie sabe que la tienda existe</td><td>De dónde deberían llegar: clientes actuales, redes, Google o anuncios</td></tr>
<tr><td>Hay visitas y nadie agrega al carro</td><td>Tráfico equivocado o ficha débil</td><td>Qué prometía el anuncio, precio, fotos y descripción</td></tr>
<tr><td>Agregan al carro y no inician el pago</td><td>Dudas o costos inesperados</td><td>Despacho, plazos y política de cambios</td></tr>
<tr><td>Inician el pago y no terminan</td><td>El proceso falla o cansa</td><td>Medios de pago, formulario, errores en el celular</td></tr>
<tr><td>Compran una vez y no vuelven</td><td>Lo que pasa después de la compra</td><td>Entrega, comunicación, producto, recompra</td></tr>
</tbody>
</table>
<p>Si has tenido muy pocas visitas, no saques conclusiones sobre el diseño. Diez personas no alcanzan para saber si una ficha convence.</p>` },
      { id: "visitas", h2: "Si no llegan visitas: consigue tráfico con intención", html: `
<p>Una tienda nueva es un local en una calle por donde nadie pasa. Hay que traer gente, y lo más barato es partir por quienes ya te conocen.</p>
<ol>
<li><strong>Tus clientes actuales.</strong> Avísales por WhatsApp o correo, si te autorizaron a escribirles, con una razón para entrar: un producto nuevo o un pack.</li>
<li><strong>Tus redes.</strong> Pon el enlace directo al producto que muestras, en lugar del inicio de la tienda.</li>
<li><strong>Google.</strong> Usa en el nombre del producto las palabras que usa el comprador. “Zapatilla trail mujer impermeable” se busca; “Modelo Andes X2” solo lo buscas tú.</li>
<li><strong>Anuncios.</strong> Parte con pocos productos, los que ya sabes que se venden y dejan margen.</li>
</ol>
<p>Elige uno o dos canales y sostenlos algunas semanas. Probar los cuatro a la vez con poca plata no te deja aprender de ninguno. Y si ya inviertes en publicidad, revisa <a href="/blog/anuncios-en-meta-mensajes-o-ventas/">cómo saber si tus anuncios en Meta traen ventas</a> antes de subir el presupuesto.</p>` },
      { id: "ficha-de-producto", h2: "Si miran y no agregan: arregla la ficha de producto", html: `
<p>En una tienda física el cliente toma el producto, lo da vuelta y pregunta. En la ficha, todo eso tiene que estar resuelto. Imagina una tienda que vende mochilas. “Mochila urbana de excelente calidad” no ayuda a decidir. “Cabe un notebook de 15 pulgadas, pesa 800 gramos y tiene un bolsillo oculto para el celular” sí.</p>
<p>Revisa tus cinco productos más vistos con esta lista:</p>
<ul>
<li>Foto principal clara, más una foto en uso que muestre el tamaño real.</li>
<li>Medidas, materiales, peso, compatibilidad o tabla de tallas.</li>
<li>Qué viene en la caja y qué hay que comprar aparte.</li>
<li>Precio visible y, si hay oferta, hasta cuándo dura.</li>
<li>Costo o condición del despacho antes de llegar al carro.</li>
<li>Cambios y garantía explicados en dos líneas.</li>
<li>Las tres preguntas que más te hacen por WhatsApp sobre ese producto, respondidas.</li>
</ul>
<p>El último punto suele ser el más útil. Si diez personas te preguntaron si la mochila resiste la lluvia, hay otras que tuvieron la misma duda y se fueron sin escribir.</p>` },
      { id: "despacho-y-stock", h2: "Si abandonan el carro: despacho, plazos y stock", html: `
<p>Una sorpresa en el último paso rompe la confianza. El caso típico es el producto de $12.990 que al final suma un despacho que nadie había mencionado.</p>
<p>En Chile, además, hay reglas. Según <a href="https://www.sernac.cl/portal/604/w3-propertyvalue-20982.html">SERNAC</a>, las tiendas que venden por internet deben informar el costo total con el despacho desglosado, el plazo de entrega y si se cuenta en días hábiles o corridos, y la falta de stock antes de la compra. El comprador también tiene derecho a retracto dentro de 10 días desde que recibe el producto, con algunas excepciones que debes avisar antes de vender.</p>
<p>Traducido a tareas para tu tienda:</p>
<ul>
<li>Publica una tabla de despacho por zona y enlázala desde cada producto.</li>
<li>Escribe plazos que cumples en una semana mala.</li>
<li>Define de dónde sale el stock real. Si vive en la bodega, en una planilla y en la tienda, un día vas a vender algo que no tienes.</li>
<li>Deja un margen de seguridad en los productos que también vendes en el local.</li>
</ul>` },
      { id: "compra-de-prueba", h2: "Si inician el pago y no terminan: compra en tu propia tienda", html: `
<p>Esta prueba toma quince minutos y casi nadie la hace. Usa tu celular, con datos móviles en lugar del wifi, y paga de verdad:</p>
<ol>
<li>Entra desde el enlace de tu Instagram, igual que un cliente.</li>
<li>Busca un producto sin usar el menú que tú conoces de memoria.</li>
<li>Agrégalo, cambia la cantidad y revisa el total.</li>
<li>Escribe una dirección real y mira si aparecen comuna, costo y plazo.</li>
<li>Paga con el medio que más usan tus clientes.</li>
<li>Revisa el correo de confirmación: ¿dice qué compraste, cuándo llega y a quién escribir?</li>
<li>Anula o devuelve la compra para conocer también ese camino.</li>
</ol>
<p>Repite la prueba con alguien que nunca haya entrado y quédate callado mirando. Cada vez que se detenga o pregunte algo, anótalo. Ahí tienes tu lista de arreglos.</p>` },
      { id: "confianza", h2: "Si no te conocen: muestra que hay alguien detrás", html: `
<p>Comprar en una tienda desconocida tiene un riesgo, y el comprador lo sabe. Antes de sacar la tarjeta busca señales de que alguien va a responder si el pedido no llega. Revisa que se encuentren fácil:</p>
<ul>
<li>Nombre de la empresa, correo y un teléfono o WhatsApp que se contesta.</li>
<li>Página de quiénes son, con fotos del equipo, la bodega o el taller.</li>
<li>Dirección, si se puede retirar.</li>
<li>Condiciones de cambio escritas en lenguaje normal.</li>
<li>Opiniones de compradores reales, si las tienes. Nunca las inventes.</li>
<li>Redes con actividad reciente que lleven a la misma marca.</li>
</ul>
<p>Haz también la prueba del nombre: busca tu tienda en Google más la palabra “opiniones” o “reclamos”. Es lo que puede hacer un comprador con dudas. Si aparece un reclamo sin responder, contéstalo y resuélvelo antes de seguir invirtiendo en anuncios.</p>
<p>Durante los primeros meses, un botón de WhatsApp en la ficha ayuda bastante. Además de cerrar ventas, te muestra qué pregunta la gente y qué le falta a tu página.</p>` },
      { id: "plan-de-orden", h2: "Un plan simple para las próximas cuatro semanas", html: `
<ul>
<li><strong>Semana 1:</strong> compra de prueba y corrección de todo lo que frene el pago.</li>
<li><strong>Semana 2:</strong> mejora de las cinco fichas más visitadas y de la página de despacho.</li>
<li><strong>Semana 3:</strong> un canal de visitas con enlace directo a esos cinco productos.</li>
<li><strong>Semana 4:</strong> revisión de los cuatro números y elección del siguiente arreglo.</li>
</ul>
<p>Ese orden importa. Si traes visitas antes de arreglar el pago, estás pagando para que la gente vea un error.</p>
<p>Después, deja una hora fija al mes para mirar qué se vendió, qué se quedó quieto y de dónde llegaron los compradores. Si no tienes quién lo haga, en <a href="/soluciones/sites/">Cóndor Sites</a> diseñamos, publicamos y mantenemos tiendas para que tú te concentres en el producto y los despachos.</p>` },
    ],
    faq: [
      { q: "¿Cuánto tarda en vender una tienda online nueva?", a: "Depende del producto, el precio y sobre todo de cómo lleguen las visitas. Una tienda con clientes previos puede vender al avisarles. Una marca desconocida necesita primero construir tráfico y confianza." },
      { q: "¿Tengo que bajar los precios si no vendo?", a: "Es lo último que conviene tocar. Primero confirma que llegan visitas adecuadas, que la ficha responde las dudas y que el despacho está claro. Si todo eso funciona, compara tu precio total con el de tu competencia." },
      { q: "¿Conviene ofrecer despacho gratis?", a: "Solo si el margen lo soporta. Una alternativa es ofrecerlo sobre cierto monto, calculado para que el pedido siga dejando ganancia. En cualquier caso, informa el costo antes del pago." },
      { q: "¿Es mejor vender en un marketplace o en mi tienda?", a: "Se pueden combinar. El marketplace aporta compradores que ya están buscando, a cambio de comisiones y reglas ajenas. Tu tienda te da control sobre la marca, la información y la relación con el cliente." },
    ],
    relacionados: ["anuncios-en-meta-mensajes-o-ventas", "cuanto-cuesta-una-pagina-web-en-chile", "google-maps"],
  },
  {
    slug: "whatsapp-business-o-crm",
    titulo: "WhatsApp Business o CRM: cuál necesita tu negocio",
    seoTitulo: "WhatsApp Business o CRM: cuál necesita tu negocio",
    desc: "WhatsApp Business o CRM: comparación por canales, equipo, seguimiento y reportes, con un puntaje simple para saber si te conviene cambiar o esperar.",
    clave: "WhatsApp Business o CRM",
    categoria: "Ventas", solucion: "track", min: 6, destacado: false,
    extracto: "WhatsApp Business alcanza para muchos negocios. Cómo aprovecharlo bien, qué señales indican que se quedó corto y cómo pasar a un CRM sin perder chats.",
    respuesta: "WhatsApp Business alcanza si atienden una o dos personas, casi todo llega por WhatsApp y la venta se cierra en pocos mensajes. Un CRM conviene cuando hay varios canales, varios vendedores o cotizaciones que seguir durante días. Se usan juntos: WhatsApp como canal y el CRM como registro de cada cliente.",
    secciones: [
      { id: "diferencia", h2: "Qué hace cada uno", html: `
<p><strong>WhatsApp Business</strong> es una aplicación para conversar con clientes. Trae funciones pensadas para negocios: etiquetas para ordenar chats, respuestas rápidas para lo que escribes todos los días, mensajes de bienvenida y de ausencia, y un catálogo con carro de compras.</p>
<p>Un <strong>CRM</strong> es un sistema para seguir oportunidades de venta. Guarda quién es el cliente, de dónde llegó, qué pidió, cuánto se le cotizó, quién lo atiende y qué toca hacer después. La conversación es una parte de esa ficha.</p>
<p>La diferencia se nota con una pregunta: “¿A quién le tengo que escribir hoy?”. En WhatsApp Business la respuesta está repartida en la lista de chats y en tu memoria. En un CRM es una lista con nombre, fecha y responsable.</p>` },
      { id: "comparacion", h2: "Comparación punto por punto", html: `
<table>
<thead><tr><th>Lo que necesitas</th><th>WhatsApp Business (app)</th><th>CRM</th></tr></thead>
<tbody>
<tr><td>Partir hoy</td><td>Se instala y se usa de inmediato</td><td>Requiere definir etapas, cargar datos y aprender</td></tr>
<tr><td>Responder lo repetido</td><td>Respuestas rápidas y mensajes de bienvenida o ausencia</td><td>Plantillas y, según el sistema, un asistente que responde</td></tr>
<tr><td>Mostrar productos</td><td>Catálogo dentro del chat</td><td>Depende del sistema; suele apoyarse en la web o en cotizaciones</td></tr>
<tr><td>Juntar varios canales</td><td>Ordena lo que llega por WhatsApp</td><td>Puede reunir WhatsApp, Instagram, correo y formularios</td></tr>
<tr><td>Trabajar en equipo</td><td>Todos miran los mismos chats y hay que ponerse de acuerdo</td><td>Cada cliente tiene un responsable</td></tr>
<tr><td>Seguir una cotización</td><td>Etiquetas y buena memoria</td><td>Etapa, próxima acción y fecha</td></tr>
<tr><td>Saber qué canal vende</td><td>Hay que anotarlo aparte</td><td>Reporte por origen, si registras bien los datos</td></tr>
<tr><td>Si se va un vendedor</td><td>El riesgo depende de quién tenga el teléfono</td><td>La historia del cliente queda en la empresa</td></tr>
</tbody>
</table>
<p>Hay muchos CRM y no todos hacen lo mismo. Antes de contratar uno, pide ver estas funciones con un caso tuyo, en lugar de una demostración genérica.</p>` },
      { id: "cuando-basta", h2: "Cuándo te basta con WhatsApp Business", html: `
<p>Imagina una pastelería donde la dueña responde los pedidos, manda el catálogo, recibe la transferencia y agenda la entrega. Cada venta dura tres mensajes. Un CRM ahí agrega una tarea y quita poco.</p>
<p>Quédate con WhatsApp Business si te calzan estas condiciones: atienden una o dos personas, puedes leer todo lo pendiente en un rato, casi nadie te escribe por otros canales y las ventas se resuelven el mismo día.</p>
<p>Antes de pensar en cambiar, exprímelo:</p>
<ul>
<li><strong>Etiquetas por etapa.</strong> Nuevo, cotizado, por pagar, entregado. Evita crear veinte que nadie mantiene.</li>
<li><strong>Respuestas rápidas.</strong> Una para precios, una para despacho, una para datos de transferencia. Se guardan una vez y se llaman escribiendo una barra (/) en el chat.</li>
<li><strong>Mensaje de ausencia.</strong> Con hora de respuesta concreta. Aquí hay <a href="/blog/te-escribieron-anoche/">ejemplos de mensajes fuera de horario</a>.</li>
<li><strong>Catálogo al día.</strong> Un precio viejo genera una discusión justo cuando el cliente quería pagar.</li>
<li><strong>Repaso diario.</strong> Diez minutos al cierre para mirar los chats etiquetados como cotizados.</li>
</ul>` },
      { id: "puntaje", h2: "Siete señales de que se te quedó corto", html: `
<p>Suma un punto por cada frase que describa tu último mes:</p>
<ol>
<li>Te escriben por dos o más canales y has olvidado responder alguno.</li>
<li>Dos personas le contestaron distinto al mismo cliente.</li>
<li>Has pedido un dato que el cliente ya había mandado.</li>
<li>Mandas cotizaciones y no sabes cuáles siguen vivas.</li>
<li>Un cliente te dijo “al final compré en otra parte” y te diste cuenta de que nunca lo retomaste.</li>
<li>Inviertes en anuncios y no puedes decir cuáles trajeron ventas.</li>
<li>Si un vendedor se va mañana, se lleva conversaciones que la empresa no tiene.</li>
</ol>
<p><strong>De cero a dos puntos:</strong> ordena lo que ya usas. <strong>Tres o cuatro:</strong> parte por una <a href="/blog/planilla-de-clientes-se-queda-corta/">planilla de clientes con próxima acción y fecha</a>, y mide un mes. <strong>Cinco o más:</strong> ya estás pagando el costo de no tener un CRM, solo que en ventas perdidas y tiempo del equipo.</p>
<p>El puntaje es una guía nuestra para conversar, no una medición científica. Si tienes una sola señal pero te cuesta mucha plata, como perder cotizaciones grandes, pesa más que las otras seis.</p>` },
      { id: "como-elegir", h2: "Qué preguntar antes de contratar un CRM", html: `
<p>El CRM más completo falla si tu equipo no lo abre. Lleva estas preguntas a la reunión:</p>
<ul>
<li>¿Los mensajes de WhatsApp e Instagram entran solos, o hay que copiarlos?</li>
<li>¿Qué pasa con mi número actual de WhatsApp? ¿Puedo seguir usando la aplicación?</li>
<li>¿Se usa bien desde el celular? Tus vendedores probablemente trabajan desde ahí.</li>
<li>¿Qué cobra aparte: usuarios, mensajes, integraciones, capacitación?</li>
<li>¿Puedo exportar mis contactos y conversaciones si me voy?</li>
<li>¿Quién lo configura y quién responde cuando algo falla?</li>
<li>Si responde una IA, ¿qué puede contestar, cuándo pasa el chat a una persona y dónde reviso lo que dijo?</li>
</ul>
<p>La pregunta por el número merece atención especial. Conectar WhatsApp a otros sistemas puede cambiar cómo usas la aplicación en el teléfono, así que pide que te lo expliquen por escrito antes de mover nada.</p>` },
      { id: "ejemplo-mismo-cliente", h2: "El mismo cliente, con y sin CRM", html: `
<p>Imagina una ferretería que también vende a constructoras. El lunes, Rodrigo escribe por Instagram pidiendo precio por 200 planchas de terciado.</p>
<h3>Solo con WhatsApp Business</h3>
<p>Quien ve Instagram le pide que escriba al WhatsApp. Rodrigo escribe y lo atiende otra persona, que pregunta de nuevo qué necesita. El martes le mandan la cotización en PDF y etiquetan el chat. El jueves entran cuarenta conversaciones más y la de Rodrigo baja en la lista. Alguien la recuerda diez días después.</p>
<h3>Con un CRM bien usado</h3>
<p>El mensaje de Instagram crea una oportunidad con lo que pidió. Se asigna a Carla, que cotiza el martes y deja anotado: “llamar el jueves, preguntar si necesita despacho en dos entregas”. El jueves la tarea aparece en su lista. Si Carla está enferma, otra persona abre la ficha y hace la llamada con el contexto completo.</p>
<p>La herramienta no convenció a Rodrigo. Hizo que alguien lo llamara el día correcto y sabiendo qué preguntar. Si nadie en el equipo anota la próxima acción, el CRM más caro termina igual que el primer caso.</p>` },
      { id: "pasar-sin-perder", h2: "Cómo pasar de WhatsApp a un CRM sin perder clientes", html: `
<ol>
<li><strong>Escribe tus etapas reales.</strong> Con cinco o seis basta: consulta, contactado, cotizado, en decisión, ganado, perdido.</li>
<li><strong>Carga solo lo vivo.</strong> Las oportunidades abiertas primero. Los clientes de hace tres años pueden esperar.</li>
<li><strong>Define una regla de uso.</strong> Por ejemplo, toda oportunidad abierta tiene responsable y próxima fecha.</li>
<li><strong>Prueba con un canal o un vendedor.</strong> Dos semanas alcanzan para encontrar lo que molesta.</li>
<li><strong>Mueve al resto y apaga la planilla.</strong> Mantener dos registros termina con los dos desactualizados.</li>
<li><strong>Revisa cada semana.</strong> Mira las oportunidades sin próxima acción. Ese número debería acercarse a cero.</li>
</ol>
<p>En Cóndor construimos ese sistema a la medida de tu proceso. Se llama <a href="/soluciones/track/">Cóndor Track</a> y es un CRM con un agente de IA que recibe cada consulta, la asigna y ayuda a seguirla hasta el cierre. Si tu puntaje fue bajo, guarda este artículo y vuelve a hacer la suma en unos meses.</p>` },
    ],
    faq: [
      { q: "¿WhatsApp Business es un CRM?", a: "Tiene funciones que ayudan a ordenar clientes, como etiquetas y notas, pero no reemplaza un CRM. Le faltan etapas de venta con responsables, próximas acciones con fecha y una vista que reúna otros canales." },
      { q: "¿Puedo usar WhatsApp Business y un CRM al mismo tiempo?", a: "Sí, es lo habitual: el cliente sigue escribiendo por WhatsApp y el CRM registra la conversación y el seguimiento. La forma de conectarlos cambia según el sistema, así que confirma antes qué pasa con tu número." },
      { q: "¿Un negocio chico necesita un CRM?", a: "Depende más de la venta que del tamaño. Una empresa de dos personas que hace cotizaciones grandes y las sigue por semanas puede aprovecharlo más que un local con veinte empleados y venta inmediata." },
      { q: "¿Cuánto cuesta un CRM para WhatsApp?", a: "Varía por usuarios, volumen de mensajes, canales y configuración. Pide el costo mensual completo, con los cargos de mensajería, y compáralo con el valor de las oportunidades que hoy se te pierden." },
    ],
    relacionados: ["planilla-de-clientes-se-queda-corta", "te-escribieron-anoche", "primer-mensaje-respuesta"],
  },
  {
    slug: "medula-el-cerebro-de-tu-empresa",
    titulo: "Cómo usar inteligencia artificial en tu empresa: parte por ordenar lo que sabes",
    seoTitulo: "Cómo usar inteligencia artificial en tu empresa",
    desc: "Cómo usar inteligencia artificial en una empresa sin partir por la herramienta: qué información ordenar, qué tareas probar, qué cuidar y dónde entra Medula.",
    clave: "inteligencia artificial para empresas",
    categoria: "Inteligencia artificial", solucion: "software", min: 6, destacado: false,
    extracto: "ChatGPT y Claude escriben bien, pero no conocen tus precios ni tus acuerdos. Cómo ordenar esa información y elegir la primera tarea que vale la pena probar.",
    respuesta: "Para usar inteligencia artificial en tu empresa, elige una tarea repetida, reúne la información que esa tarea necesita y define quién revisa el resultado. La IA redacta, resume y busca bien cuando tiene el contexto correcto. Si tus precios y acuerdos están repartidos en chats y planillas, empieza por ordenarlos.",
    secciones: [
      { id: "por-que-responde-generico", h2: "Por qué la IA te da respuestas genéricas", html: `
<p>Haz la prueba. Pídele a ChatGPT o a Claude un correo para ofrecer tu servicio principal. Va a salir ordenado, amable y servirá igual para tu competencia. La herramienta escribió con lo que sabía, y de tu empresa no sabía casi nada.</p>
<p>Le faltaba el precio que cobras, el plazo que cumples, el descuento que le prometiste a ese cliente en marzo y la razón por la que ya no trabajas con cierto proveedor. Esa información existe. Está en un correo, en un audio de WhatsApp, en una planilla con tres versiones y en la cabeza de la persona que hoy está de vacaciones.</p>
<p>Por eso muchas pruebas con IA terminan en “está bien, pero igual tuve que hacerlo de nuevo”. Antes de cambiar de herramienta, conviene mirar qué información le estás dando.</p>` },
      { id: "que-tareas", h2: "Qué tareas de tu empresa conviene probar primero", html: `
<p>Una buena primera tarea se repite, tiene información de respaldo y se puede revisar rápido. Esta tabla ordena algunas ideas:</p>
<table>
<thead><tr><th>Tarea</th><th>Información que necesita</th><th>Qué revisa una persona</th></tr></thead>
<tbody>
<tr><td>Borrador de cotización</td><td>Lista de precios, condiciones, pedido del cliente</td><td>Montos, plazos y descuentos</td></tr>
<tr><td>Resumen de una reunión</td><td>Notas o transcripción</td><td>Compromisos, fechas y responsables</td></tr>
<tr><td>Respuesta a una duda frecuente</td><td>Políticas, horarios, despacho</td><td>Que coincida con la política vigente</td></tr>
<tr><td>Comparar proveedores</td><td>Propuestas recibidas</td><td>Que compare lo mismo con lo mismo</td></tr>
<tr><td>Preparar una visita comercial</td><td>Historial del cliente y acuerdos anteriores</td><td>Que los datos sean de ese cliente</td></tr>
<tr><td>Guía para una persona nueva</td><td>Cómo se hace hoy el trabajo</td><td>Que alguien con experiencia la siga paso a paso</td></tr>
</tbody>
</table>
<p>Deja para más adelante lo que sea caro de equivocar y difícil de detectar: decisiones legales, pagos, despidos o promesas a clientes sin revisión. Ahí la IA puede preparar material, pero una persona decide.</p>` },
      { id: "ordena-la-informacion", h2: "Ordena tu información en cinco pasos", html: `
<p>Este trabajo te sirve aunque nunca uses IA. También ayuda a la persona que entra a trabajar el lunes.</p>
<ol>
<li><strong>Anota las cinco preguntas que más se repiten.</strong> “¿Cuánto cobramos por instalar fuera de Santiago?”, “¿aceptamos cheque?”, “¿quién aprueba un descuento?”.</li>
<li><strong>Busca dónde vive cada respuesta.</strong> Si aparece en dos lugares con datos distintos, encontraste un problema que ya te está costando tiempo.</li>
<li><strong>Elige una versión oficial.</strong> Un documento por tema, con fecha y con el nombre de quien lo mantiene.</li>
<li><strong>Escribe para alguien que entró ayer.</strong> Sin siglas internas ni “como siempre”. Incluye un ejemplo y una excepción.</li>
<li><strong>Archiva lo viejo.</strong> La lista de precios del año pasado, al lado de la actual, confunde a las personas y también a la IA.</li>
</ol>
<p>Si la información desordenada es la de tus clientes, parte por una <a href="/blog/planilla-de-clientes-se-queda-corta/">planilla de clientes bien armada</a>. Tiene columnas claras, responsable y fecha, y cualquier herramienta la entiende.</p>` },
      { id: "prueba-de-dos-semanas", h2: "Una prueba de dos semanas, paso a paso", html: `
<p>Imagina una empresa de mantención que responde veinte solicitudes de presupuesto al mes. Quiere que la IA prepare los borradores. Así podría probarlo:</p>
<ul>
<li><strong>Día 1:</strong> junta la lista de precios vigente, las condiciones comerciales y cinco cotizaciones que quedaron bien.</li>
<li><strong>Día 2:</strong> escribe la instrucción: qué debe incluir, qué no puede inventar y qué hacer si falta un dato.</li>
<li><strong>Días 3 a 9:</strong> prepara cada solicitud nueva con IA y revísala antes de enviarla. Anota cuánto tardaste y qué corregiste.</li>
<li><strong>Día 10:</strong> agrupa los errores. Si se repite el mismo, casi siempre falta un dato o una regla en la instrucción.</li>
<li><strong>Días 11 a 14:</strong> corrige y repite.</li>
</ul>
<p>Al final decide con tres preguntas: ¿ahorró tiempo contando la revisión?, ¿los errores eran fáciles de ver?, ¿el equipo quiere seguir usándolo? Si la respuesta es no, prueba con otra tarea. Perder dos semanas es mejor que contratar un sistema para un año.</p>` },
      { id: "como-pedir", h2: "Cómo pedirle algo a la IA para que el resultado sirva", html: `
<p>Una instrucción útil se parece al encargo que le harías a alguien nuevo. Tiene cinco partes:</p>
<ol>
<li><strong>Contexto:</strong> quién eres y para quién es el trabajo.</li>
<li><strong>Tarea:</strong> qué tiene que entregar.</li>
<li><strong>Información:</strong> los documentos o datos que puede usar.</li>
<li><strong>Límites:</strong> qué no debe hacer y qué hacer si algo falta.</li>
<li><strong>Formato:</strong> largo, tono y orden.</li>
</ol>
<p>Para la empresa de mantención del ejemplo quedaría así:</p>
<blockquote>Somos una empresa de mantención de ascensores en Santiago. Prepara un borrador de cotización para el pedido que pego abajo. Usa solo la lista de precios adjunta. Si falta un precio o una medida, escribe “por confirmar” y haz una lista de lo que debo preguntar. No ofrezcas descuentos. Entrégalo en una página: alcance, valor, plazo y condiciones.</blockquote>
<p>La frase sobre qué hacer cuando falta un dato es la que más errores evita. Sin ella, la herramienta tiende a rellenar el vacío. Cuando una instrucción te funcione, guárdala en un documento compartido con un ejemplo del resultado. Así deja de depender de quien la escribió y el resto del equipo puede mejorarla.</p>` },
      { id: "que-cuidar", h2: "Qué cuidar: datos, permisos y revisión", html: `
<ul>
<li><strong>Datos personales.</strong> No pegues RUT, fichas de salud, sueldos ni claves en una herramienta sin saber qué hace con ellos.</li>
<li><strong>Cuentas de la empresa.</strong> Si cada persona usa su cuenta personal, el trabajo y la información se van con ella.</li>
<li><strong>Permisos.</strong> Cuando conectes correo, documentos o sistemas, parte con acceso de lectura y solo a lo necesario.</li>
<li><strong>Invenciones.</strong> La IA puede escribir un dato falso con total seguridad. Pide que indique de dónde sacó cada cifra y revisa la fuente.</li>
<li><strong>Un responsable.</strong> Alguien decide qué se conecta, qué se prueba y qué se deja de usar.</li>
</ul>
<p>Una regla fácil de recordar: si no se lo mandarías por correo a un proveedor externo, pregunta antes de ponerlo en una herramienta de IA.</p>` },
      { id: "donde-entra-medula", h2: "Dónde entra Medula, y cuándo hace falta algo a medida", html: `
<p>Cuando la información está más o menos ordenada, aparece la molestia siguiente: hay que copiarla y pegarla en cada conversación con la IA. Para eso existe Medula, un producto de Optimizo, empresa con la que trabajamos. Le da a tu ChatGPT o Claude una memoria y acceso a tus aplicaciones, como Gmail o Drive. Según <a href="https://getmedula.ai/">su sitio</a>, parte en modo de solo lectura y tú decides qué puede leer y escribir. Tiene un plan gratis para probarla sin tarjeta.</p>
<p>Otras veces el problema es un proceso propio: un cotizador con reglas que nadie más usa, o una aplicación que conecte la bodega con las ventas. Ahí una herramienta general se queda corta y tiene sentido evaluar <a href="/soluciones/software/">software a la medida</a>.</p>
<p>Para distinguir un caso del otro, describe la tarea en una frase. “Que la IA sepa lo que ya tenemos escrito” apunta a una memoria. “Que el sistema calcule, valide y registre según nuestras reglas” apunta a un desarrollo. Y si todavía no puedes escribir la frase, vuelve a las cinco preguntas del comienzo.</p>` },
    ],
    faq: [
      { q: "¿Qué puede hacer la inteligencia artificial en una empresa pequeña?", a: "Preparar borradores de correos y cotizaciones, resumir reuniones, buscar información en documentos y responder dudas frecuentes. Funciona mejor en tareas repetidas donde alguien puede revisar el resultado en pocos minutos." },
      { q: "¿Medula es un producto de Cóndor?", a: "No. Medula es un producto de Optimizo, empresa con la que Cóndor trabaja. Sirve para que la IA que ya usas, como ChatGPT o Claude, tenga memoria y acceso autorizado a la información de tu empresa." },
      { q: "¿Necesito saber programar para usar IA en mi negocio?", a: "Para redactar, resumir o analizar documentos, no. Necesitas explicar bien la tarea y dar la información correcta. La programación aparece cuando quieres conectar sistemas propios o aplicar reglas específicas." },
      { q: "¿La IA puede responderles a mis clientes?", a: "Sí, con límites claros: qué temas puede contestar, qué información usa y cuándo pasa la conversación a una persona. Empieza con preguntas frecuentes y revisa las conversaciones antes de darle más espacio." },
    ],
    relacionados: ["planilla-de-clientes-se-queda-corta", "whatsapp-business-o-crm"],
  },
  {
    slug: "que-pasa-si-dejas-de-pagar-tu-web",
    titulo: "¿Qué pasa si no pago el hosting o el dominio de mi página web?",
    seoTitulo: "Qué pasa si no pago el hosting o el dominio de mi web",
    desc: "Qué pasa si dejas de pagar el hosting, el dominio o la mensualidad de tu web, qué puedes recuperar y qué dejar por escrito antes de contratar.",
    clave: "qué pasa si no pago el hosting",
    categoria: "Web", solucion: "sites", min: 6, destacado: false,
    extracto: "El sitio se cae, el dominio puede quedar libre y el correo puede dejar de llegar. Qué pasa en cada caso, cómo recuperarlo y cuál es nuestra política.",
    respuesta: "Si no pagas el hosting, el proveedor suspende el sitio y, después de un plazo que depende de su contrato, puede borrar los archivos. Si no pagas el dominio, tu dirección deja de funcionar y más tarde otra persona podría registrarla. Son cobros distintos, así que revisa cuál venció y respalda todo.",
    secciones: [
      { id: "que-estas-pagando", h2: "Primero, aclara qué estás pagando", html: `
<p>“Pago la página” puede significar tres cosas distintas, y cada una falla de una manera diferente:</p>
<table>
<thead><tr><th>Qué es</th><th>Para qué sirve</th><th>Qué pasa si se deja de pagar</th></tr></thead>
<tbody>
<tr><td><strong>Dominio</strong></td><td>Es tu dirección, como tunegocio.cl</td><td>La dirección deja de llevar a tu web. También puede fallar el correo que usa ese nombre</td></tr>
<tr><td><strong>Hosting</strong></td><td>Es el lugar donde viven los archivos</td><td>El sitio se suspende y, pasado el plazo del proveedor, los archivos pueden borrarse</td></tr>
<tr><td><strong>Mantención o servicio mensual</strong></td><td>Paga a quien administra, corrige y actualiza</td><td>Depende del contrato: puede terminar solo el soporte o darse de baja el sitio completo</td></tr>
<tr><td><strong>Licencias</strong></td><td>Plantillas, complementos o plataforma de tienda</td><td>Pueden dejar de actualizarse o de funcionar</td></tr>
</tbody>
</table>
<p>A veces los cuatro cobros vienen en una sola boleta. En otros casos, cada uno llega a un correo distinto, y ahí nacen los accidentes. Imagina una constructora cuyo dominio estaba asociado al correo de un empleado que se fue hace dos años. Los avisos de renovación llegaron durante semanas a una casilla que nadie abre.</p>` },
      { id: "hosting-impago", h2: "Qué pasa si no pagas el hosting", html: `
<p>El orden habitual es aviso, suspensión y eliminación. Durante la suspensión, quien entra ve un error o una página del proveedor. Los archivos suelen seguir guardados un tiempo, por lo que pagar a tiempo normalmente devuelve el sitio.</p>
<p>Después de ese plazo pueden borrarlo todo: páginas, imágenes, base de datos y las casillas de correo si estaban en el mismo plan. No hay un número de días válido para todos. Está en las condiciones de tu proveedor y conviene leerlo antes de necesitarlo.</p>
<p>También hay un daño que no se ve de inmediato. Los anuncios activos siguen gastando y mandan gente a un error. Los enlaces de tu Instagram y de tu ficha de Google dejan de servir. Si sabes que el sitio se va a caer, pausa las campañas ese mismo día.</p>` },
      { id: "dominio-vencido", h2: "Qué pasa si no renuevas el dominio .cl", html: `
<p>Los dominios .cl se registran en <a href="https://www.nic.cl/">NIC Chile</a>. Si llega la fecha de vencimiento sin pago, el dominio se desactiva y pasa por un período de restauración en el que todavía se puede recuperar pagando. Si nadie lo recupera, se elimina y puede quedar disponible para otra persona.</p>
<p>El dominio es lo más delicado de todo. Un sitio se puede rehacer; una dirección que lleva años en tus tarjetas, tus camionetas y tus facturas es mucho más difícil de reemplazar.</p>
<p>Haz esta revisión hoy mismo:</p>
<ul>
<li>Busca tu dominio en el sitio de NIC Chile y mira quién aparece como titular y cuándo vence.</li>
<li>Comprueba que el titular sea tu empresa, o tú, en lugar de la agencia que hizo la web.</li>
<li>Revisa que el correo de contacto sea uno que alguien lee.</li>
<li>Evita que ese correo dependa del mismo dominio: si vence, tampoco recibirás el aviso.</li>
<li>Renueva por más de un año si no piensas cambiarte de nombre.</li>
</ul>` },
      { id: "como-recuperar", h2: "Si tu página ya se cayó: qué hacer, en orden", html: `
<ol>
<li><strong>Identifica qué venció.</strong> Consulta primero el dominio. Si está vigente, el problema probablemente está en el hosting o en la configuración.</li>
<li><strong>Escribe al proveedor.</strong> Pregunta en qué estado está la cuenta, si conservan los archivos, hasta qué fecha y cuánto cuesta reactivar.</li>
<li><strong>Pide un respaldo completo.</strong> Archivos y base de datos. Hazlo aunque pienses quedarte con ellos.</li>
<li><strong>Pausa anuncios y avisa.</strong> Cambia el enlace de tus redes a tu WhatsApp mientras lo resuelves.</li>
<li><strong>Decide con calma.</strong> Reactiva si vas a seguir. Si te vas a cambiar, reactiva solo lo necesario para sacar tus cosas.</li>
<li><strong>Anota las fechas.</strong> Dominio, hosting y licencias, en un calendario compartido, con un mes de anticipación.</li>
</ol>
<p>Si nadie responde y no hay respaldo, todavía puedes rescatar textos y fotos desde tus correos, tus redes y los archivos que mandaste cuando se hizo el sitio.</p>` },
      { id: "respaldo", h2: "Qué debe tener un respaldo que de verdad sirva", html: `
<p>“Tengo respaldo” puede significar una carpeta con fotos. Para volver a publicar un sitio se necesita más. Pide y guarda:</p>
<ul>
<li><strong>Los archivos del sitio,</strong> con el código, las imágenes y la configuración.</li>
<li><strong>La base de datos,</strong> si tu web la usa. Ahí suelen estar los textos, los productos y los pedidos.</li>
<li><strong>Los datos de clientes,</strong> como contactos de formularios y compras, en un formato que se abra en una planilla.</li>
<li><strong>La configuración del dominio,</strong> que indica a dónde apuntan la web y el correo.</li>
<li><strong>Una lista de cuentas y licencias,</strong> con quién paga cada una y cuándo vence.</li>
<li><strong>Los originales</strong> de logo, fotos y textos.</li>
</ul>
<p>Guárdalo en un lugar distinto del hosting. Si el respaldo vive en el mismo servidor que se va a suspender, lo pierdes junto con el sitio. Anota la fecha y pide uno nuevo después de cada cambio grande.</p>
<p>Ten en cuenta que algunas plataformas de arriendo no permiten llevarse el sitio completo. Puedes exportar los productos y los textos, pero el diseño queda ahí. Tampoco es un problema si lo sabes al contratar; molesta cuando te enteras el día que quieres irte.</p>` },
      { id: "que-dejar-por-escrito", h2: "Qué dejar por escrito antes de contratar", html: `
<p>La mejor época para hablar del final es antes de empezar. Lleva estas preguntas y pide las respuestas en la propuesta:</p>
<ul>
<li>¿A nombre de quién queda el dominio?</li>
<li>Si me atraso, ¿cuántos días tengo antes de la suspensión y cómo me avisan?</li>
<li>Si termino el servicio, ¿qué me entregan, en qué formato y en cuánto tiempo?</li>
<li>¿La entrega tiene costo?</li>
<li>¿Otro proveedor puede publicar el sitio con lo que me entregan?</li>
<li>¿Qué pasa con los correos, los formularios y los datos de mis clientes?</li>
</ul>
<p>Desconfía de un “no se preocupe”. Una respuesta clara toma dos líneas. Si estás comparando propuestas, suma estas condiciones al precio: aquí explicamos <a href="/blog/cuanto-cuesta-una-pagina-web-en-chile/">cuánto cuesta una página web en Chile</a> y qué costos quedan escondidos.</p>` },
      { id: "politica-condor", h2: "Cómo lo hacemos en Cóndor, sin letra chica", html: `
<p>Sería raro escribir todo esto y no contar nuestra parte. En <a href="/soluciones/sites/">Cóndor Sites</a> administramos el hosting mientras el servicio está vigente. Si se deja de pagar, el sitio se da de baja, porque mantenerlo en línea tiene un costo.</p>
<p>Si un cobro sigue impago 10 días corridos después del aviso, podemos suspender el servicio avisando por escrito. Cuando se regulariza, lo reactivamos dentro de 1 día hábil. Y si el servicio termina por cualquier causa, dentro de 10 días hábiles entregamos sin costo:</p>
<ul>
<li>La carpeta completa del proyecto, con diseños, código, textos e imágenes.</li>
<li>Las credenciales de los servicios que usamos para tu proyecto, como hosting y DNS.</li>
<li>Una exportación de tus datos en formatos comunes.</li>
</ul>
<p>El dominio está a nombre de tu empresa desde el inicio. Con esa carpeta, una persona que sepa publicar sitios puede volver a ponerlo en línea. Tendrá trabajo que hacer, pero no partirá de cero. Las reglas completas están en nuestra <a href="/legal/cancelacion/">política de cancelación</a>.</p>` },
    ],
    faq: [
      { q: "¿Pierdo mi página web si dejo de pagar el hosting?", a: "Al principio normalmente queda suspendida. Si pasa el plazo que fija tu proveedor, los archivos pueden eliminarse. Pide un respaldo completo apenas sepas que no vas a seguir pagando." },
      { q: "¿Cómo sé a nombre de quién está mi dominio .cl?", a: "Búscalo en el sitio de NIC Chile, nic.cl, donde se consultan los dominios registrados. Si el titular no eres tú ni tu empresa, pide el traspaso ahora, mientras la relación con tu proveedor es buena." },
      { q: "¿Puedo cambiar de hosting sin perder el dominio?", a: "Sí. Son servicios separados. Se copia el sitio al nuevo hosting, se prueba y después se cambia la configuración del dominio. Revisa también dónde está tu correo antes de mover algo." },
      { q: "¿Si dejo de pagar la mantención se cae la web?", a: "Depende de lo que incluya. Si solo cubre cambios y soporte, el sitio puede seguir en línea sin actualizaciones. Si incluye el hosting, se dará de baja según el contrato." },
    ],
    relacionados: ["cuanto-cuesta-una-pagina-web-en-chile", "que-preparar-antes-de-hacer-tu-web", "web-profesional-2026"],
  },
  {
    slug: "google-maps",
    titulo: "Cómo aparecer en Google Maps con tu negocio, paso a paso",
    seoTitulo: "Cómo aparecer en Google Maps con tu negocio, paso a paso",
    desc: "Cómo aparecer en Google Maps gratis: crea y verifica tu perfil, elige la categoría, pide reseñas sin romper las reglas y mejora tu posición local.",
    clave: "cómo aparecer en Google Maps",
    categoria: "Web", solucion: "sites", min: 6, destacado: false,
    extracto: "Crear la ficha es gratis. Lo que marca la diferencia es verificarla, elegir bien la categoría, conseguir reseñas reales y mantenerla al día.",
    respuesta: "Para aparecer en Google Maps, crea gratis tu Perfil de Empresa en Google, completa nombre, categoría, dirección y horario, y verifica que el negocio es tuyo. Google ordena los resultados locales por relevancia, distancia y prominencia. Una ficha completa, con fotos y reseñas reales, mejora tus posibilidades, pero nadie puede garantizar el primer lugar.",
    secciones: [
      { id: "como-ordena-google", h2: "Cómo decide Google qué negocios mostrar", html: `
<p>Cuando alguien busca “cerrajero en Ñuñoa” o “café cerca de mí”, Google muestra un mapa con algunos negocios. Según su <a href="https://support.google.com/business/answer/7091?hl=es">ayuda oficial</a>, el orden depende sobre todo de tres factores:</p>
<table>
<thead><tr><th>Factor</th><th>Qué significa</th><th>Qué puedes hacer</th></tr></thead>
<tbody>
<tr><td><strong>Relevancia</strong></td><td>Qué tanto calza tu ficha con lo que la persona busca</td><td>Categoría precisa e información completa</td></tr>
<tr><td><strong>Distancia</strong></td><td>Qué tan lejos estás de quien busca</td><td>Poner bien la dirección; el resto no depende de ti</td></tr>
<tr><td><strong>Prominencia</strong></td><td>Qué tan conocido es tu negocio</td><td>Reseñas reales y sitios que enlacen al tuyo</td></tr>
</tbody>
</table>
<p>Google también dice que no se puede pagar para obtener una mejor posición en los resultados locales. Si alguien te vende “el primer lugar garantizado en Maps”, ya sabes qué pensar.</p>
<p>La distancia explica por qué tú te ves primero cuando buscas desde tu local y un cliente a diez cuadras no te ve. Para hacerte una idea real, pide a personas en distintos barrios que hagan la misma búsqueda.</p>` },
      { id: "crear-perfil", h2: "Paso 1: crea o reclama tu perfil de empresa", html: `
<p>Antes de crear una ficha, busca el nombre y la dirección de tu negocio en Google Maps. A veces ya existe, porque la agregó un cliente o un dueño anterior. En ese caso, reclámala; crear otra solo divide tus reseñas y confunde a la gente.</p>
<p>Si no existe, entra a <a href="https://www.google.com/intl/es/business/">Perfil de Empresa en Google</a> con una cuenta que pertenezca al negocio. Evita usar la cuenta personal de un empleado o de la agencia. Después agrega a otras personas como administradoras.</p>
<p>Escribe el nombre igual a como aparece en tu letrero. Las reglas de Google piden el nombre real y no permiten sumarle palabras clave, teléfonos ni eslóganes. “Ferretería Los Robles” está bien. “Ferretería Los Robles mejores precios Puente Alto” te expone a problemas con la ficha.</p>` },
      { id: "verificar", h2: "Paso 2: verifica que el negocio es tuyo", html: `
<p>La verificación le confirma a Google que puedes representar a la empresa. El método lo asigna Google y no se puede elegir: puede ser un video, una llamada o un mensaje de texto, un correo, una videollamada o una carta, según el caso.</p>
<p>Si te toca mostrar el negocio en cámara, prepara el letrero, la calle, el interior y algo que solo pueda abrir quien trabaja ahí. Una vez que terminas los pasos, la revisión puede tardar hasta cinco días hábiles, según la <a href="https://support.google.com/business/answer/7107242?hl=es">guía de verificación</a>.</p>
<p>Un consejo práctico: no cambies el nombre, la dirección ni la categoría mientras esperas un código por carta.</p>` },
      { id: "completar-ficha", h2: "Paso 3: completa la ficha con información que ayude a decidir", html: `
<ul>
<li><strong>Categoría principal.</strong> Elige la más específica que describa lo que eres. “Clínica veterinaria” sirve más que “Servicio para mascotas”.</li>
<li><strong>Dirección.</strong> Revisa que el punto del mapa caiga en tu puerta. En galerías y edificios, agrega el número de local u oficina.</li>
<li><strong>Zona de servicio.</strong> Si vas a la casa del cliente y no atiendes en la tuya, oculta la dirección e indica las comunas que cubres.</li>
<li><strong>Horario.</strong> Incluye colación si cierras, y actualízalo antes de cada feriado.</li>
<li><strong>Teléfono y sitio web.</strong> Que ambos funcionen y pertenezcan al negocio.</li>
<li><strong>Atributos.</strong> Estacionamiento, wifi y otras características que apliquen.</li>
<li><strong>Fotos y videos.</strong> Fachada, interior, equipo y productos. La foto de la fachada ayuda a llegar.</li>
</ul>
<p>Imagina que alguien busca una gomería un domingo con el neumático en el suelo. Va a mirar tres cosas: si está abierta, si está cerca y si contesta el teléfono. Una ficha con horario equivocado le hace perder el viaje, y esa persona probablemente deje una reseña contándolo.</p>` },
      { id: "resenas", h2: "Paso 4: pide reseñas sin romper las reglas", html: `
<p>Las reseñas ayudan a que te elijan e influyen en la prominencia. Google permite pedirlas y te entrega un enlace y un código QR para compartir. Prohíbe ofrecer regalos o descuentos a cambio, y tampoco permite pedirle a un cliente que cambie o borre una reseña negativa.</p>
<p>El mejor momento es justo después de un trabajo bien terminado. Puedes usar un mensaje como este:</p>
<blockquote>Hola, Andrea. Gracias por confiar en nosotros para la instalación. Si tienes un minuto, nos ayuda mucho que cuentes tu experiencia en Google: [enlace]. Y si algo no quedó como esperabas, respóndeme por aquí y lo vemos.</blockquote>
<p>Pídelo a todos tus clientes, sin escoger solo a los contentos. Después responde cada reseña, con más cuidado las malas:</p>
<ol>
<li>Agradece y nombra el problema concreto.</li>
<li>Reconoce el error si lo hubo, sin pelear.</li>
<li>No publiques datos del cliente ni detalles de su compra.</li>
<li>Ofrece un correo o teléfono para resolverlo y firma con tu nombre.</li>
</ol>
<p>Quien lee esa conversación está decidiendo si te compra. Una respuesta tranquila le muestra cómo tratas un reclamo.</p>` },
      { id: "conectar-web", h2: "Paso 5: conecta la ficha con tu página web", html: `
<p>En el mapa te descubren; en la web confirman si haces lo que necesitan. Enlaza una página que tenga la misma dirección, el mismo teléfono y el mismo horario. Si tienes varias sucursales, cada una debería llevar a su propia página.</p>
<p>También ayuda tener una página por servicio importante, con las comunas que atiendes y fotos de trabajos reales. Evita crear veinte páginas iguales que solo cambian el nombre de la comuna: no le aportan nada a quien las lee. Si todavía no tienes sitio, revisa <a href="/blog/web-profesional-2026/">por qué tener una página web</a> y cuándo puedes esperar. Si prefieres que otro lo diseñe y lo mantenga, eso hacemos en <a href="/soluciones/sites/">Cóndor Sites</a>.</p>` },
      { id: "errores-frecuentes", h2: "Errores que te pueden costar visibilidad", html: `
<ul>
<li><strong>Tener dos fichas del mismo local.</strong> Pasa después de una mudanza o un cambio de dueño. Deja una sola con los datos correctos.</li>
<li><strong>Usar una oficina virtual como dirección.</strong> Las reglas de Google no aceptan casillas postales ni oficinas virtuales.</li>
<li><strong>Marcar demasiadas categorías.</strong> Google recomienda usar las menos posibles. Describe lo que tu negocio es, no todo lo que tiene.</li>
<li><strong>Comprar reseñas.</strong> Es interacción falsa, está prohibido y los clientes lo notan cuando diez opiniones dicen lo mismo.</li>
<li><strong>Dejar la ficha en manos de una sola persona.</strong> Si se va con la clave, recuperar el acceso toma tiempo. Ten al menos dos administradores.</li>
</ul>` },
      { id: "rutina-mensual", h2: "Rutina mensual para mantener tu ficha viva", html: `
<p>Con media hora al mes alcanza. Copia esta lista en tu calendario:</p>
<ul>
<li>Revisar horario normal y feriados del mes siguiente.</li>
<li>Subir dos o tres fotos nuevas y reales.</li>
<li>Responder todas las reseñas pendientes.</li>
<li>Enviar el enlace de reseñas a los clientes atendidos ese mes.</li>
<li>Probar el teléfono y el enlace a la web desde un celular.</li>
<li>Buscar tu servicio más tu comuna y anotar quién aparece.</li>
</ul>
<p>Si después de unos meses no mejoras, compara tu ficha con las que aparecen arriba. Mira la categoría, la cantidad y el contenido de las reseñas, las fotos y la web. Suele haber una diferencia evidente que puedes trabajar.</p>` },
    ],
    faq: [
      { q: "¿Cuánto cuesta aparecer en Google Maps?", a: "Crear y administrar tu Perfil de Empresa es gratis. Según Google, tampoco se puede pagar para mejorar la posición en los resultados locales." },
      { q: "¿Puedo aparecer en Google Maps sin local?", a: "Sí, si atiendes a los clientes donde ellos están, como un gasfíter o una empresa de aseo. Debes ocultar tu dirección e indicar una zona de servicio. No se aceptan casillas postales ni oficinas virtuales como dirección." },
      { q: "¿Por qué mi negocio no aparece en Google Maps?", a: "Las causas más comunes son una ficha sin verificar, una categoría poco precisa, información incompleta o que la persona busca desde lejos. Revisa primero el estado de la verificación en tu perfil." },
      { q: "¿Puedo dar un descuento a cambio de una reseña?", a: "No. Google prohíbe ofrecer productos gratis, descuentos u otros incentivos por reseñas. Puedes pedir una opinión honesta y facilitar el enlace." },
    ],
    relacionados: ["web-profesional-2026", "que-preparar-antes-de-hacer-tu-web", "te-escribieron-anoche"],
  },
  {
    slug: "primer-mensaje-respuesta",
    titulo: "Cómo responder a un cliente por WhatsApp: plantillas que avanzan la venta",
    seoTitulo: "Cómo responder a un cliente por WhatsApp: 8 plantillas",
    desc: "Cómo responder a un cliente por WhatsApp cuando pregunta precio, stock u hora: una fórmula de cuatro partes y ocho plantillas para adaptar y copiar.",
    clave: "cómo responder a un cliente por WhatsApp",
    categoria: "Ventas", solucion: "track", min: 6, destacado: false,
    extracto: "Una buena respuesta contesta lo que preguntaron y propone el paso siguiente. Fórmula, ejemplos corregidos y plantillas para precio, stock, cotización y silencio.",
    respuesta: "Para responder a un cliente por WhatsApp, saluda por su nombre, contesta primero lo que preguntó, haz una sola pregunta útil y propone un paso concreto, como elegir una hora o confirmar la comuna de despacho. Escribe corto, usa sus mismas palabras y evita mandar todo el catálogo en el primer mensaje.",
    secciones: [
      { id: "formula", h2: "La fórmula: responde, pregunta, propone", html: `
<p>Quien te escribe por primera vez hace una pequeña apuesta. Cree que puedes ayudarle y quiere comprobarlo rápido. Tu primera respuesta tiene que hacerle fácil seguir.</p>
<p>Funciona bien este orden:</p>
<ol>
<li><strong>Saluda con su nombre</strong>, si lo tienes, y di quién eres.</li>
<li><strong>Contesta lo que preguntó.</strong> Si pidió precio, el precio va primero. Si depende de algo, di de qué.</li>
<li><strong>Haz una sola pregunta</strong> que necesites para avanzar.</li>
<li><strong>Propone el paso siguiente</strong> con opciones concretas.</li>
</ol>
<p>Imagina que Camila escribe: “Hola, necesito una web para mi clínica dental, ¿cuánto sale?”. Una respuesta que avanza sería:</p>
<blockquote>Hola, Camila. Soy Diego. Para una clínica como la tuya, el valor depende de cuántos servicios quieras mostrar y de si necesitas reserva de horas. ¿Ya tienes fotos y textos? Si te acomoda, lo vemos en una llamada de 30 minutos: puedo el jueves a las 10:30 o el viernes a las 16:00.</blockquote>
<p>Usa su nombre y su rubro, explica por qué no hay un precio inmediato, pregunta una cosa y ofrece dos horas. Camila puede contestar con tres palabras.</p>` },
      { id: "errores", h2: "Cinco errores que apagan la conversación", html: `
<table>
<thead><tr><th>Lo que se escribe</th><th>Lo que entiende el cliente</th><th>Mejor así</th></tr></thead>
<tbody>
<tr><td>“Hola, ¿en qué te puedo ayudar?”, cuando ya lo explicó</td><td>No leyeron mi mensaje</td><td>“Hola, Pedro. Sí, reparamos lavadoras de esa marca.”</td></tr>
<tr><td>Quince líneas con todos los servicios</td><td>Tengo que buscar yo la respuesta</td><td>La respuesta a su duda y una pregunta</td></tr>
<tr><td>“Precio por interno”, estando ya en el interno</td><td>Me van a cobrar según la cara</td><td>El precio, o desde cuánto y de qué depende</td></tr>
<tr><td>“Sí, tenemos.”</td><td>¿Y ahora qué hago?</td><td>“Sí, en talla M y L. ¿A qué comuna sería el despacho?”</td></tr>
<tr><td>“Quedo atento.”</td><td>Me toca a mí mover esto</td><td>“¿Te lo reservo hasta mañana a las 18:00?”</td></tr>
</tbody>
</table>
<p>Pon atención al último si vendes por cotización. “Quedo atento” suena educado y deja todo el trabajo en manos de quien tiene menos ganas de hacerlo.</p>` },
      { id: "plantillas", h2: "Ocho plantillas para WhatsApp según lo que te preguntan", html: `
<p>Cambia lo que está entre corchetes. Léelas en voz alta antes de guardarlas: si nadie de tu equipo hablaría así, ajústalas.</p>
<h3>1. Pregunta el precio y es fijo</h3>
<p>Hola, [nombre]. El [producto] cuesta [precio] e incluye [detalle]. El despacho a [zona] es de [valor]. ¿A qué comuna sería?</p>
<h3>2. Pregunta el precio y depende</h3>
<p>Hola, [nombre]. Parte en [precio] y cambia según [medida, cantidad o distancia]. Si me mandas [dato], te doy el valor exacto hoy antes de las [hora].</p>
<h3>3. Pregunta si hay stock</h3>
<p>Hola, [nombre]. Sí, me quedan en [color o talla]. Puedes retirar hoy o te lo despacho [día]. ¿Cuál te acomoda?</p>
<h3>4. No tienes lo que busca</h3>
<p>Hola, [nombre]. Ese modelo se agotó y vuelve el [fecha]. Tengo uno parecido, que cambia en [diferencia]. ¿Te mando una foto o prefieres que te avise cuando llegue el otro?</p>
<h3>5. Quiere una hora</h3>
<p>Hola, [nombre]. Para [servicio] tengo el [día] a las [hora] o el [día] a las [hora]. Dura unos [minutos]. ¿Cuál te reservo?</p>
<h3>6. Mandaste la cotización y no respondió</h3>
<p>Hola, [nombre]. ¿Alcanzaste a ver la cotización de [trabajo]? Si te quedó una duda sobre [plazo o materiales], la vemos por aquí. El valor se mantiene hasta el [fecha].</p>
<h3>7. Dice que lo va a pensar</h3>
<p>Claro, [nombre]. Para ayudarte a decidir, ¿qué es lo que más te hace dudar: el precio, la fecha u otra cosa? Si te parece, te escribo el [día] para saber cómo vas.</p>
<h3>8. Reclama</h3>
<p>Hola, [nombre]. Lamento lo que pasó con [problema]. Ya estoy revisando tu pedido y te escribo hoy antes de las [hora] con una solución. ¿Me mandas una foto de cómo llegó?</p>` },
      { id: "sonar-humano", h2: "Cómo usar plantillas sin sonar a máquina", html: `
<ul>
<li><strong>Repite sus palabras.</strong> Si dijo “estufa”, escribe estufa y deja “equipo de calefacción” para la ficha técnica.</li>
<li><strong>Cambia la primera línea.</strong> El resto puede ser igual, pero el comienzo tiene que mostrar que leíste.</li>
<li><strong>Un mensaje, una idea.</strong> Es más cómodo de leer que un bloque enorme o siete mensajes seguidos.</li>
<li><strong>Cuida los audios.</strong> Úsalos si el cliente manda audios, y escribe siempre precios, fechas y direcciones para que pueda buscarlos.</li>
<li><strong>Modera el entusiasmo.</strong> Un “¡Hola!” está bien. Seis signos de exclamación cansan.</li>
</ul>
<p>En WhatsApp Business puedes guardar estas plantillas como respuestas rápidas y llamarlas escribiendo una barra (/) en el chat. Ponles nombres que cualquiera reconozca: precio, stock, hora, seguimiento.</p>` },
      { id: "seguimiento", h2: "Cuándo volver a escribir si no contesta", html: `
<p>El silencio puede significar que está ocupado, que comparó y duda o que ya compró en otra parte. Un seguimiento breve lo aclara. Este calendario es un punto de partida; ajústalo a lo que tarda tu cliente en decidir:</p>
<ol>
<li><strong>Al día siguiente:</strong> confirma que recibió la información y ofrece resolver dudas.</li>
<li><strong>A los tres o cuatro días:</strong> aporta algo nuevo, como una foto de un trabajo parecido, una alternativa más económica o una fecha disponible.</li>
<li><strong>A la semana:</strong> cierra con respeto. “Voy a dejar esto en pausa. Si lo retomas, escríbeme y seguimos desde aquí”.</li>
</ol>
<p>Si pide que no le escribas más, anótalo y cúmplelo. Y si te dio una fecha (“hablemos después del 15”), usa esa fecha y olvida el calendario.</p>
<p>Para que esto ocurra de verdad, cada conversación necesita una próxima acción escrita. Puedes llevarla en una <a href="/blog/planilla-de-clientes-se-queda-corta/">planilla de clientes</a> mientras el volumen lo permita.</p>` },
      { id: "ordenar-al-equipo", h2: "Si responden varias personas, pónganse de acuerdo", html: `
<p>Un cliente que recibe dos precios distintos deja de creer en ambos. Resuelvan estas cinco cosas en una reunión corta y déjenlas por escrito:</p>
<ul>
<li>Quién responde en cada horario y quién reemplaza.</li>
<li>Cuánto es lo máximo que puede esperar una consulta nueva.</li>
<li>Qué descuentos puede ofrecer cada persona sin preguntar.</li>
<li>Cuándo se pasa la conversación al teléfono o a una reunión.</li>
<li>Dónde se anota lo que se prometió.</li>
</ul>
<p>Para lo que llega de noche, prepara además un <a href="/blog/te-escribieron-anoche/">mensaje fuera de horario</a> que diga cuándo contestará una persona. Y si los chats ya superan a tu equipo, <a href="/soluciones/track/">Cóndor Track</a> puede dar esa primera respuesta al instante, asignar a quien corresponde y mantener visible lo que falta por retomar.</p>
<p>Como tarea para hoy, abre tus últimas cinco consultas perdidas y lee solo tu último mensaje en cada una. Si terminaba sin una pregunta ni una propuesta, ya sabes qué cambiar en la próxima.</p>` },
    ],
    faq: [
      { q: "¿Qué respondo cuando preguntan solo “precio”?", a: "Da el precio o el valor desde el que parte, explica en una frase qué incluye y pregunta el dato que falta. Evita contestar con otra pregunta sin entregar nada de información." },
      { q: "¿En cuánto tiempo hay que responder un WhatsApp?", a: "Lo antes que puedas sostener con una buena respuesta. Si vas a tardar, manda un aviso con una hora concreta. Un cliente espera mejor cuando sabe cuánto." },
      { q: "¿Es mejor tratar de tú o de usted?", a: "Sigue la forma en que te escribe el cliente. Si no hay pista, usa el trato habitual de tu negocio y mantén el mismo durante toda la conversación." },
      { q: "¿Puede responder una inteligencia artificial?", a: "Sí, para la primera respuesta y las dudas frecuentes, siempre que use información correcta de tu negocio y pase la conversación a una persona cuando haya un reclamo, una negociación o algo que no sabe." },
    ],
    relacionados: ["te-escribieron-anoche", "planilla-de-clientes-se-queda-corta", "whatsapp-business-o-crm"],
  },
  {
    slug: "que-preparar-antes-de-hacer-tu-web",
    titulo: "Qué se necesita para hacer una página web: lista completa",
    seoTitulo: "Qué se necesita para hacer una página web: lista completa",
    desc: "Qué se necesita para hacer una página web: dominio, hosting, textos, fotos, accesos y una persona que apruebe. Lista para llegar listo a la reunión.",
    clave: "qué se necesita para hacer una página web",
    categoria: "Web", solucion: "sites", min: 6, destacado: false,
    extracto: "Los textos y las fotos que faltan atrasan más que el diseño. Una lista ordenada, con plantillas para escribir cada sección aunque no te guste escribir.",
    respuesta: "Para hacer una página web necesitas un objetivo, un dominio, un hosting, tu logo, los textos de cada servicio, fotos propias, datos de contacto y una persona que apruebe. Si vas a vender en línea, suma productos, precios, medios de pago y despacho. Con eso reunido, el proyecto avanza sin pausas.",
    secciones: [
      { id: "define-el-objetivo", h2: "Antes de los colores, define para qué la quieres", html: `
<p>La primera pregunta de una reunión suele ser “¿qué estilo te gusta?”. Hay una más útil: cuando alguien entre a tu página, ¿qué quieres que haga?</p>
<p>Elige una acción principal. Puede ser escribirte por WhatsApp, reservar una hora, pedir una cotización o comprar. Las demás pueden existir, pero en segundo plano. Esta decisión ordena el resto: qué va arriba, qué dice el botón y qué información sobra.</p>
<p>Después completa esta frase: <strong>“Hacemos [qué] para [quién] en [dónde], y nos eligen porque [razón comprobable]”</strong>. Imagina una empresa de toldos: “Fabricamos e instalamos toldos para restaurantes en Santiago, y nos eligen porque vamos a medir antes de cotizar”. Con esa línea ya hay un titular, un público y una promesa que se puede cumplir.</p>
<p>Si te cuesta cerrarla, quédate un rato aquí. Es más barato aclararlo en una hoja que cuando el sitio está diseñado.</p>` },
      { id: "lista-completa", h2: "La lista completa, por prioridad", html: `
<table>
<thead><tr><th>Qué</th><th>Detalle</th><th>¿Frena el inicio?</th></tr></thead>
<tbody>
<tr><td>Objetivo y frase principal</td><td>Una acción, un público</td><td>Sí</td></tr>
<tr><td>Servicios o productos</td><td>Nombre, para quién, qué incluye, precio o cómo se cotiza</td><td>Sí</td></tr>
<tr><td>Datos de contacto</td><td>Teléfono, WhatsApp, correo, dirección, horario</td><td>Sí</td></tr>
<tr><td>Persona que aprueba</td><td>Una sola, con tiempo para revisar</td><td>Sí</td></tr>
<tr><td>Logo</td><td>Archivo original, idealmente vectorial o con fondo transparente</td><td>Conviene tenerlo</td></tr>
<tr><td>Fotos propias</td><td>Equipo, local, productos, trabajos terminados</td><td>Conviene tenerlas</td></tr>
<tr><td>Dominio</td><td>Nombre, dónde está registrado, quién tiene la clave</td><td>Antes de publicar</td></tr>
<tr><td>Hosting</td><td>Contratado por ti o incluido por quien hace el sitio</td><td>Antes de publicar</td></tr>
<tr><td>Preguntas frecuentes</td><td>Las que te hacen por WhatsApp</td><td>Se puede sumar después</td></tr>
<tr><td>Opiniones de clientes</td><td>Reales y con permiso para publicarlas</td><td>Se puede sumar después</td></tr>
</tbody>
</table>
<p>Si tienes resueltas las cuatro primeras filas, ya puedes tener una reunión provechosa. No esperes a que esté todo perfecto.</p>` },
      { id: "textos", h2: "Cómo escribir los textos si no te gusta escribir", html: `
<p>Los textos son lo que más se posterga. Un truco: no los escribas, dilos. Graba un audio como si le explicaras cada servicio a un cliente, transcríbelo y corta lo que sobre.</p>
<p>Para cada servicio responde estas seis preguntas, con una o dos frases por respuesta:</p>
<ol>
<li>¿Qué problema tiene la persona cuando te busca?</li>
<li>¿Qué haces tú, paso a paso?</li>
<li>¿Qué incluye y qué no?</li>
<li>¿Cuánto cuesta, o de qué depende el valor?</li>
<li>¿Cuánto demora?</li>
<li>¿Qué tiene que hacer para partir?</li>
</ol>
<p>Escribe con las palabras del cliente. Si te piden “arreglar el calefont”, esa frase tiene que estar en la página, aunque técnicamente sea una mantención de equipos de agua caliente. Es lo que la gente busca en Google y lo que reconoce al leer.</p>
<p>Revisa también tus chats. Las preguntas de los últimos veinte clientes son la sección de preguntas frecuentes, ya redactada por ellos.</p>` },
      { id: "fotos-y-logo", h2: "Fotos y logo: qué sirve y qué no", html: `
<p>Un celular actual y buena luz alcanzan para partir. Lo que más cambia una foto es limpiar el lugar y ponerse cerca de una ventana. Esta es una lista mínima:</p>
<ul>
<li>Una foto horizontal amplia de tu trabajo o tu local, para la portada.</li>
<li>Una del equipo, o de quien atiende.</li>
<li>Dos o tres por servicio, idealmente durante el trabajo y al terminar.</li>
<li>Detalles: herramientas, materiales, empaque.</li>
</ul>
<p>Manda los archivos originales en una carpeta compartida. WhatsApp puede comprimir las imágenes y se nota al verlas grandes. Nómbralas por servicio, porque “IMG_4821” no le dice nada a quien arma la página.</p>
<p>Evita fotos sacadas de Google: pueden tener derechos de autor. Si aparecen clientes, pide permiso antes. Y si solo tienes el logo pegado en un documento, pregunta a quien lo diseñó por el archivo original.</p>` },
      { id: "dominio-y-accesos", h2: "Dominio, hosting y accesos: evita la sorpresa del final", html: `
<p>El sitio está listo, todos están contentos y nadie sabe la clave del dominio. Para que no te pase, resuelve esto la primera semana:</p>
<ul>
<li><strong>Si no tienes dominio,</strong> elige uno corto, fácil de dictar por teléfono y parecido a tu marca. Los .cl se registran en <a href="https://www.nic.cl/">NIC Chile</a>.</li>
<li><strong>Si ya tienes,</strong> comprueba que está a nombre de tu empresa, cuándo vence y quién puede entrar a la cuenta.</li>
<li><strong>Si usas correo con ese dominio,</strong> avísalo desde el comienzo. Un cambio mal hecho puede dejarte sin recibir mensajes.</li>
<li><strong>Si hay una web antigua,</strong> haz una lista de las páginas que reciben visitas, para redirigirlas.</li>
<li><strong>Si tienes ficha de Google, Analytics o anuncios,</strong> reúne los accesos y revisa que las cuentas sean tuyas.</li>
</ul>
<p>Guarda las claves en un administrador de contraseñas y da acceso con usuarios separados cuando se pueda. Para entender qué ocurre si algo vence, lee <a href="/blog/que-pasa-si-dejas-de-pagar-tu-web/">qué pasa si no pagas el hosting o el dominio</a>.</p>` },
      { id: "si-vas-a-vender", h2: "Si es una tienda online, agrega esto", html: `
<ul>
<li>Planilla de productos con nombre, código, precio, descripción, variantes y stock.</li>
<li>Fotos con el mismo nombre que el código del producto.</li>
<li>Medios de pago que usan tus clientes y la cuenta donde recibirás la plata.</li>
<li>Zonas, costos y plazos de despacho.</li>
<li>Política de cambios, garantía y retracto.</li>
<li>Quién prepara los pedidos, quién emite la boleta y quién responde los reclamos.</li>
</ul>
<p>Parte con los productos que más vendes y agrega el resto después. Veinte fichas bien hechas sirven más que trescientas con una foto borrosa.</p>` },
      { id: "errores-que-atrasan", h2: "Lo que más complica un proyecto web", html: `
<ul>
<li><strong>Mandar el material por partes.</strong> Un logo por correo, tres fotos por WhatsApp y un texto por audio. Algo se pierde seguro. Usa una sola carpeta.</li>
<li><strong>Pedir “algo como esta página” sin explicar qué te gusta.</strong> Puede ser el color, el orden o las fotos. Dilo, y adjunta también un ejemplo de lo que no quieres.</li>
<li><strong>Dejar los precios para el final.</strong> Si van publicados, afectan el diseño. Si no van, hay que explicar cómo se cotiza.</li>
<li><strong>Sumar funciones a mitad de camino.</strong> Anótalas en una lista para la segunda etapa.</li>
<li><strong>Revisar solo en el computador.</strong> Abre cada avance en tu celular, que es donde probablemente lo verán tus clientes.</li>
</ul>` },
      { id: "plan-una-semana", h2: "Un plan para reunir todo en una semana", html: `
<ol>
<li><strong>Lunes:</strong> objetivo, frase principal y nombre de quien aprueba.</li>
<li><strong>Martes:</strong> audios respondiendo las seis preguntas por servicio.</li>
<li><strong>Miércoles:</strong> fotos.</li>
<li><strong>Jueves:</strong> logo, dominio y accesos.</li>
<li><strong>Viernes:</strong> preguntas frecuentes y tres sitios que te gusten, anotando qué te gusta de cada uno.</li>
</ol>
<p>Pon todo en una carpeta con subcarpetas simples: textos, fotos, logo y accesos (sin claves escritas en un documento abierto). Sobre las aprobaciones, junta los comentarios de tu equipo y manda una sola lista. Si cinco personas opinan por separado, el proyecto se demora y nadie queda conforme.</p>
<p>Si ya tienes una parte, llévala a la primera reunión. En <a href="/soluciones/sites/">Cóndor Sites</a> revisamos qué hay, qué falta y dejamos el alcance y el plazo por escrito antes de empezar.</p>` },
    ],
    faq: [
      { q: "¿Qué se compra primero, el dominio o el hosting?", a: "El dominio, porque el nombre puede estar tomado y conviene asegurarlo. El hosting se puede definir cuando sepas cómo se construirá el sitio, y a veces viene incluido en el servicio." },
      { q: "¿Puedo hacer una página web sin fotos profesionales?", a: "Sí. Fotos propias, nítidas y con buena luz funcionan bien para comenzar. Una sesión profesional puede venir después, cuando sepas qué páginas reciben más visitas." },
      { q: "¿Cuántas páginas necesita mi sitio?", a: "Para un negocio de servicios suelen bastar un inicio, una página por servicio principal, una de quiénes son y una de contacto. Agrega más cuando tengas algo útil que explicar." },
      { q: "¿Cuánto se demora hacer una página web?", a: "Depende del alcance y de cuándo estén listos los textos, las fotos y las aprobaciones. Pide un plazo por escrito y pregunta qué entregas tuyas pueden moverlo." },
    ],
    relacionados: ["cuanto-cuesta-una-pagina-web-en-chile", "web-profesional-2026", "que-pasa-si-dejas-de-pagar-tu-web"],
  },
  {
    slug: "planilla-de-clientes-se-queda-corta",
    titulo: "Planilla de clientes en Excel: qué columnas usar y cuándo cambiar a un CRM",
    seoTitulo: "Planilla de clientes en Excel: columnas, ejemplo y uso",
    desc: "Arma una planilla de clientes en Excel o Google Sheets con las columnas correctas, un ejemplo listo para copiar y una rutina para dar seguimiento.",
    clave: "planilla de clientes",
    categoria: "Ventas", solucion: "track", min: 6, destacado: false,
    extracto: "Una planilla bien llevada vale más que un sistema que nadie abre. Qué columnas necesita, cómo se llena, qué rutina seguir y en qué momento deja de servir.",
    respuesta: "Una planilla de clientes debe tener nombre, contacto, canal de origen, qué necesita, etapa, monto, próxima acción, fecha de esa acción y responsable. Usa una fila por oportunidad y listas desplegables para la etapa. La columna clave es la fecha de la próxima acción, porque te dice a quién escribirle hoy.",
    secciones: [
      { id: "tu-planilla-es-un-crm", h2: "Tu planilla ya es un CRM, aunque sea básico", html: `
<p>Un CRM es un registro de clientes que ayuda a vender. Si anotas quién te escribió y qué le cotizaste, ya tienes uno. Hecho a mano, sin avisos y con algunas celdas en amarillo que solo tú entiendes, pero lo tienes.</p>
<p>Lo que suele fallar es la forma de usarlo. Imagina una empresa que instala cortinas. La planilla tiene nombre, teléfono y una columna de observaciones donde dice “llamar”. ¿Llamar cuándo? ¿Quién? ¿Para qué? Tres semanas después nadie sabe si ese cliente compró, y la cotización que alguien midió, calculó y envió queda sin respuesta.</p>
<p>Antes de contratar un sistema, corrige eso. Toma una tarde, es gratis y te servirá igual si más adelante te cambias.</p>` },
      { id: "columnas", h2: "Las columnas que necesita una planilla de clientes", html: `
<table>
<thead><tr><th>Columna</th><th>Cómo llenarla</th><th>Para qué sirve</th></tr></thead>
<tbody>
<tr><td>Fecha de ingreso</td><td>Día en que llegó la consulta</td><td>Ver cuánto lleva abierta</td></tr>
<tr><td>Nombre y empresa</td><td>En columnas separadas</td><td>Buscar y evitar repetidos</td></tr>
<tr><td>Teléfono y correo</td><td>Siempre con el mismo formato</td><td>Contactar sin revisar chats</td></tr>
<tr><td>Canal de origen</td><td>Lista: Instagram, Google, web, recomendación, anuncio</td><td>Saber de dónde vienen las ventas</td></tr>
<tr><td>Qué necesita</td><td>Una frase con sus palabras</td><td>Retomar con contexto</td></tr>
<tr><td>Etapa</td><td>Lista: nuevo, contactado, cotizado, en decisión, ganado, perdido</td><td>Ver dónde se atasca</td></tr>
<tr><td>Monto</td><td>Solo números</td><td>Priorizar y sumar</td></tr>
<tr><td><strong>Próxima acción</strong></td><td>Con verbo: llamar, mandar muestra, confirmar medida</td><td>Saber qué hacer</td></tr>
<tr><td><strong>Fecha de la acción</strong></td><td>Un día exacto</td><td>Saber cuándo</td></tr>
<tr><td>Responsable</td><td>Una persona</td><td>Que nadie suponga que lo hizo otro</td></tr>
<tr><td>Motivo de pérdida</td><td>Lista: precio, plazo, no respondió, compró en otra parte</td><td>Aprender qué corregir</td></tr>
</tbody>
</table>
<p>Resiste la tentación de agregar cumpleaños, cargo, segunda dirección y otras quince columnas. Cada campo es trabajo para alguien. Si una columna no cambia ninguna decisión, sobra.</p>` },
      { id: "ejemplo", h2: "Ejemplo de planilla de clientes para copiar", html: `
<p>Estos datos son inventados. Copia la estructura y reemplázalos por los tuyos:</p>
<table>
<thead><tr><th>Cliente</th><th>Origen</th><th>Necesita</th><th>Etapa</th><th>Monto</th><th>Próxima acción</th><th>Fecha</th><th>Responsable</th></tr></thead>
<tbody>
<tr><td>Marcela R.</td><td>Instagram</td><td>Cortinas para 3 dormitorios</td><td>Cotizado</td><td>$420.000</td><td>Llamar por duda de color</td><td>12 marzo</td><td>Paula</td></tr>
<tr><td>Oficina Norte</td><td>Recomendación</td><td>Persianas para 12 ventanas</td><td>Contactado</td><td>Por definir</td><td>Visitar para medir</td><td>13 marzo</td><td>Jorge</td></tr>
<tr><td>Luis T.</td><td>Google</td><td>Reparar un roller</td><td>Nuevo</td><td>$35.000</td><td>Pedir foto del mecanismo</td><td>11 marzo</td><td>Paula</td></tr>
</tbody>
</table>
<p>Fíjate en la próxima acción. “Llamar por duda de color” le permite a cualquiera del equipo retomar la conversación sin preguntarle a Paula.</p>` },
      { id: "como-armarla", h2: "Cómo armarla en Excel o Google Sheets", html: `
<ol>
<li><strong>Crea una hoja para oportunidades.</strong> Una fila por cada venta posible. Si un cliente pide dos trabajos, son dos filas.</li>
<li><strong>Congela la primera fila</strong> y activa los filtros.</li>
<li><strong>Usa listas desplegables</strong> en origen, etapa, responsable y motivo de pérdida. Así “Insta”, “IG” e “Instagram” no terminan contando por separado.</li>
<li><strong>Da formato de fecha</strong> a las columnas de fechas, para poder ordenarlas.</li>
<li><strong>Agrega color automático</strong> con formato condicional: rojo si la fecha de la acción ya pasó, amarillo si es hoy.</li>
<li><strong>Crea una vista “Hoy”</strong> con un filtro: etapas abiertas y fecha de hoy o anterior.</li>
<li><strong>Limita los permisos.</strong> Comparte con quienes la usan y nadie más. Ahí hay datos personales de tus clientes.</li>
</ol>
<p>Google Sheets es cómodo si varias personas editan a la vez. Excel funciona bien si trabajas solo o si tu empresa ya comparte archivos con él. La herramienta importa menos que usar un solo archivo.</p>` },
      { id: "rutina", h2: "La rutina que la mantiene viva", html: `
<h3>Cada mañana, diez minutos</h3>
<p>Abre la vista “Hoy”, haz esas acciones y escribe la siguiente. Una oportunidad abierta nunca debería quedar sin próxima fecha.</p>
<h3>Cada consulta nueva, en el momento</h3>
<p>Anótala antes de cerrar el chat. Si lo dejas para la tarde, se junta con otras seis. Para que esa primera conversación avance, usa estas <a href="/blog/primer-mensaje-respuesta/">plantillas para responder por WhatsApp</a>.</p>
<h3>Cada viernes, veinte minutos</h3>
<ul>
<li>¿Qué cotizaciones llevan más de una semana sin movimiento?</li>
<li>¿Quién tiene acciones vencidas y qué ayuda necesita?</li>
<li>¿Qué se ganó y de qué canal vino?</li>
<li>¿Qué se perdió y por qué?</li>
</ul>
<p>Después de un par de meses esas respuestas empiezan a mostrar un patrón. Podrías descubrir que las recomendaciones cierran casi siempre y que un canal que te quita mucho tiempo no ha traído ninguna venta.</p>` },
      { id: "errores-comunes", h2: "Seis errores que arruinan una planilla de clientes", html: `
<ul>
<li><strong>Una pestaña por mes.</strong> El cliente que consultó en marzo y decide en mayo queda en una hoja que ya nadie mira. Usa una sola hoja y filtra por fecha.</li>
<li><strong>Una copia por vendedor.</strong> A las dos semanas hay tres versiones. Un archivo, varios usuarios.</li>
<li><strong>Colores con significado secreto.</strong> Si el verde quiere decir “pagó”, crea una columna que diga “pagó”. Los colores no se pueden filtrar ni sumar con facilidad.</li>
<li><strong>Etapas que describen ánimo.</strong> “Interesado” o “tibio” dependen de quién lo anota. “Cotizado” es un hecho.</li>
<li><strong>Borrar a los perdidos.</strong> Cámbiales la etapa y anota el motivo. Ahí están las razones por las que no te compran.</li>
<li><strong>Todo en observaciones.</strong> Si ahí aparecen fechas y montos, esa información no se puede ordenar. Llévala a su columna.</li>
</ul>
<p>Si tu planilla actual tiene varios de estos problemas, no intentes arreglar todo el historial. Crea una hoja nueva, pasa solo las oportunidades abiertas y guarda la antigua como archivo de consulta. En una tarde vuelves a tener algo en lo que se puede confiar.</p>` },
      { id: "cuando-se-queda-corta", h2: "Cuándo la planilla se queda corta", html: `
<p>Prueba esto: elige diez clientes al azar. ¿Puedes decir su etapa, qué se conversó por última vez y qué toca ahora, sin abrir WhatsApp? Si la planilla está ordenada y aun así no puedes, llegaste a su límite.</p>
<p>Otras señales claras:</p>
<ul>
<li>Pasas más rato actualizando filas que hablando con clientes.</li>
<li>Los mensajes llegan por tres canales y hay que copiarlos a mano.</li>
<li>Dos personas editaron lo mismo y se perdió un dato.</li>
<li>Las fechas vencidas se acumulan aunque el equipo haga su parte.</li>
<li>Necesitas que alguien responda cuando ustedes duermen.</li>
</ul>
<p>Un CRM junta la conversación con la ficha, avisa lo pendiente y muestra resultados por canal. Si todavía estás decidiendo, la comparación entre <a href="/blog/whatsapp-business-o-crm/">WhatsApp Business y un CRM</a> trae un puntaje para hacerlo con calma.</p>
<p>La buena noticia es que el orden que armaste no se pierde. Tus etapas, tus motivos de pérdida y tus contactos limpios son justo lo que se necesita para configurar un sistema. Con ese material empezamos en <a href="/soluciones/track/">Cóndor Track</a>: levantamos cómo atiendes hoy y construimos el seguimiento alrededor de tu proceso.</p>` },
    ],
    faq: [
      { q: "¿Qué debe llevar una planilla de clientes?", a: "Como mínimo: nombre, contacto, canal de origen, qué necesita, etapa, próxima acción, fecha y responsable. Si cotizas, agrega el monto y el motivo cuando se pierde la venta." },
      { q: "¿Es mejor Excel o Google Sheets para llevar clientes?", a: "Google Sheets facilita que varias personas trabajen a la vez desde distintos lugares. Excel es buena opción si trabajas solo o ya lo usas en la empresa. Lo importante es mantener un único archivo." },
      { q: "¿Cómo hago seguimiento de clientes en una planilla?", a: "Escribe una próxima acción con fecha para cada oportunidad abierta y filtra todos los días las que vencen hoy o ya vencieron. Al terminar una acción, define la siguiente antes de pasar a otro cliente." },
      { q: "¿Cuántos clientes aguanta una planilla?", a: "El límite suele aparecer antes por la cantidad de personas y canales que por el número de filas. Si el equipo no alcanza a mantenerla al día, ya se quedó corta aunque tenga pocos clientes." },
    ],
    relacionados: ["whatsapp-business-o-crm", "primer-mensaje-respuesta", "medula-el-cerebro-de-tu-empresa"],
  },
  {
    slug: "cuanto-cuesta-una-pagina-web-en-chile",
    titulo: "¿Cuánto cuesta una página web en Chile? Precios y costos que nadie te avisa",
    seoTitulo: "Cuánto cuesta una página web en Chile: precios y costos",
    desc: "Cuánto cuesta una página web en Chile según quién la haga, qué gastos siguen después de publicarla y cómo comparar cotizaciones con el costo total.",
    clave: "cuánto cuesta una página web en Chile",
    categoria: "Web", solucion: "sites", min: 6, destacado: false,
    extracto: "Dos cotizaciones con el mismo diseño pueden terminar costando muy distinto. Qué mueve el precio, qué se paga después y una tabla para comparar bien.",
    respuesta: "El costo de una página web en Chile depende de quién la hace, cuántas páginas tiene y si vende en línea. En cualquier propuesta, suma creación, dominio, hosting, mantención y cambios.",
    secciones: [
      { id: "por-que-varia", h2: "Por qué te dan precios tan distintos", html: `
<p>Pides tres cotizaciones para “una página web” y recibes tres números que no se parecen. Muchas veces es porque cada uno entendió un trabajo diferente. Uno piensa en una plantilla con tus datos, otro en un diseño propio con textos incluidos y el tercero en un sistema con reservas.</p>
<p>Estas son las cosas que más mueven el precio:</p>
<ul>
<li><strong>Cantidad de páginas distintas.</strong> Diez servicios con la misma estructura cuestan menos que diez diseños diferentes.</li>
<li><strong>Diseño propio o plantilla.</strong> La plantilla abarata y limita.</li>
<li><strong>Textos y fotos.</strong> Alguien tiene que hacerlos: tú o el proveedor.</li>
<li><strong>Funciones.</strong> Un formulario es simple. Reservas, pagos, cuentas de usuario o conexión con tu inventario suman trabajo.</li>
<li><strong>Venta en línea.</strong> Implica productos, pagos, despacho y pruebas.</li>
<li><strong>Lo que pasa después.</strong> Hosting, soporte y cambios pueden venir incluidos o cobrarse cada vez.</li>
</ul>
<p>Por eso la pregunta “¿cuánto sale?” se responde mejor cuando le agregas “¿y qué incluye?”.</p>` },
      { id: "opciones", h2: "Cuatro formas de hacer una página web y cómo se paga cada una", html: `
<table>
<thead><tr><th>Opción</th><th>Costo inicial</th><th>Costo mensual o anual</th><th>Tu tiempo</th><th>Calza si…</th></tr></thead>
<tbody>
<tr><td>Hacerla tú con un constructor</td><td>Bajo</td><td>Suscripción, más dominio</td><td>Alto</td><td>Estás probando una idea y te gusta hacerlo</td></tr>
<tr><td>Diseñador independiente</td><td>Bajo a medio, según experiencia</td><td>Hosting y cambios, normalmente aparte</td><td>Medio</td><td>Necesitas algo acotado y tienes claro qué quieres</td></tr>
<tr><td>Agencia, por proyecto</td><td>Medio a alto</td><td>Mantención opcional o por contrato</td><td>Medio</td><td>El sitio es grande o tiene funciones especiales</td></tr>
<tr><td>Servicio mensual</td><td>Bajo o ninguno</td><td>Mensualidad mientras lo uses</td><td>Bajo</td><td>Quieres que otra persona lo mantenga</td></tr>
</tbody>
</table>
<p>No pusimos cifras del mercado porque cambian mucho y un promedio te serviría poco. Pide dos o tres cotizaciones con el mismo encargo y tendrás un rango real para tu caso.</p>
<p>Ninguna opción gana siempre. Un sitio hecho por ti puede ser perfecto para validar un negocio. Un proyecto grande con sistemas internos necesita otra clase de equipo.</p>` },
      { id: "costos-despues", h2: "Los costos que aparecen después de publicar", html: `
<p>El precio de creación se paga una vez. Estos otros te acompañan:</p>
<ul>
<li><strong>Dominio.</strong> Se renueva cada cierto tiempo. Las tarifas vigentes de los .cl están publicadas en <a href="https://www.nic.cl/dominios/tarifas.html">NIC Chile</a>.</li>
<li><strong>Hosting.</strong> Mensual o anual. Revisa si el precio de la primera contratación sube al renovar.</li>
<li><strong>Correo de empresa.</strong> A veces viene con el hosting y a veces se paga por casilla.</li>
<li><strong>Licencias.</strong> Plantillas, complementos o aplicaciones con cobro periódico, a veces en dólares.</li>
<li><strong>Cambios.</strong> Un horario nuevo, un servicio más, una foto. Pregunta cuánto vale y cuánto tarda.</li>
<li><strong>Comisiones.</strong> Si vendes en línea, el medio de pago cobra por transacción.</li>
</ul>
<p>Imagina que encargas un sitio barato y, seis meses después, necesitas cambiar los precios de tres servicios. Si nadie quedó a cargo, vas a pagar por el cambio, esperar o dejar la información vieja. Esa última opción también cuesta: cada cliente que llega con el precio equivocado empieza la conversación molesto.</p>` },
      { id: "comparar", h2: "Cómo comparar cotizaciones sin equivocarte", html: `
<p>Lleva todas las propuestas al mismo plazo. Dos años es razonable, porque muestra lo que se paga después del lanzamiento:</p>
<blockquote>Costo a 2 años = creación + (mensualidad × 24) + dominio + hosting + licencias + cambios que esperas pedir</blockquote>
<p>Después revisa que comparen lo mismo. Pide que cada proveedor marque sí, no o el valor:</p>
<ul>
<li>¿El precio incluye IVA?</li>
<li>¿Cuántas páginas y cuántas rondas de corrección?</li>
<li>¿Quién escribe los textos y consigue las fotos?</li>
<li>¿Se ve bien en celulares y se prueba antes de publicar?</li>
<li>¿Incluye los títulos y descripciones que aparecen en Google?</li>
<li>¿El dominio queda a mi nombre?</li>
<li>¿Qué soporte hay y en cuánto tiempo responden?</li>
<li>¿Qué me entregan si termino el servicio?</li>
<li>¿Cuál es el plazo y qué pasa si se atrasan?</li>
</ul>
<p>Una propuesta más cara puede salir más barata cuando llenas la lista. También puede ocurrir al revés, y conviene saberlo antes de firmar.</p>` },
      { id: "encargo", h2: "Un encargo de una página para pedir precio", html: `
<p>Las cotizaciones se pueden comparar cuando todos responden al mismo pedido. Copia este formato, complétalo y mándalo igual a cada proveedor:</p>
<blockquote>Somos [empresa] y hacemos [servicio] para [clientes] en [zona]. Queremos que quien entre a la web [acción principal]. Necesitamos [número] páginas: [lista]. Tenemos listos [textos, fotos, logo] y nos falta [lo que falta]. Funciones: [formulario, reservas, pagos]. Ya tenemos dominio: [sí o no]. Nos gustaría publicar en [fecha]. Por favor indiquen valor con IVA, qué incluye, plazo, costo mensual posterior y qué nos entregan si terminamos el servicio.</blockquote>
<p>Si un proveedor te hace buenas preguntas después de leerlo, es una señal favorable. Quiere entender el trabajo antes de ponerle precio. Si contesta con un número en dos minutos y ningún detalle, pídele que lo desglose. Puede ser una tarifa fija perfectamente razonable, pero necesitas saber qué cubre.</p>` },
      { id: "gastar-menos", h2: "Cómo gastar menos sin quedar con una web mala", html: `
<ol>
<li><strong>Parte por lo que vende.</strong> Inicio, servicios principales y contacto. El blog y la galería pueden venir después.</li>
<li><strong>Llega con el contenido.</strong> Textos y fotos listos ahorran horas de otra persona. Usa esta <a href="/blog/que-preparar-antes-de-hacer-tu-web/">lista de lo que se necesita para hacer una página web</a>.</li>
<li><strong>Pide un encargo por escrito.</strong> Los cambios de idea a mitad de camino son lo que más infla un proyecto.</li>
<li><strong>Deja las funciones caras para cuando las necesites.</strong> Si recibes tres reservas a la semana, un botón de WhatsApp puede bastar por ahora.</li>
<li><strong>No ahorres en lo que después cuesta recuperar.</strong> El dominio a tu nombre, un respaldo y un contacto que funcione.</li>
</ol>
<p>Para saber si la inversión tiene sentido, haz la cuenta al revés: ¿cuántos clientes nuevos necesitas al año para pagarla? Imagina que cada trabajo te deja $80.000 de ganancia y la web cuesta $420.000 anuales. Con seis trabajos que no habrías conseguido de otra forma, queda pagada. Si ese número te parece imposible, primero revisa tu oferta o elige una opción más simple.</p>` },
    ],
    faq: [
      { q: "¿Cuánto cuesta mantener una página web en Chile?", a: "Depende de lo que contrates: dominio, hosting, licencias, soporte y cambios. En Cóndor Sites, el hosting, el soporte y los ajustes menores forman parte del servicio." },
      { q: "¿Se puede hacer una página web gratis?", a: "Sí, con constructores que ofrecen planes gratuitos, normalmente con límites como publicidad o una dirección que no es tuya. Sirve para probar una idea. Para un negocio en marcha conviene tener dominio propio." },
      { q: "¿Cuánto cuesta una tienda online?", a: "Suele costar más que un sitio informativo, porque suma catálogo, pagos, despacho y pruebas. Pide la cotización con la cantidad de productos, los medios de pago y si necesitas conectar inventario." },
      { q: "¿Es mejor pagar una vez o una mensualidad?", a: "Pagar una vez conviene si puedes mantener el sitio por tu cuenta. La mensualidad conviene si quieres soporte y cambios continuos. Compara ambas a dos años y revisa qué te queda si terminas el contrato." },
      { q: "¿Los precios de páginas web incluyen IVA?", a: "No siempre se indica. Pregunta si el valor es neto o con IVA incluido antes de comparar. Los precios de Cóndor Sites para Chile publicados aquí incluyen IVA." },
    ],
    relacionados: ["que-preparar-antes-de-hacer-tu-web", "que-pasa-si-dejas-de-pagar-tu-web", "web-profesional-2026"],
  },
  {
    slug: "anuncios-en-meta-mensajes-o-ventas",
    titulo: "Cómo saber si tus anuncios en Meta traen ventas y no solo mensajes",
    seoTitulo: "Cómo saber si tus anuncios en Meta traen ventas",
    desc: "Mide si tus anuncios en Meta (Facebook e Instagram) traen ventas: qué anotar en cada chat, cómo calcular el costo por venta y cuándo pausar o invertir más.",
    clave: "medir ventas de anuncios en Meta",
    categoria: "Anuncios", solucion: "ads", min: 6, destacado: false,
    extracto: "Un mensaje barato puede salir carísimo si nadie compra. Cómo seguir cada conversación desde el anuncio hasta el pago y decidir con el costo por venta.",
    respuesta: "Para saber si tus anuncios en Meta traen ventas, anota de qué anuncio llegó cada conversación y en qué terminó. Luego divide lo invertido por las ventas cerradas de ese anuncio. Compara ese costo por venta con la ganancia que te deja cada una. El costo por mensaje, solo, no te dice si ganas plata.",
    secciones: [
      { id: "mensaje-no-es-venta", h2: "Por qué muchos mensajes pueden significar pocas ventas", html: `
<p>El reporte dice que el anuncio trajo cien conversaciones a muy buen precio. Tu equipo pasó la semana contestando “¿precio?” y al final vendió dos veces. Los dos datos son ciertos, y miden cosas distintas.</p>
<p>Meta entrega resultados según lo que le pides. En campañas de mensajes puedes optimizar para conseguir conversaciones y, si tu cuenta cumple los requisitos, también para compras o clientes potenciales. Si pediste conversaciones, el sistema busca personas con probabilidad de escribir. Que además compren depende de la oferta, del precio, de cómo respondes y de que esa señal exista en alguna parte.</p>
<p>Por eso conviene separar tres preguntas: ¿el anuncio atrae a la persona correcta?, ¿tu equipo la atiende bien?, ¿la venta deja ganancia después de pagar la publicidad? Cada una se arregla en un lugar distinto.</p>` },
      { id: "ejemplo-dos-anuncios", h2: "El ejemplo de los dos anuncios", html: `
<p>Imagina una tienda de muebles que invierte lo mismo en dos anuncios. Los números son inventados, para mostrar la cuenta:</p>
<table>
<thead><tr><th></th><th>Anuncio A: “Muebles desde $29.990”</th><th>Anuncio B: “Comedor de 6 sillas, medidas y precio”</th></tr></thead>
<tbody>
<tr><td>Inversión</td><td>$200.000</td><td>$200.000</td></tr>
<tr><td>Conversaciones</td><td>100</td><td>40</td></tr>
<tr><td>Costo por conversación</td><td>$2.000</td><td>$5.000</td></tr>
<tr><td>Ventas</td><td>2</td><td>8</td></tr>
<tr><td><strong>Costo por venta</strong></td><td><strong>$100.000</strong></td><td><strong>$25.000</strong></td></tr>
</tbody>
</table>
<p>Si miras el costo por conversación, el A parece mejor y le subirías el presupuesto. Si miras el costo por venta, el B vende cuatro veces más con la misma plata. Además, ocupó menos horas de tu equipo.</p>
<p>El B filtra antes del clic: muestra medidas y precio, así que escribe quien ya sabe que le interesa ese comedor.</p>` },
      { id: "que-medir", h2: "Los cinco números que tienes que mirar", html: `
<ol>
<li><strong>Costo por conversación.</strong> Inversión dividida por chats iniciados. Sirve para comparar anuncios con la misma oferta.</li>
<li><strong>Porcentaje de conversaciones útiles.</strong> Chats de personas que calzan con lo que vendes, sobre el total. Define “útil” por escrito: por ejemplo, está en tu zona y necesita el producto este mes.</li>
<li><strong>Porcentaje de cierre.</strong> Ventas divididas por conversaciones útiles. Habla de la oferta y de la atención.</li>
<li><strong>Costo por venta.</strong> Inversión dividida por ventas. Es el número que manda.</li>
<li><strong>Ganancia por venta.</strong> Precio menos IVA, costo del producto, despacho, comisiones y otros gastos de esa venta.</li>
</ol>
<p>Con los dos últimos tienes el límite. Si una venta te deja $30.000 antes de publicidad y conseguirla costó $25.000, ganas $5.000. Si costó $100.000, estás pagando para vender. El caso cambia si el cliente vuelve a comprar, pero cuenta esa recompra solo cuando tengas datos de que ocurre.</p>` },
      { id: "como-seguir", h2: "Cómo seguir cada venta hasta su anuncio, paso a paso", html: `
<h3>Si vendes por WhatsApp o mensaje directo</h3>
<ol>
<li><strong>Ponle un código a cada anuncio</strong> en el mensaje inicial que se carga en el chat. Por ejemplo: “Hola, quiero información del comedor de 6 sillas (C6)”.</li>
<li><strong>Anota cada conversación</strong> con fecha, código, qué necesita, etapa, monto y resultado. Una <a href="/blog/planilla-de-clientes-se-queda-corta/">planilla de clientes</a> basta para partir.</li>
<li><strong>Pregunta cuando falte el dato.</strong> “¿Dónde nos viste?” es una pregunta normal al comienzo de un chat.</li>
<li><strong>Marca el motivo de pérdida:</strong> precio, zona, no respondió, buscaba otra cosa.</li>
<li><strong>Cruza una vez por semana</strong> lo invertido por anuncio con las ventas de cada código.</li>
</ol>
<h3>Si vendes en una tienda online</h3>
<ol>
<li>Instala el píxel de Meta y, si puedes, la API de conversiones, que envía los eventos desde el servidor.</li>
<li>Haz una compra de prueba y confirma que el evento se registre una sola vez y con el monto correcto.</li>
<li>Agrega parámetros UTM a los enlaces para reconocer campaña y anuncio en tu herramienta de análisis.</li>
<li>Compara cada semana el reporte con los pedidos pagados de la tienda.</li>
</ol>` },
      { id: "por-que-no-cuadra", h2: "Por qué los números de Meta no cuadran con tu caja", html: `
<p>Es normal que haya diferencias. Meta atribuye una conversión a un anuncio dentro de un período, según la configuración que tenga el conjunto de anuncios. Por ejemplo, puede contar compras ocurridas hasta siete días después de un clic, o un día después de ver el anuncio.</p>
<p>Eso produce varias situaciones: alguien vio tu anuncio, pero igual te iba a comprar; una persona hizo clic hoy y pagó en dos semanas; la compra se cerró por transferencia en WhatsApp y Meta nunca se enteró.</p>
<p>Usa cada fuente para lo que sirve. El Administrador de anuncios ayuda a comparar anuncios entre sí. Tu registro de ventas dice cuánta plata entró. Y como control general, divide todas tus ventas del mes por toda tu inversión en anuncios. Si subes el presupuesto tres meses seguidos y tus ventas totales no se mueven, desconfía de un reporte que diga que todo va excelente.</p>` },
      { id: "diagnostico", h2: "Qué corregir según lo que encuentres", html: `
<table>
<thead><tr><th>Lo que ves</th><th>Causa probable</th><th>Qué probar</th></tr></thead>
<tbody>
<tr><td>Muchos chats y pocos útiles</td><td>El anuncio promete algo demasiado amplio</td><td>Mostrar precio, zona, medida o para quién es</td></tr>
<tr><td>Chats útiles que dejan de contestar</td><td>Respuesta lenta o sin siguiente paso</td><td>Mejorar la primera respuesta y el seguimiento</td></tr>
<tr><td>Preguntan el precio y se van</td><td>Se enteran tarde o no ven la diferencia</td><td>Poner el precio en el anuncio y explicar qué incluye</td></tr>
<tr><td>Se vende, pero sin ganancia</td><td>Margen bajo para el costo de conseguir la venta</td><td>Packs, productos con más margen o recompra</td></tr>
<tr><td>Pocos chats, buenos cierres</td><td>Buena oferta con poco alcance</td><td>Nuevos creativos con la misma promesa y subir de a poco</td></tr>
<tr><td>No sabes qué vendió</td><td>No hay registro</td><td>Partir por el código y la planilla esta semana</td></tr>
</tbody>
</table>
<p>Antes de culpar al anuncio, lee veinte conversaciones completas. Si la mitad quedó esperando tu respuesta, cambiar la imagen no va a arreglarlo. En ese caso parte por <a href="/blog/primer-mensaje-respuesta/">cómo responder a un cliente por WhatsApp</a>.</p>` },
      { id: "cuando-decidir", h2: "Cuándo pausar, esperar o invertir más", html: `
<ul>
<li><strong>Espera</strong> si tienes pocas ventas y pocos días. Con una o dos ventas, la suerte pesa más que el anuncio. Respeta también lo que tarda tu cliente en decidir.</li>
<li><strong>Pausa</strong> si ya gastaste varias veces lo que puedes pagar por una venta, atendiste bien los chats y no hay cierres ni cotizaciones vivas.</li>
<li><strong>Corrige</strong> si hay conversaciones útiles, pero se pierden siempre por el mismo motivo.</li>
<li><strong>Sube de a poco</strong> si el costo por venta se mantiene bajo tu límite durante varias semanas y tu equipo puede atender más consultas.</li>
</ul>
<p>Cambia una cosa importante a la vez y anota la fecha. Si el lunes cambias la oferta, el público y la persona que contesta, el viernes no sabrás qué funcionó.</p>
<p>Si trabajas con una agencia, pídele que el informe llegue hasta la venta y entrégale tú los cierres, porque ella no puede verlos sola. Así trabajamos en <a href="/soluciones/ads/">Cóndor Ads</a>: revisión semanal, inversión, interesados y cuánto costó cada uno, para conversar sobre negocio y no sobre me gusta.</p>` },
    ],
    faq: [
      { q: "¿Cuál es un buen costo por mensaje en Meta?", a: "No hay un valor bueno para todos. Depende de cuántos mensajes necesitas para cerrar una venta y de cuánto ganas con ella. Un mensaje más caro puede convenir si trae compradores." },
      { q: "¿Cómo calculo el costo por venta de mis anuncios?", a: "Divide lo invertido en el anuncio por las ventas que trajo en el mismo período. Si gastaste $200.000 y cerraste ocho ventas, cada una costó $25.000 en publicidad." },
      { q: "¿Qué hago si me escriben mucho y nadie compra?", a: "Lee las últimas veinte conversaciones. Si escribe gente que no calza, ajusta el anuncio con precio, zona o detalle. Si calza y deja de contestar, revisa tiempos de respuesta, propuesta y seguimiento." },
      { q: "¿Conviene enviar a WhatsApp o a una página web?", a: "WhatsApp funciona bien cuando la venta necesita conversación, medidas o confianza. Una página sirve cuando el producto se entiende y se paga solo. Puedes probar ambos caminos y comparar el costo por venta." },
      { q: "¿Cuánto tiempo hay que dejar un anuncio antes de evaluarlo?", a: "Lo suficiente para cubrir lo que tarda tu cliente en comprar y juntar varias ventas o cotizaciones. Un producto de compra inmediata se evalúa antes que un servicio que se decide en un mes." },
    ],
    relacionados: ["tienda-abierta-no-es-tienda-que-vende", "primer-mensaje-respuesta", "planilla-de-clientes-se-queda-corta"],
  },
  ...ARTICULOS_2,
];
