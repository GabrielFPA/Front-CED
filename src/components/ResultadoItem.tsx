import { Icon } from "./Icon";

type ResultadoItemProps = {
  titulo: string;
  meta: string;
  baixando?: boolean;
  onBaixar: () => void;
};

export function ResultadoItem({ titulo, meta, baixando = false, onBaixar }: ResultadoItemProps) {
  return (
    <div className="flex items-center gap-[14px] rounded-[12px] border border-line bg-surface p-[16px]">
      <div className="flex size-[44px] shrink-0 items-center justify-center overflow-clip rounded-[10px] bg-sky-100">
        <Icon src="/assets/inicio/icon-file-text.svg" size={22} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className="truncate text-[15px] font-semibold text-ink">{titulo}</p>
        <p className="truncate text-[13px] text-muted">{meta}</p>
      </div>
      <button
        type="button"
        onClick={onBaixar}
        disabled={baixando}
        className="flex shrink-0 items-center gap-[6px] rounded-[8px] border border-line bg-surface px-[12px] py-[8px] text-[14px] font-medium whitespace-nowrap text-ink transition hover:bg-page disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Icon src="/assets/inicio/icon-download.svg" size={16} />
        {baixando ? "Baixando…" : "Baixar"}
      </button>
    </div>
  );
}
