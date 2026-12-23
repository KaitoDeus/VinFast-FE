import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Đăng nhập — VinFast",
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
