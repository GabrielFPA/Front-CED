export const MSG_REGRAS_SENHA =
  "A senha precisa ter ao menos 6 caracteres, com letra maiúscula, minúscula, número e símbolo.";

/**
 * Regras padrão do ASP.NET Identity, que o backend usa sem configuração própria
 * (nenhuma opção de senha foi encontrada no Program.cs). Se o backend mudar as regras, ajuste aqui.
 * Devolve a mensagem de erro, ou null se a senha é aceitável.
 */
export function validarSenha(senha: string): string | null {
  const ok =
    senha.length >= 6 &&
    /[a-z]/.test(senha) &&
    /[A-Z]/.test(senha) &&
    /\d/.test(senha) &&
    /[^a-zA-Z0-9]/.test(senha);
  return ok ? null : MSG_REGRAS_SENHA;
}
