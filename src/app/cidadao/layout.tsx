import { RequerPapel } from "@/components/RequerPapel";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RequerPapel papel="Citizen">{children}</RequerPapel>;
}
