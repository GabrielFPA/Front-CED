import { Icon } from "./Icon";

type LogoProps = {
  /** Caminho do ícone "plus" exportado para a tela em que o logo aparece. */
  iconSrc: string;
};

export function Logo({ iconSrc }: LogoProps) {
  return (
    <div className="flex items-center gap-[10px]">
      <div className="flex size-[36px] shrink-0 items-center justify-center overflow-clip rounded-[10px] bg-sky-400">
        <Icon src={iconSrc} size={20} />
      </div>
      <p className="text-[22px] font-bold tracking-[0.88px] whitespace-nowrap text-on-dark">CED</p>
    </div>
  );
}
