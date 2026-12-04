import { PainelMarca } from "@/components/PainelMarca";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "Entrar — CED" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen bg-surface">
      <PainelMarca />

      <section className="flex w-full items-center justify-center px-[24px] py-[48px] lg:w-1/2">
        <LoginForm />
      </section>
    </main>
  );
}
