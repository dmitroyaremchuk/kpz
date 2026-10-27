"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { request } from "../api";
import { Button, type ButtonVariant } from "./Button";

export function ActionButton({
  url,
  method = "POST",
  body,
  children,
  variant = "secondary",
  confirm,
  redirectTo,
}: {
  url: string;
  method?: "POST" | "DELETE";
  body?: unknown;
  children: ReactNode;
  variant?: ButtonVariant;
  confirm?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (confirm && !window.confirm(confirm)) return;
    setError("");
    setPending(true);
    try {
      await request(method, url, body);
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    } finally {
      setPending(false);
    }
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button type="button" size="sm" variant={variant} disabled={pending} onClick={run}>
        {children}
      </Button>
      {error && <span className="max-w-60 text-xs text-danger">{error}</span>}
    </span>
  );
}
