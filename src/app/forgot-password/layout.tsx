import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Khôi phục mật khẩu — VinFast",
};

export default function ForgotPasswordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
