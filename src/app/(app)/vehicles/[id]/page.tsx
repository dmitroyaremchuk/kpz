import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { vehicleStatusLabel } from "@/lib/labels";
import { requirePageDispatcher } from "@/lib/session";
import { getVehicle } from "@/repositories/vehicles";

export default async function EditVehiclePage({ params }: PageProps<"/vehicles/[id]">) {
  await requirePageDispatcher();
  const vehicle = await getVehicle(Number((await params).id));
  if (!vehicle) notFound();
  return (
    <>
      <PageHeader title={`Транспорт ${vehicle.plate}`} />
      <Card className="max-w-xl">
        <JsonForm
          url={`/api/vehicles/${vehicle.id}`}
          method="PUT"
          submitLabel="Зберегти"
          redirectTo="/vehicles"
          fields={[
            { name: "plate", label: "Номер", defaultValue: vehicle.plate },
            { name: "model", label: "Модель", defaultValue: vehicle.model },
            { name: "capacity_kg", label: "Вантажопідйомність, кг", type: "number", defaultValue: vehicle.capacity_kg },
            {
              name: "status",
              label: "Статус",
              type: "select",
              defaultValue: vehicle.status,
              options: Object.entries(vehicleStatusLabel).map(([value, label]) => ({ value, label })),
            },
          ]}
        />
      </Card>
    </>
  );
}
