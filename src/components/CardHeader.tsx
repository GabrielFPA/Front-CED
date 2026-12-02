import { Icon } from "./Icon";

type CardHeaderProps = {
  iconSrc: string;
  titulo: string;
  descricao: string;
};

export function CardHeader({ iconSrc, titulo, descricao }: CardHeaderProps) {
  return (
    <div className="flex items-center gap-[14px]">
      <div className="flex size-[44px] shrink-0 items-center justify-center overflow-clip rounded-[12px] bg-sky-100">
        <Icon src={iconSrc} size={22} />
      </div>
      <div className="flex min-w-0 flex-col gap-[2px]">
        <h2 className="text-[20px] font-semibold text-ink">{titulo}</h2>
        <p className="text-[14px] text-muted">{descricao}</p>
      </div>
    </div>
  );
}
