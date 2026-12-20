import type { ReactNode } from "react";
import { PublicShell } from "@/modules/landing/PublicShell";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}
