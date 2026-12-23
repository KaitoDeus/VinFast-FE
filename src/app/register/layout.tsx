import type { Metadata } from "next";
import React from "react";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản — VinFast",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
