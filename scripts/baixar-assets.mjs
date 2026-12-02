// Baixa os SVGs das telas do Figma para public/assets.
//
// Uso: npm run assets
//
// ATENÇÃO: as URLs abaixo são temporárias (expiram 7 dias depois de geradas, ou seja,
// por volta de 04/12/2026). Se der erro 403/404, peça para gerar o contexto do Figma
// de novo para obter URLs novas.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const base = "https://www.figma.com/api/mcp/asset";
const raiz = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "assets");

const assets = [
  // Login
  ["login/brilho.svg", "796dbc12-b21b-4562-b3cf-8486810a6058"],
  ["login/anel-1.svg", "fc4b8264-6f9c-4e53-9116-fe53dab12581"],
  ["login/anel-2.svg", "39f21b38-9c47-4a3e-9dd5-16266e732290"],
  ["login/icon-plus.svg", "432ef09a-862d-4071-aefb-4135c0ecde27"],
  ["login/icon-shield.svg", "01673516-4017-4b0b-a0df-d8babc24b5cc"],
  ["login/icon-cloud.svg", "f2dfc4ea-422c-4baa-9527-f925be1daa11"],
  ["login/icon-clock.svg", "b9fefc93-f099-4454-8411-26617e24a470"],
  // Início
  ["inicio/icon-file-text.svg", "d25e25ee-ca5e-4832-a608-5c6158f8367e"],
  ["inicio/icon-download.svg", "77dae8a1-ff2d-4f38-8423-390c50251778"],
  ["inicio/icon-chevron-down.svg", "36165027-c3db-4a30-bbb2-8c9cfe70cfd6"],
  ["inicio/anel.svg", "be2ae749-1ee2-455b-b58d-e2364c108306"],
  ["inicio/anel-2.svg", "0548b032-6c59-46c4-adf8-2aa7c18fbb98"],
  ["inicio/icon-plus.svg", "4f80e2a6-1289-41ac-a8bb-b813cef7aea1"],
  ["inicio/icon-user.svg", "3df360a9-04cb-4bbd-acdd-5d5bfd5fb82c"],
  ["inicio/icon-logout.svg", "5d0c4e91-df80-4bc3-aca3-572ef585dcac"],
  ["inicio/icon-upload-cloud.svg", "577a66b1-9234-4cba-850f-044f625baf83"],
  ["inicio/icon-info.svg", "d5580b21-d76f-4273-b4a7-ba7c74b4cb62"],
  ["inicio/icon-upload.svg", "d00e98e8-eccd-4176-95bd-f224e1eaf945"],
  ["inicio/icon-search.svg", "e56d0da0-13a5-405a-a17e-35f6c429dd79"],
  ["inicio/icon-clock.svg", "6bc4fdfa-2260-4874-aff5-1fb82c4e0d7c"],
];

let falhas = 0;

for (const [destino, id] of assets) {
  const url = `${base}/${id}.svg`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const conteudo = await res.text();
    if (!conteudo.includes("<svg")) throw new Error("a resposta não é um SVG");

    const arquivo = join(raiz, destino);
    await mkdir(dirname(arquivo), { recursive: true });
    await writeFile(arquivo, conteudo);
    console.log(`ok   ${destino}`);
  } catch (e) {
    falhas++;
    console.error(`ERRO ${destino}: ${e.message}`);
  }
}

if (falhas > 0) {
  console.error(`\n${falhas} arquivo(s) não foram baixados.`);
  process.exit(1);
}
console.log(`\n${assets.length} arquivos salvos em public/assets.`);
