import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: "primario" | "secundario";
};

const base =
  "inline-flex h-[44px] items-center justify-center rounded-[8px] px-[20px] text-[15px] font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-60";

const variantes = {
  primario: "bg-blue-600 text-on-dark hover:bg-blue-600/90",
  secundario: "border border-line bg-surface text-ink hover:bg-page",
};

export function Button({ variante = "primario", type = "button", className = "", ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variantes[variante]} ${className}`} {...props} />;
}
