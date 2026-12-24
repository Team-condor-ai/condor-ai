import { useEffect, useState } from "react";
import { sb } from "../../lib/supabase";

type Adjunto = { nombre: string; descripcion: string; archivo: string; creado_por: string | null; url?: string };

/** Imágenes de una nota (bucket privado: se ven con una URL firmada de 1 hora). Se suben con el MCP: cerebro_adjuntar. */
export function Imagenes({ ruta }: { ruta: string }) {
  const [fotos, setFotos] = useState<Adjunto[] | null>(null);
  useEffect(() => {
    let vivo = true;
    (async () => {
      const { data } = await sb.from("cerebro_adjuntos").select("nombre,descripcion,archivo,creado_por").eq("nota_ruta", ruta).order("creado_en");
      const filas = (data ?? []) as Adjunto[];
      if (!filas.length) { if (vivo) setFotos([]); return; }
      const { data: firmas } = await sb.storage.from("cerebro-adjuntos").createSignedUrls(filas.map((f) => f.archivo), 3600);
      const porRuta = new Map((firmas ?? []).map((f) => [f.path, f.signedUrl]));
      if (vivo) setFotos(filas.map((f) => ({ ...f, url: porRuta.get(f.archivo) ?? undefined })));
    })();
    return () => { vivo = false; };
  }, [ruta]);

  if (!fotos?.length) return null;
  return (
    <section className="cb-imgs" aria-label="Imágenes de la nota">
      <p className="rotulo-mini">{fotos.length} {fotos.length === 1 ? "imagen" : "imágenes"}</p>
      <div className="cb-imgs-rej">
        {fotos.map((f) => (
          <figure key={f.nombre}>
            {f.url ? <a href={f.url} target="_blank" rel="noreferrer noopener"><img src={f.url} alt={f.descripcion} loading="lazy" /></a> : <div className="cb-img-falta">No se pudo cargar</div>}
            <figcaption><strong>{f.nombre}</strong> {f.descripcion}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
