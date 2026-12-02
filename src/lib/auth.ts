export type Papel = "Citizen" | "Professional" | "Entity";

export type Sessao = {
  token: string;
  papel: Papel | null;
  email: string | null;
};

const CHAVE = "ced.token";
const CLAIM_PAPEL = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";
const PAPEIS: Papel[] = ["Citizen", "Professional", "Entity"];

function lerStorage(): string | null {
  try {
    return localStorage.getItem(CHAVE) ?? sessionStorage.getItem(CHAVE);
  } catch {
    return null;
  }
}

/** "Manter conectado" marcado → localStorage; senão a sessão vale só até fechar a aba. */
export function salvarToken(token: string, manterConectado: boolean): void {
  limparToken();
  try {
    (manterConectado ? localStorage : sessionStorage).setItem(CHAVE, token);
  } catch {
    /* storage indisponível: a pessoa terá que entrar de novo */
  }
}

export function limparToken(): void {
  try {
    localStorage.removeItem(CHAVE);
    sessionStorage.removeItem(CHAVE);
  } catch {
    /* ignora */
  }
}

export function obterToken(): string | null {
  return lerStorage();
}

function decodificarPayload(token: string): Record<string, unknown> | null {
  try {
    const parte = token.split(".")[1];
    if (!parte) return null;
    const base64 = parte.replace(/-/g, "+").replace(/_/g, "/");
    const binario = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

function extrairPapel(payload: Record<string, unknown>): Papel | null {
  const bruto = payload[CLAIM_PAPEL] ?? payload["role"];
  const candidatos = Array.isArray(bruto) ? bruto : [bruto];
  return PAPEIS.find((p) => candidatos.includes(p)) ?? null;
}

/** Lê o token guardado e devolve a sessão. Token ausente, ilegível ou expirado → null. */
export function obterSessao(): Sessao | null {
  const token = lerStorage();
  if (!token) return null;

  const payload = decodificarPayload(token);
  if (!payload) {
    limparToken();
    return null;
  }

  const exp = typeof payload.exp === "number" ? payload.exp : null;
  if (exp !== null && exp * 1000 <= Date.now()) {
    limparToken();
    return null;
  }

  return {
    token,
    papel: extrairPapel(payload),
    email: typeof payload.sub === "string" ? payload.sub : null,
  };
}

const ROTA_INICIAL: Record<Papel, string> = {
  Professional: "/profissional",
  Citizen: "/cidadao",
  Entity: "/entidade",
};

/** Para onde esta pessoa deve ir depois de logar. Sem sessão ou sem papel reconhecido → login. */
export function rotaInicial(sessao: Sessao | null = obterSessao()): string {
  return sessao?.papel ? ROTA_INICIAL[sessao.papel] : "/login";
}
