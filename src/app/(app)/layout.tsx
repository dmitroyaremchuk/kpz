import Link from "next/link";
import { LogoutButton } from "@/components/ui/LogoutButton";
import { requirePageSession } from "@/lib/session";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const session = await requirePageSession();
  const links = [
    { href: "/", label: "Дашборд" },
    { href: "/trips", label: "Рейси" },
    { href: "/deliveries", label: "Доставки" },
    ...(session.role === "dispatcher"
      ? [
          { href: "/vehicles", label: "Транспорт" },
          { href: "/drivers", label: "Водії" },
        ]
      : []),
  ];
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-page py-3">
          <span className="font-semibold">Вантажні перевезення</span>
          <nav className="flex flex-1 flex-wrap gap-4 text-sm">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="text-muted hover:text-foreground">
                {l.label}
              </Link>
            ))}
          </nav>
          <span className="text-xs text-muted">
            {session.login} · {session.role === "dispatcher" ? "диспетчер" : "водій"}
          </span>
          <LogoutButton />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-page py-8">{children}</main>
    </>
  );
}
