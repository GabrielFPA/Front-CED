# SDU — Front-end (CED)

Front-end em Next.js (App Router, TypeScript, Tailwind) das telas **Login** e **Início** do Figma "SDU — Telas do Site".

## Como rodar

1. Instale as dependências: `npm install`
2. Baixe os SVGs do Figma: `npm run assets` (as URLs expiram por volta de 04/12/2026)
3. Copie `.env.local.example` para `.env.local` e ajuste `NEXT_PUBLIC_API_URL` se necessário
4. Suba o backend (`dotnet run`, perfil `http`, porta 5067)
5. `npm run dev` e abra http://localhost:3000

O CORS do backend só libera `http://localhost:3000`, `http://localhost:5173` e o domínio do ngrok; rode o front em uma dessas origens.

## O que cada tela faz

- **Login** (`/login`): `POST /api/user/login`. O token JWT fica no `localStorage` com "Manter conectado" marcado, ou no `sessionStorage` sem ele. O perfil (Citizen, Professional ou Entity) é lido de dentro do token.
- **Início** (`/inicio`): mostra só o que o perfil pode usar.
  - **Professional:** envia exame ou diagnóstico e consulta por CPF.
  - **Citizen:** vê e baixa os próprios documentos.
  - **Entity:** nenhuma ação nesta tela (o backend não permite).

## Diferenças em relação ao Figma

- Textos sobre S3 e links de 30 segundos foram trocados pelo que o backend faz hoje.
- "Esqueci a senha" aparece desativado (não existe endpoint).
- Formatos aceitos no envio: PDF, PNG, DOC e DOCX, até 50 MB (o Figma dizia JPEG).
- No diagnóstico, o campo "Tipo do exame" vira "CID".
- A lista de resultados mostra "Exame" ou "Diagnóstico" e a data, porque a API não devolve o tipo do exame nem o CID.
- A lista do select "Tipo do exame" está em `src/lib/exam-types.ts`.
- O Figma não define cor de erro; as mensagens usam `--color-danger` em `globals.css`.
