import Link from "next/link";
import { ActionButton } from "@/components/ui/ActionButton";
import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { VehicleBadge } from "@/components/ui/badges";
import { vehicleStatusLabel } from "@/lib/labels";
import { requirePageDispatcher } from "@/lib/session";
import { listVehicles } from "@/repositories/vehicles";


const vehicleStatusOptions = Object.entries(vehicleStatusLabel).map(([value, label]) => ({ value, label }));

export default async function VehiclesPage() {
  await requirePageDispatcher();
  const vehicles = await listVehicles();
  return (
    <>
      <PageHeader title="Транспорт" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Table head={["Номер", "Модель", "Вантажопідйомність", "Статус", ""]} empty={vehicles.length ? undefined : "Транспорту ще немає"}>
            {vehicles.map((v) => (
              <tr key={v.id}>
                <Td className="font-medium">{v.plate}</Td>
                <Td>{v.model}</Td>
                <Td>{v.capacity_kg} кг</Td>
                <Td>
                  <VehicleBadge status={v.status} />
                </Td>
                <Td>
                  <div className="flex gap-2">
                    <Link href={`/vehicles/${v.id}`} className="text-sm text-primary hover:underline">
                      Редагувати
                    </Link>
                    <ActionButton url={`/api/vehicles/${v.id}`} method="DELETE" confirm="Видалити транспорт?">
                      Видалити
                    </ActionButton>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Додати транспорт">
          <JsonForm
            url="/api/vehicles"
            submitLabel="Додати"
            resetOnSuccess
            fields={[
              { name: "plate", label: "Номер" },
              { name: "model", label: "Модель" },
              { name: "capacity_kg", label: "Вантажопідйомність, кг", type: "number" },
              { name: "status", label: "Статус", type: "select", defaultValue: "available", options: vehicleStatusOptions },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
