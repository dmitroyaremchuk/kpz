"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { request } from "../api";
import { Button } from "./Button";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "password" | "datetime-local" | "select";
  options?: { value: string | number; label: string }[];
  defaultValue?: string | number;
  placeholder?: string;
};

const control =
  "w-full rounded-control border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none";

export function JsonForm({
  fields,
  url,
  method = "POST",
  submitLabel,
  redirectTo,
  resetOnSuccess = false,
  extra,
  columns = 1,
}: {
  fields: Field[];
  url: string;
  method?: "POST" | "PUT";
  submitLabel: string;
  redirectTo?: string;
  resetOnSuccess?: boolean;
  extra?: Record<string, unknown>;
  columns?: 1 | 2 | 3;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setError("");
    setPending(true);
    try {
      await request(method, url, { ...data, ...extra });
      if (resetOnSuccess) form.reset();
      if (redirectTo) router.push(redirectTo);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Помилка");
    } finally {
      setPending(false);
    }
  }

  const grid = columns === 3 ? "sm:grid-cols-3" : columns === 2 ? "sm:grid-cols-2" : "";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className={`grid gap-4 ${grid}`}>
        {fields.map((f) => (
          <label key={f.name} className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">{f.label}</span>
            {f.type === "select" ? (
              <select name={f.name} defaultValue={f.defaultValue} required className={control}>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                name={f.name}
                type={f.type ?? "text"}
                defaultValue={f.defaultValue}
                placeholder={f.placeholder}
                required
                min={f.type === "number" ? 0 : undefined}
                className={control}
              />
            )}
          </label>
        ))}
      </div>
      {error && <p className="rounded-control bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Зачекайте…" : submitLabel}
      </Button>
    </form>
  );
}
