import { Ico } from "../disenio/iconos";
import { esMioAMano, tieneDocumento, type Canal } from "./datos";
import { useAngosta } from "./flotante";
import { Menu, type Opcion } from "./Menu";

export type Vista = "chat" | "dividido" | "documento";

/** La cabecera de un canal: qué es, cómo se está viendo (chat, dividido o documento) y qué se puede hacer con él. */
export function CabeceraCanal({ canal, titulo, subtitulo, avatar, volver, vista, onVista, onInfo, onDesprender, onRenombrar, onArchivar, onEliminar }: {
  canal: Canal; titulo: string; subtitulo: string; avatar: React.ReactNode; volver?: React.ReactNode;
  vista: Vista; onVista: (v: Vista) => void; /** Si viene, no hay selector de vista: el nombre abre la información en una ventana. */
  onInfo?: () => void; onDesprender: () => void; onRenombrar: () => void; onArchivar: (archivar: boolean) => void; onEliminar: () => void;
}) {
  const angosta = useAngosta();
  const vistas: { id: Vista; texto: string }[] = angosta
    ? [{ id: "documento", texto: "Documento" }, { id: "chat", texto: "Chat" }]
    : [{ id: "documento", texto: "Documento" }, { id: "dividido", texto: "Dividido" }, { id: "chat", texto: "Chat" }];
  const archivado = canal.archivado_en !== null;
  const opciones: Opcion[] = [
    ...(angosta ? [] : [{ texto: "Desprender el chat", icono: Ico.expandir({ t: 15 }), hacer: onDesprender }]),
    ...(esMioAMano(canal) ? [
      { texto: archivado ? "Desarchivar" : "Archivar chat", icono: Ico.archivar({ t: 15 }), hacer: () => onArchivar(!archivado) },
      ...(archivado ? [] : [{ texto: "Editar nombre", icono: Ico.editar({ t: 15 }), hacer: onRenombrar }]),
      { separador: true } as const,
      { texto: "Eliminar chat definitivamente", icono: Ico.eliminar({ t: 15 }), hacer: onEliminar, peligro: true },
    ] : []),
  ];
  return (
    <header className="chat-cab eq-cab">
      {volver}
      {avatar}
      <div>
        {onInfo
          ? <button type="button" className="eq-nombre" onClick={onInfo} aria-haspopup="dialog" title={`Ver información de ${titulo}`}><b>{titulo}</b><small>{subtitulo}</small></button>
          : <><b title={titulo}>{titulo}</b><small>{subtitulo}</small></>}
      </div>
      <span className="chat-cab-acc">
        {tieneDocumento(canal) && !onInfo && (
          <span className="eq-vistas" role="group" aria-label="Cómo ver el canal">
            {vistas.map((v) => <button key={v.id} type="button" aria-pressed={vista === v.id} onClick={() => onVista(v.id)}>{v.texto}</button>)}
          </span>
        )}
        {opciones.length > 0 && <Menu opciones={opciones} etiqueta="Opciones del canal" />}
      </span>
    </header>
  );
}
