import type { Metadata } from "next";
import React from "react";
import { LanguageProvider, ThemeProvider } from "@/components/providers";

export const metadata: Metadata = {
  title: "Cổng Khách Hàng & Tra cứu Bảo hành — VinFast",
};

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>{children}</ThemeProvider>
    </LanguageProvider>
  );
}
