import { PainelMarca } from "@/components/PainelMarca";
import { CadastroForm } from "./CadastroForm";

export const metadata = { title: "Criar conta — CED" };

export default function CadastroPage() {
  return (
    <main className="flex min-h-screen bg-surface">
      <PainelMarca />

      <section className="flex w-full items-center justify-center px-[24px] py-[48px] lg:w-1/2">
        <CadastroForm />
      </section>
    </main>
  );
}
