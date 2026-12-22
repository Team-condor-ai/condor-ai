-- REGISTRO DE ESTAS MEJORAS EN EL CEREBRO. Se puede correr más de una vez: si la nota ya existe, no la toca.
-- Lo lee todo el equipo (y el Claude de cada persona), así que no lleva nombres de clientes, correos ni claves.
insert into public.cerebro_notas (ruta, nombre, descripcion, tipo, fecha, fuente, etiquetas, cuerpo, creado_por, actualizado_por) values
('00-condor/Portal · Canales por tarea y documento vivo.md', 'Portal · Canales por tarea y documento vivo',
 'Cómo funcionan los canales automáticos, el documento vivo y el paso del chat al cerebro. Úsala antes de cambiar el chat del equipo o las tareas.',
 'reference', date '2026-12-23', 'Migración 20261223_equipo_canales_tareas_documento.sql', array['portal', 'mejoras-portal', 'chat-equipo'],
$nota$# Portal · Canales por tarea y documento vivo

**Qué cambió**
- Cada tarea con dos o más personas del equipo tiene su canal privado. Se crea y se mantiene solo.
- Cualquiera del equipo puede crear canales, abiertos o para personas elegidas. Solo quien lo creó lo renombra o lo elimina.
- Cada canal (menos #general y los directos) tiene un documento: galería de fotos y cuatro listas (Por hacer, Corregir, Trabajar y Enfoques).
- El chat se ve al lado del documento, se oculta o se desprende en un panel flotante.
- Un mensaje o el resumen de un canal se guarda en el cerebro a mano, con «Registrar en el cerebro».

**Reglas que hay que saber**
- Los participantes salen de los responsables de la tarea, que se escriben por nombre de pila. Un nombre que no calza con nadie, o que calza con dos personas, no entra; el documento lo avisa.
- Un cliente nunca entra a un canal, aunque la tarea sea de ese cliente.
- Cualquiera del equipo puede editar una tarea y asignarse. Por eso el canal muestra un aviso cuando alguien entra o sale.
- Tarea hecha: el canal queda de solo lectura, y se reabre si la tarea se reabre. Tarea eliminada: el canal queda archivado.
- En un canal privado, `@todos` avisa solo a quienes están en él.
- El cerebro lo lee todo el equipo. Guardar algo de un canal privado pide confirmación, y nunca se guardan claves ni RUT.

**Dónde está**
- Base: migración `20261223_equipo_canales_tareas_documento.sql`. Web: `apps/web-v2/src/portal/equipo-chat/`.
- Consultas de apoyo: `docs/sql/canales-tareas/`.

Para registrar la próxima mejora, usa [[Formato para registrar mejoras del portal]].
$nota$, 'Equipo Cóndor', 'Equipo Cóndor'),
('03-reglas-de-trabajo/Formato para registrar mejoras del portal.md', 'Formato para registrar mejoras del portal',
 'Plantilla corta para dejar en el cerebro cada mejora del portal. Úsala al cerrar un desarrollo.',
 'reference', date '2026-12-23', 'Acuerdo de trabajo del desarrollo de canales por tarea (dic-2026)', array['portal', 'mejoras-portal', 'plantilla'],
$nota$# Formato para registrar mejoras del portal

Una nota por mejora, en `00-condor`, con la etiqueta `mejoras-portal`. Copia y completa:

**Qué cambió** — dos a cinco líneas, contadas como las ve quien usa el portal.

**Por qué** — el problema que resolvía.

**Reglas que hay que saber** — permisos, casos borde y lo que NO hace.

**Dónde está** — migración, carpeta de la web y PR.

**Cómo se comprobó** — la prueba y su resultado, con fecha.

**Pendiente** — lo que quedó fuera, o «nada».

Sin claves, correos personales ni datos de clientes. Si la mejora cambia una nota anterior, edita esa nota en vez de crear otra.
$nota$, 'Equipo Cóndor', 'Equipo Cóndor')
on conflict (ruta) do nothing;

select ruta, version, creado_en from public.cerebro_notas where 'mejoras-portal' = any (etiquetas) order by ruta;
