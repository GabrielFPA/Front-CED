import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";

type CabecalhoProps = {
  titulo: string;
  subtitulo: string;
  podeEnviar: boolean;
  podeConsultar: boolean;
  onSair: () => void;
};

function LinkMenu({ href, ativo = false, children }: { href: string; ativo?: boolean; children: ReactNode }) {
  return (
    <a href={href} className="flex flex-col items-center gap-[6px]">
      <span
        className={`text-[15px] whitespace-nowrap ${
          ativo ? "font-semibold text-on-dark" : "font-medium text-sky-100 opacity-70"
        }`}
      >
        {children}
      </span>
      <span className={`h-[2px] w-[24px] rounded-[1px] ${ativo ? "bg-sky-400" : ""}`} />
    </a>
  );
}

export function Cabecalho({ titulo, subtitulo, podeEnviar, podeConsultar, onSair }: CabecalhoProps) {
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
          <div className="hidden items-center gap-[32px] md:flex">
            <LinkMenu href="#" ativo>
              Início
            </LinkMenu>
            {podeEnviar && <LinkMenu href="#enviar">Enviar documento</LinkMenu>}
            {podeConsultar && <LinkMenu href="#consultar">Consultar</LinkMenu>}
          </div>

          <div className="flex items-center gap-[10px]">
            <span className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-navy-800">
              <Icon src="/assets/inicio/icon-user.svg" size={18} />
            </span>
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
