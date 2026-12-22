/**
 * Catálogo de emojis estándar del chat (24-dic-2026). Solo se descarga al abrir el selector o al escribir `:`.
 *
 * Una línea por emoji: «emoji | nombres en inglés | nombres en español». Los nombres en inglés son los de siempre
 * (GitHub, Slack, Discord). Sin tildes ni eñes: se comparan después de quitarlas. Si un nombre se repite, gana el
 * primero. El tono de piel y las variantes por género quedan fuera a propósito: la lista tiene que ser corta.
 */
const GRUPOS: [string, string][] = [
  ["Caras", `
😀|grinning|sonrisa
😃|smiley|sonriente
😄|smile|feliz alegre
😁|grin|dientes
😆|laughing satisfied|carcajada
😅|sweat_smile|sudor_risa alivio_risa
🤣|rofl|muerto_de_risa
😂|joy|risa jaja llorar_de_risa
🙂|slightly_smiling_face|sonrisa_leve
🙃|upside_down_face|al_reves
😉|wink|guino
😊|blush|sonrojado
😇|innocent|angel inocente
🥰|smiling_face_with_three_hearts|enamorado_corazones
😍|heart_eyes|enamorado ojos_corazon
🤩|star_struck|asombrado estrellas
😘|kissing_heart|beso
😗|kissing|besito
☺️|relaxed|relajado
🥲|smiling_face_with_tear|sonrisa_triste
😋|yum|rico delicioso
😛|stuck_out_tongue|lengua
😜|stuck_out_tongue_winking_eye|broma
🤪|zany_face|loco
😝|stuck_out_tongue_closed_eyes|lengua_afuera
🤑|money_mouth_face|dinero_cara
🤗|hugs hugging_face|abrazo
🤭|hand_over_mouth|ups
🤫|shushing_face|silencio shh
🤔|thinking thinking_face|pensando pensar
🫡|saluting_face|saludo_militar entendido
🤐|zipper_mouth_face|boca_cerrada
🤨|raised_eyebrow|duda ceja
😐|neutral_face|neutral
😑|expressionless|sin_expresion
😶|no_mouth|sin_palabras
😏|smirk|picaro
😒|unamused|fastidio
🙄|roll_eyes|ojos_en_blanco
😬|grimacing|mueca tenso
🤥|lying_face|mentira
😌|relieved|aliviado
😔|pensive|pensativo
😪|sleepy|con_sueno
🤤|drooling_face|baba
😴|sleeping|durmiendo dormir
😷|mask|mascarilla
🤒|face_with_thermometer|fiebre enfermo
🤕|face_with_head_bandage|herido
🤢|nauseated_face|nauseas asco
🤮|vomiting_face|vomito
🤧|sneezing_face|estornudo resfrio
🥵|hot_face|calor
🥶|cold_face|frio
🥴|woozy_face|mareado
😵|dizzy_face|aturdido
🤯|exploding_head|cabeza_explota alucinante
🤠|cowboy_hat_face|vaquero
🥳|partying_face|fiesta celebrar
🥸|disguised_face|disfraz
😎|sunglasses|lentes_de_sol genial
🤓|nerd_face|nerd
🧐|monocle_face|monoculo analizar
😕|confused|confundido
🫤|face_with_diagonal_mouth|no_convence
😟|worried|preocupado
🙁|slightly_frowning_face|triste_leve
☹️|frowning_face|descontento
😮|open_mouth|sorpresa wow
😯|hushed|callado
😲|astonished|asombro
😳|flushed|verguenza
🥺|pleading_face|por_favor_cara suplica
😦|frowning|desconcierto
😧|anguished|angustia
😨|fearful|miedo
😰|cold_sweat|sudor_frio nervioso
😥|disappointed_relieved|triste_aliviado
😢|cry|triste llorar
😭|sob|llanto llorando
😱|scream|grito susto
😖|confounded|frustrado
😣|persevere|aguantar
😞|disappointed|decepcion
😓|sweat|sudor
😩|weary|agotado
😫|tired_face|cansado
🥱|yawning_face|bostezo
😤|triumph|resoplar
😡|rage pout|furioso enojado
😠|angry|molesto
🤬|cursing_face|groserias
😈|smiling_imp|diablito
👿|imp|diablo
💀|skull|calavera muerto
☠️|skull_and_crossbones|peligro_calavera
💩|poop hankey|caca
🤡|clown_face|payaso
👻|ghost|fantasma
👽|alien|extraterrestre
👾|space_invader|marciano
🤖|robot|bot
😺|smiley_cat|gato_feliz
😹|joy_cat|gato_risa
😻|heart_eyes_cat|gato_enamorado
🙀|scream_cat|gato_susto
🙈|see_no_evil|no_ver mono_no_ve
🙉|hear_no_evil|no_oir
🙊|speak_no_evil|no_hablar`],
  ["Gestos y personas", `
👍|thumbsup +1|pulgar_arriba bien de_acuerdo like
👎|thumbsdown -1|pulgar_abajo mal en_desacuerdo
👌|ok_hand|perfecto ok_mano
🤌|pinched_fingers|italiano
🤏|pinching_hand|poquito
✌️|v victory|victoria paz
🤞|crossed_fingers|dedos_cruzados suerte
🫰|hand_with_index_finger_and_thumb_crossed|corazon_dedos
🤟|love_you_gesture|te_quiero
🤘|metal|rockero
🤙|call_me_hand|llamame
👈|point_left|izquierda_dedo
👉|point_right|derecha_dedo
👆|point_up_2|arriba_dedo
👇|point_down|abajo_dedo
☝️|point_up|un_dedo ojo_con_esto
✋|hand raised_hand|mano alto_mano
🤚|raised_back_of_hand|dorso
🖐️|raised_hand_with_fingers_splayed|cinco
🖖|vulcan_salute|spock
👋|wave|hola chao saludo
👏|clap|aplauso aplausos
🙌|raised_hands|manos_arriba bravo
🫶|heart_hands|manos_corazon
👐|open_hands|manos_abiertas
🤲|palms_up_together|palmas
🤝|handshake|trato apreton acuerdo
🙏|pray|gracias por_favor rezar
✍️|writing_hand|escribiendo firmar
💅|nail_care|unas
🤳|selfie|autofoto
💪|muscle|fuerza musculo
🧠|brain|cerebro
👀|eyes|ojos mirando revisando
👁️|eye|ojo
👂|ear|oreja escuchar
👃|nose|nariz
👄|lips|labios
👅|tongue|lengua_sola
👶|baby|bebe guagua
🧒|child|nino
🧑|adult|persona
👨|man|hombre
👩|woman|mujer
🧓|older_adult|adulto_mayor
🙋|raising_hand|levantar_la_mano yo
🙅|no_good|no_gesto
🙆|ok_person|ok_gesto
🤷|shrug|no_se encoger_hombros
🤦|facepalm|cara_palma
🙇|bow|reverencia disculpa
💁|tipping_hand_person|informacion_persona
🧑‍💻|technologist|programador programadora
🧑‍🎨|artist|artista
🧑‍🚀|astronaut|astronauta
🧑‍🍳|cook|cocinero
🧑‍🏫|teacher|profesor
👷|construction_worker|obrero construccion_persona
🕵️|detective|investigando
🦸|superhero|superheroe
🧙|mage|mago
🧑‍🎄|mx_claus|navidad_persona
🎅|santa|viejo_pascuero papa_noel
🏃|runner running|correr corriendo
🚶|walking|caminar
💃|dancer|bailar
🕺|man_dancing|bailarin
🧘|lotus_position|meditar calma
👥|busts_in_silhouette|equipo grupo
👤|bust_in_silhouette|usuario
👪|family|familia
🗣️|speaking_head|hablando
👣|footprints|huellas`],
  ["Corazones y símbolos", `
❤️|heart|corazon amor
🧡|orange_heart|corazon_naranjo
💛|yellow_heart|corazon_amarillo
💚|green_heart|corazon_verde
💙|blue_heart|corazon_azul
💜|purple_heart|corazon_morado
🖤|black_heart|corazon_negro
🤍|white_heart|corazon_blanco
🤎|brown_heart|corazon_cafe
💔|broken_heart|corazon_roto
❤️‍🔥|heart_on_fire|corazon_en_llamas
💕|two_hearts|dos_corazones
💖|sparkling_heart|corazon_brillante
💘|cupid|cupido
💯|100|cien
💢|anger|enojo
💥|boom collision|explosion
💫|dizzy|estrellitas
💦|sweat_drops|gotas
💨|dash|rapido viento_rapido
💬|speech_balloon|comentario mensaje
💭|thought_balloon|idea_nube pensamiento
💤|zzz|sueno
✅|white_check_mark|listo hecho check
☑️|ballot_box_with_check|casilla
✔️|heavy_check_mark|visto
❌|x|no error_x cruz
❎|negative_squared_cross_mark|cruz_verde
❗|exclamation heavy_exclamation_mark|exclamacion importante
❓|question|pregunta
❔|grey_question|pregunta_gris
‼️|bangbang|doble_exclamacion
⁉️|interrobang|que_cosa
⚠️|warning|advertencia cuidado
🚫|no_entry_sign|prohibido
⛔|no_entry|no_entrar
🛑|stop_sign|pare alto
♻️|recycle|reciclar
➕|heavy_plus_sign|mas
➖|heavy_minus_sign|menos
➗|heavy_division_sign|dividir
✖️|heavy_multiplication_x|multiplicar
♾️|infinity|infinito
💲|heavy_dollar_sign|signo_peso
🔴|red_circle|rojo circulo_rojo
🟠|orange_circle|naranjo circulo_naranjo
🟡|yellow_circle|amarillo circulo_amarillo
🟢|green_circle|verde circulo_verde
🔵|large_blue_circle|azul circulo_azul
🟣|purple_circle|morado circulo_morado
⚫|black_circle|negro
⚪|white_circle|blanco
🔶|large_orange_diamond|rombo_naranjo
🔷|large_blue_diamond|rombo_azul
🔺|small_red_triangle|triangulo
⬆️|arrow_up|flecha_arriba subir
⬇️|arrow_down|flecha_abajo bajar
➡️|arrow_right|flecha_derecha siguiente
⬅️|arrow_left|flecha_izquierda anterior
↗️|arrow_upper_right|flecha_diagonal
↩️|leftwards_arrow_with_hook|volver
🔄|arrows_counterclockwise|actualizar repetir
🔁|repeat|bucle
🔙|back|atras
🔝|top|tope
🔜|soon|pronto
🆕|new|nuevo
🆗|ok|okay
🆓|free|gratis
🆘|sos|auxilio ayuda
🔢|1234|numeros
0️⃣|zero|cero
1️⃣|one|uno
2️⃣|two|dos
3️⃣|three|tres
4️⃣|four|cuatro
5️⃣|five|cinco_numero
6️⃣|six|seis
7️⃣|seven|siete
8️⃣|eight|ocho
9️⃣|nine|nueve
🔟|keycap_ten|diez
ℹ️|information_source|informacion info
Ⓜ️|m|metro_letra
™️|tm|marca_registrada
©️|copyright|derechos
🏁|checkered_flag|meta fin
🚩|triangular_flag_on_post|bandera_roja alerta_bandera
🇨🇱|chile cl|bandera_chile
🇦🇷|argentina ar|bandera_argentina
🇵🇪|peru pe|bandera_peru
🇨🇴|colombia co|bandera_colombia
🇲🇽|mexico mx|bandera_mexico
🇧🇷|brazil br|bandera_brasil
🇪🇸|es spain|bandera_espana
🇺🇸|us|bandera_estados_unidos`],
  ["Trabajo y objetos", `
🚀|rocket|cohete lanzar despegar
💡|bulb|idea ampolleta
📌|pushpin|fijar pin chinche
📍|round_pushpin|ubicacion lugar
📎|paperclip|clip adjunto
🔗|link|enlace
📝|memo pencil|nota apuntes
✏️|pencil2|lapiz
🖊️|pen|lapicera
📄|page_facing_up|documento hoja
📃|page_with_curl|pagina
📋|clipboard|portapapeles checklist
📁|file_folder|carpeta
📂|open_file_folder|carpeta_abierta
🗂️|card_index_dividers|archivadores
📅|date|fecha
📆|calendar|calendario
📊|bar_chart|grafico barras
📈|chart_with_upwards_trend|grafico_sube crecimiento
📉|chart_with_downwards_trend|grafico_baja caida
🗓️|spiral_calendar|agenda
🗑️|wastebasket|basura papelera
📦|package|paquete caja
📫|mailbox|buzon
📧|e-mail email|correo
✉️|envelope|sobre
📨|incoming_envelope|correo_entrante
📥|inbox_tray|bandeja_entrada
📤|outbox_tray|bandeja_salida
📣|mega|megafono anuncio
📢|loudspeaker|altavoz
🔔|bell|campana
🔕|no_bell|sin_campana
🔍|mag|buscar lupa
🔎|mag_right|lupa_derecha
🔒|lock|candado cerrado
🔓|unlock|abierto
🔑|key|llave
🔐|closed_lock_with_key|seguro
🛡️|shield|escudo
🔧|wrench|llave_inglesa arreglar
🔨|hammer|martillo
🛠️|hammer_and_wrench|herramientas
⚙️|gear|engranaje configuracion
🧰|toolbox|caja_herramientas
🧲|magnet|iman
🧪|test_tube|prueba tubo
🔬|microscope|microscopio
💊|pill|pastilla
💻|computer|computador notebook
🖥️|desktop_computer|pantalla
⌨️|keyboard|teclado
🖱️|computer_mouse|mouse
🖨️|printer|impresora
📱|iphone|celular telefono_movil
☎️|phone telephone|telefono
📞|telephone_receiver|llamada
🔋|battery|bateria
🔌|electric_plug|enchufe
💾|floppy_disk|guardar disquete
📷|camera|camara foto
🎥|movie_camera|video filmar
📺|tv|television
🎙️|studio_microphone|microfono_estudio
⏰|alarm_clock|alarma despertador
⏱️|stopwatch|cronometro
⏳|hourglass_flowing_sand|esperando reloj_arena
⌛|hourglass|tiempo_terminado
🕐|clock1|la_una reloj
💰|moneybag|dinero plata
💵|dollar|billete
💳|credit_card|tarjeta
🪙|coin|moneda
🧾|receipt|boleta
💎|gem|diamante
💼|briefcase|maletin trabajo
🎒|school_satchel|mochila
📚|books|libros
📖|book open_book|libro
📰|newspaper|diario noticias
🏷️|label|etiqueta
🎁|gift|regalo
🎈|balloon|globo
🎉|tada|celebracion fiesta_cono felicitaciones
🎊|confetti_ball|confeti
🏆|trophy|trofeo copa
🥇|1st_place_medal first_place|oro primer_lugar
🥈|2nd_place_medal second_place|plata_medalla
🥉|3rd_place_medal third_place|bronce
🏅|medal_sports|medalla
🎯|dart|objetivo blanco_tiro
🎮|video_game|videojuego
🎲|game_die|dado
🧩|jigsaw|rompecabezas pieza
🎨|art|arte paleta diseno
🎬|clapper|accion cine
🎵|musical_note|musica
🎶|notes|notas_musicales
🎧|headphones|audifonos
🎤|microphone|microfono
🎸|guitar|guitarra
🥁|drum|tambor
👓|eyeglasses|lentes
👕|shirt tshirt|polera
👔|necktie|corbata
👟|athletic_shoe|zapatillas
👑|crown|corona
🎩|tophat|sombrero
💣|bomb|bomba
🧨|firecracker|petardo
🔮|crystal_ball|bola_cristal
🧯|fire_extinguisher|extintor
🧹|broom|escoba limpiar
🛒|shopping_cart|carrito compras
🚪|door|puerta
🛏️|bed|cama
🪑|chair|silla
🚿|shower|ducha
🧱|bricks|ladrillos`],
  ["Naturaleza", `
🔥|fire|fuego
⭐|star|estrella
🌟|star2|estrella_brillante
✨|sparkles|brillos magia
⚡|zap|rayo
☀️|sunny|sol
🌤️|sun_behind_small_cloud|parcial
⛅|partly_sunny|sol_nube
☁️|cloud|nube
🌧️|cloud_with_rain|lluvia
⛈️|cloud_with_lightning_and_rain|tormenta
❄️|snowflake|nieve copo
⛄|snowman|mono_de_nieve
🌈|rainbow|arcoiris
☔|umbrella|paraguas
💧|droplet|gota
🌊|ocean|ola mar
🌙|crescent_moon|luna
🌕|full_moon|luna_llena
🌍|earth_africa|mundo_africa
🌎|earth_americas|mundo tierra
🌐|globe_with_meridians|web internet
🪐|ringed_planet|planeta
☄️|comet|cometa
🌱|seedling|brote
🌲|evergreen_tree|pino
🌳|deciduous_tree|arbol
🌴|palm_tree|palmera
🌵|cactus|cacto
🎄|christmas_tree|arbol_navidad navidad
🍀|four_leaf_clover|trebol
🍃|leaves|hojas
🍂|fallen_leaf|otono
🌹|rose|rosa
🌻|sunflower|girasol
🌸|cherry_blossom|flor_cerezo flor
💐|bouquet|ramo
🐶|dog|perro
🐱|cat|gato
🐭|mouse|raton
🐹|hamster|hamster_cara
🐰|rabbit|conejo
🦊|fox_face|zorro
🐻|bear|oso
🐼|panda_face|panda
🐨|koala|koala_cara
🐯|tiger|tigre
🦁|lion|leon
🐮|cow|vaca
🐷|pig|chancho cerdo
🐸|frog|rana
🐵|monkey_face|mono
🐔|chicken|gallina
🐧|penguin|pinguino
🐦|bird|pajaro
🦅|eagle|aguila condor
🦉|owl|buho
🦄|unicorn|unicornio
🐴|horse|caballo
🐝|bee honeybee|abeja
🐛|bug|bicho oruga
🦋|butterfly|mariposa
🐌|snail|caracol lento
🐞|lady_beetle|chinita
🐢|turtle|tortuga
🐍|snake|serpiente
🐙|octopus|pulpo
🦀|crab|cangrejo
🐟|fish|pez
🐬|dolphin|delfin
🐳|whale|ballena
🦈|shark|tiburon
🦖|t-rex|dinosaurio
🐘|elephant|elefante
🦙|llama|llama_animal alpaca
🐑|sheep|oveja
🐾|feet paw_prints|patitas`],
  ["Comida y bebida", `
☕|coffee|cafe
🍵|tea|te
🧉|mate|yerba
🍺|beer|cerveza
🍻|beers|cervezas salud_brindis
🥂|clinking_glasses|brindis
🍷|wine_glass|vino
🍾|champagne|champana
🍹|tropical_drink|trago
🥤|cup_with_straw|bebida
🧃|beverage_box|jugo
🍎|apple|manzana
🍌|banana|platano
🍉|watermelon|sandia
🍇|grapes|uvas
🍓|strawberry|frutilla
🍒|cherries|cerezas
🍑|peach|durazno
🍍|pineapple|pina
🥑|avocado|palta
🍅|tomato|tomate
🌽|corn|choclo
🌶️|hot_pepper|aji
🥕|carrot|zanahoria
🥔|potato|papa
🍞|bread|pan
🥐|croissant|medialuna
🧀|cheese|queso
🥚|egg|huevo
🥩|cut_of_meat|carne asado
🍗|poultry_leg|pollo
🥓|bacon|tocino
🍔|hamburger|hamburguesa
🍟|fries|papas_fritas
🍕|pizza|pizza_trozo
🌭|hotdog|completo
🌮|taco|taco_mexicano
🥟|dumpling|empanada
🍣|sushi|sushi_pieza
🍜|ramen|sopa
🍝|spaghetti|fideos
🥗|green_salad|ensalada
🍿|popcorn|cabritas palomitas
🍦|icecream|helado
🍩|doughnut|dona
🍪|cookie|galleta
🎂|birthday|torta cumpleanos
🍰|cake|pastel
🍫|chocolate_bar|chocolate
🍬|candy|dulce
🍯|honey_pot|miel
🍽️|plate_with_cutlery|comer almuerzo`],
  ["Lugares y actividades", `
🏠|house|casa
🏡|house_with_garden|hogar
🏢|office|oficina edificio
🏭|factory|fabrica
🏥|hospital|clinica
🏦|bank|banco
🏪|convenience_store|tienda
🏫|school|colegio
🏗️|building_construction|en_construccion
🚧|construction|obras en_progreso
🌆|city_sunset|ciudad
🌅|sunrise|amanecer
⛰️|mountain|montana
🏔️|mountain_snow|cordillera
🏖️|beach_umbrella|playa vacaciones
🏕️|camping|campamento
🗺️|world_map|mapa
🧭|compass|brujula
🚗|car red_car|auto
🚕|taxi|taxi_auto
🚌|bus|micro
🚑|ambulance|ambulancia
🚒|fire_engine|bomberos
🚓|police_car|policia
🚚|truck|camion despacho
🚜|tractor|tractor_campo
🏍️|motorcycle|moto
🚲|bike|bicicleta
🛴|kick_scooter|monopatin
🚂|steam_locomotive|tren
🚇|metro|metro_tren
✈️|airplane|avion viaje
🛫|flight_departure|despegue
🛬|flight_arrival|aterrizaje
🚁|helicopter|helicoptero
⛵|boat sailboat|velero
🚢|ship|barco
⚓|anchor|ancla
⛽|fuelpump|bencina
🚦|vertical_traffic_light|semaforo
🚨|rotating_light|alerta sirena urgente
⚽|soccer|futbol pelota
🏀|basketball|basquetbol
🏈|football|futbol_americano
⚾|baseball|beisbol
🎾|tennis|tenis
🏐|volleyball|voleibol
🏓|ping_pong|tenis_de_mesa
🥊|boxing_glove|boxeo
🏋️|weight_lifting|pesas gimnasio
🚴|bicyclist|ciclista
🏊|swimmer|nadar
🏄|surfer|surf
⛷️|skier|esqui
🎿|ski|esquies
🎣|fishing_pole_and_fish|pescar
🎪|circus_tent|circo
🎭|performing_arts|teatro
🎟️|tickets|entradas
🎫|ticket|entrada
🎆|fireworks|fuegos_artificiales ano_nuevo
🎇|sparkler|bengala`],
];

export type Emoji = { e: string; nombre: string; nombres: string[] };

const vistos = new Set<string>();
export const CATALOGO: { grupo: string; emojis: Emoji[] }[] = GRUPOS.map(([grupo, lineas]) => ({
  grupo,
  emojis: lineas.trim().split("\n").flatMap((l) => {
    const [e, en, es] = l.split("|");
    const nombres = `${en} ${es}`.split(" ").filter((n) => !vistos.has(n));
    nombres.forEach((n) => vistos.add(n));
    return nombres.length ? [{ e, nombre: nombres[0], nombres }] : [];
  }),
}));

export const TODOS = CATALOGO.flatMap((g) => g.emojis);
export const PORNOMBRE = new Map(TODOS.flatMap((x) => x.nombres.map((n) => [n, x.e] as const)));
/** Los que se ofrecen primero cuando varios calzan. */
export const FRECUENTES = [..."👍 ❤️ 😂 ✅ 👀 🔥 🚀 🎉 🙌 👏 🙏 💯 👻 💪 🤔 😅 😊 😍 😎 😢 😮 👎 ❌ ⚠️ 💡 📌 👌 🤝 ⭐ ⏳ 🚨 ☕".split(" ")]
  .map((e) => TODOS.find((x) => x.e === e)!);
