import type { ReactNode } from "react";
import { DevChrome } from "@/components/DevChrome";

export default function DevLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dev-shell" dir="rtl" lang="fa">
      <DevChrome>{children}</DevChrome>
    </div>
  );
}
