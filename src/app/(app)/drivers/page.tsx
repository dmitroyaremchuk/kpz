import Link from "next/link";
import { ActionButton } from "@/components/ui/ActionButton";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { requirePageDispatcher } from "@/lib/session";
import { listDrivers } from "@/repositories/drivers";

const activeOptions = [
  { value: 1, label: "Активний" },
  { value: 0, label: "Неактивний" },
];

export default async function DriversPage() {
  await requirePageDispatcher();
  const drivers = await listDrivers();
  return (
    <>
      <PageHeader title="Водії" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <Table head={["ПІБ", "Телефон", "Категорія", "Статус", ""]} empty={drivers.length ? undefined : "Водіїв ще немає"}>
            {drivers.map((d) => (
              <tr key={d.id}>
                <Td className="font-medium">{d.full_name}</Td>
                <Td>{d.phone}</Td>
                <Td>{d.license_category}</Td>
                <Td>
                  <Badge tone={d.active ? "success" : "neutral"}>{d.active ? "Активний" : "Неактивний"}</Badge>
                </Td>
                <Td>
                  <div className="flex gap-2">
                    <Link href={`/drivers/${d.id}`} className="text-sm text-primary hover:underline">
                      Редагувати
                    </Link>
                    <ActionButton url={`/api/drivers/${d.id}`} method="DELETE" confirm="Видалити водія?">
                      Видалити
                    </ActionButton>
                  </div>
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Додати водія">
          <JsonForm
            url="/api/drivers"
            submitLabel="Додати"
            resetOnSuccess
            fields={[
              { name: "full_name", label: "ПІБ" },
              { name: "phone", label: "Телефон" },
              { name: "license_category", label: "Категорія прав", placeholder: "C+E" },
              { name: "active", label: "Статус", type: "select", defaultValue: 1, options: activeOptions },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
