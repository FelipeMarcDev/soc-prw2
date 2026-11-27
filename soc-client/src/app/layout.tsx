import type { Metadata } from "next";
import "./globals.css";
import { RootFaultInjector } from "@/components/RootFaultInjector";

export const metadata: Metadata = {
  title: "SOC - Gestão de Incidentes",
  description: "Gestão de Incidentes de Segurança da Informação",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen">
        <RootFaultInjector />
        {children}
      </body>
    </html>
  );
}
