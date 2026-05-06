import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

type StatusMessageProps = {
  tone?: "info" | "error" | "success";
  children: ReactNode;
};

export function StatusMessage({ tone = "info", children }: StatusMessageProps) {
  return (
    <Card role={tone === "error" ? "alert" : "status"} className={`status-message status-message--${tone}`}>
      {children}
    </Card>
  );
}
