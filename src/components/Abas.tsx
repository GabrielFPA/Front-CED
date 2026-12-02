type Aba<T extends string> = { id: T; rotulo: string };

type AbasProps<T extends string> = {
  abas: readonly Aba<T>[];
  ativa: T;
  onChange: (id: T) => void;
};

export function Abas<T extends string>({ abas, ativa, onChange }: AbasProps<T>) {
  return (
    <div role="tablist" className="flex gap-[4px] rounded-[10px] bg-page-muted p-[4px]">
      {abas.map((aba) => {
        const selecionada = aba.id === ativa;
        return (
          <button
            key={aba.id}
            type="button"
            role="tab"
            aria-selected={selecionada}
            onClick={() => onChange(aba.id)}
            className={`flex min-w-0 flex-1 items-center justify-center rounded-[8px] px-[16px] py-[9px] text-[14px] whitespace-nowrap transition ${
              selecionada ? "bg-surface font-semibold text-ink shadow-tab" : "font-medium text-muted"
            }`}
          >
            {aba.rotulo}
          </button>
        );
      })}
    </div>
  );
}
