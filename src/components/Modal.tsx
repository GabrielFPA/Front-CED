"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { aberto: boolean; aoFechar: () => void; titulo: string; children: ReactNode };

export function Modal({ aberto, aoFechar, titulo, children }: Props) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialogo = ref.current;
        if (!dialogo) return;
        if (aberto && !dialogo.open) dialogo.showModal();
        if (!aberto && dialogo.open) dialogo.close();
    }, [aberto]);

    return (
        <dialog
            ref={ref}
            onClose={aoFechar}
            onClick={(e) => e.target === ref.current && aoFechar()} // clique no fundo escuro
            className="m-auto w-full max-w-[640px] rounded-xl p-0 backdrop:bg-black/40"
        >
            {aberto && (
                <div className="flex flex-col gap-[20px] p-[24px]">
                    <header className="flex items-center justify-between">
                        <h2 className="text-[20px] font-semibold text-ink">{titulo}</h2>
                        <button type="button" onClick={aoFechar} aria-label="Fechar" className="text-[24px] leading-none text-muted">
                            ×
                        </button>
                    </header>
                    {children}
                </div>
            )}
        </dialog>
    );
}