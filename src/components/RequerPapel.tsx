"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { obterSessao, rotaInicial, type Papel } from "@/lib/auth";

export function RequerPapel({ papel, children }: { papel: Papel; children: ReactNode }) {
    const router = useRouter();
    const [liberado, setLiberado] = useState(false);

    useEffect(() => {
        const sessao = obterSessao();
        if (!sessao?.papel) router.replace("/login");
        else if (sessao.papel !== papel) router.replace(rotaInicial(sessao)); // área errada → manda para a dele
        else setLiberado(true);
    }, [papel, router]);

    return liberado ? <>{children}</> : null;
}