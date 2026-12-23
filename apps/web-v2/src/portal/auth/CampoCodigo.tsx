export const LARGO_CODIGO = 6;

/** Los 6 números de la app de autenticación. Lo comparten la entrada, el cambio de contraseña y las confirmaciones. */
export function CampoCodigo({ valor, cambiar, id = "dp-codigo", enfocar = true, rotulo = "Código de 6 números" }: {
  valor: string; cambiar: (v: string) => void; id?: string; enfocar?: boolean; rotulo?: string;
}) {
  return (
    <div className="campo-grupo">
      <label className="rotulo" htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        className="campo codigo"
        inputMode="numeric"
        autoComplete="one-time-code"
        spellCheck={false}
        autoFocus={enfocar}
        data-autofocus={enfocar || undefined}
        maxLength={LARGO_CODIGO}
        placeholder="••••••"
        value={valor}
        onChange={(e) => cambiar(e.target.value.replace(/\D/g, "").slice(0, LARGO_CODIGO))}
      />
    </div>
  );
}
