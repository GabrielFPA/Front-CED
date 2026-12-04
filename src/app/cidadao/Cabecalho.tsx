import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";

type CabecalhoProps = {
  titulo: string;
  subtitulo: string;
  /** Página atual: o link "Início" ou o avatar ficam destacados. */
  atual: "inicio" | "perfil";
  onSair: () => void;
};

export function Cabecalho({ titulo, subtitulo, atual, onSair }: CabecalhoProps) {
  const noInicio = atual === "inicio";
  const noPerfil = atual === "perfil";

  return (
    <header className="relative flex flex-col overflow-hidden bg-navy-900 px-[24px] lg:px-[48px]">
      <img
        alt=""
        aria-hidden="true"
        src="/assets/inicio/anel.svg"
        className="pointer-events-none absolute top-[70px] right-[20px] block size-[380px] max-w-none"
      />
      <img
        alt=""
        aria-hidden="true"
        src="/assets/inicio/anel-2.svg"
        className="pointer-events-none absolute top-[140px] right-[90px] block size-[240px] max-w-none"
      />

      <nav className="relative flex items-center justify-between py-[20px]">
        <Logo iconSrc="/assets/inicio/icon-plus.svg" />

        <div className="flex items-center gap-[32px]">
          <Link
            href="/cidadao"
            aria-current={noInicio ? "page" : undefined}
            className="hidden flex-col items-center gap-[6px] md:flex"
          >
            <span
              className={`text-[15px] whitespace-nowrap ${
                noInicio ? "font-semibold text-on-dark" : "font-medium text-sky-100 opacity-70"
              }`}
            >
              Início
            </span>
            <span className={`h-[2px] w-[24px] rounded-[1px] ${noInicio ? "bg-sky-400" : ""}`} />
          </Link>

          <div className="flex items-center gap-[10px]">
            {/* O avatar é o botão de acesso ao Perfil; o anel (do Figma) marca quando já estamos nele. */}
            <Link
              href="/cidadao/perfil"
              aria-label="Meu perfil"
              title="Meu perfil"
              aria-current={noPerfil ? "page" : undefined}
              className={`flex size-[44px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 ${
                noPerfil ? "border-sky-400" : "border-transparent hover:border-sky-400/50"
              }`}
            >
              <span className="flex size-[36px] items-center justify-center rounded-full bg-navy-800">
                <Icon src="/assets/inicio/icon-user.svg" size={18} />
              </span>
            </Link>
            <button
              type="button"
              onClick={onSair}
              className="flex items-center gap-[10px] text-[15px] font-medium text-on-dark opacity-85 transition hover:opacity-100"
            >
              Sair
              <Icon src="/assets/inicio/icon-logout.svg" size={16} />
            </button>
          </div>
        </div>
      </nav>

      <div className="relative h-px w-full bg-sky-400 opacity-15" />

      <div className="relative flex flex-col gap-[10px] pt-[44px] pb-[52px]">
        <h1 className="text-[36px] font-semibold tracking-[-0.36px] text-on-dark">{titulo}</h1>
        <p className="text-[17px] text-sky-100 opacity-80">{subtitulo}</p>
      </div>
    </header>
  );
}
