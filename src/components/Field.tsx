import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from "react";
import { Icon } from "./Icon";

const campo =
  "h-[44px] w-full rounded-[8px] border border-line bg-surface px-[14px] text-[15px] outline-none transition placeholder:text-muted focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 disabled:cursor-not-allowed disabled:opacity-60";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  rotulo: string;
};

export function Input({ rotulo, className = "", id, ...props }: InputProps) {
  const idAuto = useId();
  const idCampo = id ?? idAuto;

  return (
    <div className={`flex flex-col gap-[6px] ${className}`}>
      <label htmlFor={idCampo} className="text-[14px] font-medium text-ink">
        {rotulo}
      </label>
      <input id={idCampo} className={`${campo} text-ink`} {...props} />
    </div>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  rotulo: string;
  placeholder: string;
  opcoes: readonly string[];
};

export function Select({ rotulo, placeholder, opcoes, className = "", id, value, ...props }: SelectProps) {
  const idAuto = useId();
  const idCampo = id ?? idAuto;
  const vazio = value === "";

  return (
    <div className={`flex flex-col gap-[6px] ${className}`}>
      <label htmlFor={idCampo} className="text-[14px] font-medium text-ink">
        {rotulo}
      </label>
      <div className="relative">
        <select
          id={idCampo}
          value={value}
          className={`${campo} appearance-none pr-[40px] ${vazio ? "text-muted" : "text-ink"}`}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {opcoes.map((opcao) => (
            <option key={opcao} value={opcao} className="text-ink">
              {opcao}
            </option>
          ))}
        </select>
        <Icon
          src="/assets/inicio/icon-chevron-down.svg"
          size={18}
          className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2"
        />
      </div>
    </div>
  );
}
