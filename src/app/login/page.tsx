import { redirect } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { getSession } from "@/lib/session";

export default async function LoginPage() {
  if (await getSession()) redirect("/");
  return (
    <main className="flex flex-1 items-center justify-center p-page">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-semibold">Вантажні перевезення</h1>
        <Card title="Вхід">
          <JsonForm
            url="/api/auth/login"
            submitLabel="Увійти"
            redirectTo="/"
            fields={[
              { name: "login", label: "Логін", placeholder: "dispatcher" },
              { name: "password", label: "Пароль", type: "password" },
            ]}
          />
          <p className="mt-4 text-xs text-muted">
            dispatcher / dispatcher123, driver1 / driver123
          </p>
        </Card>
      </div>
    </main>
  );
}
