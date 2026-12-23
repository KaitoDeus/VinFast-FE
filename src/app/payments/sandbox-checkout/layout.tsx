import React from "react";
import { LanguageProvider, ThemeProvider } from "@/components/providers";

export default function SandboxCheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </LanguageProvider>
  );
}
