import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar — CED" };

// Os textos do Figma falavam em S3 e links de 30s (versão antiga do backend); aqui seguem o que o backend faz hoje.
const DIFERENCIAIS = [
  { icone: "/assets/login/icon-shield.svg", texto: "Validação de tipo e tamanho de cada arquivo" },
  { icone: "/assets/login/icon-cloud.svg", texto: "Arquivos com acesso protegido por login" },
  { icone: "/assets/login/icon-clock.svg", texto: "Sessão autenticada com validade de 7 dias" },
];

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-surface">
      <section className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-navy-900 px-[72px] py-[64px] lg:flex">
        <img
          alt=""
          aria-hidden="true"
          src="/assets/login/brilho.svg"
          className="pointer-events-none absolute top-[520px] -right-[260px] block size-[560px] max-w-none"
        />
        <img
          alt=""
          aria-hidden="true"
          src="/assets/login/anel-1.svg"
          className="pointer-events-none absolute -top-[200px] -right-[200px] block size-[520px] max-w-none"
        />
        <img
          alt=""
          aria-hidden="true"
          src="/assets/login/anel-2.svg"
          className="pointer-events-none absolute -top-[110px] -right-[110px] block size-[340px] max-w-none"
        />

        <div className="relative">
          <Logo iconSrc="/assets/login/icon-plus.svg" />
        </div>

        <div className="relative flex flex-col gap-[20px]">
          <h1 className="text-[44px] leading-[54px] font-semibold tracking-[-0.44px] text-on-dark">
            Dados clínicos, reunidos em um só lugar.
          </h1>
          <p className="text-[18px] leading-[28px] text-sky-100 opacity-85">
            Envie, consulte e baixe exames e diagnósticos vinculados ao paciente e à classificação da doença
            (CID).
          </p>
        </div>

        <ul className="relative flex flex-col gap-[14px]">
          {DIFERENCIAIS.map((item) => (
            <li key={item.texto} className="flex items-center gap-[12px]">
              <span className="flex size-[36px] shrink-0 items-center justify-center rounded-full bg-navy-800">
                <Icon src={item.icone} size={18} />
              </span>
              <span className="text-[15px] text-on-dark opacity-90">{item.texto}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex w-full items-center justify-center px-[24px] py-[48px] lg:w-1/2">
        <LoginForm />
      </section>
    </main>
  );
}
