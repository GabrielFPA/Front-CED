/** "27/11/2026 · 16:05" a partir de uma data ISO devolvida pela API. */
export function formatarDataHora(iso: string): string {
  const data = new Date(iso);
  if (Number.isNaN(data.getTime())) return "—";

  const dia = data.toLocaleDateString("pt-BR");
  const hora = data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${dia} · ${hora}`;
}

export function formatarTamanho(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** A API manda GiB. */
export function formatarArmazenamento(gib: number): string {
  if (gib >= 1) return `${gib.toFixed(2)} GiB`;
  const mib = gib * 1024;
  if (mib >= 1) return `${mib.toFixed(2)} MiB`;
  return `${(mib * 1024).toFixed(1)} KiB`;
}