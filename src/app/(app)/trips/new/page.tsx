import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageDispatcher } from "@/lib/session";

export default async function NewTripPage() {
  await requirePageDispatcher();
  return (
    <>
      <PageHeader title="Новий рейс" />
      <Card className="max-w-2xl">
        <JsonForm
          url="/api/trips"
          submitLabel="Створити рейс"
          redirectTo="/trips"
          columns={2}
          fields={[
            { name: "origin", label: "Звідки" },
            { name: "destination", label: "Куди" },
            { name: "depart_at", label: "Відправлення", type: "datetime-local" },
            { name: "arrive_at", label: "Прибуття", type: "datetime-local" },
          ]}
        />
      </Card>
    </>
  );
}
