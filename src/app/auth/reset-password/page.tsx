import { redirect } from "next/navigation";

export default function LegacyAuthResetRedirect() {
  redirect("/forgot-password");
}
