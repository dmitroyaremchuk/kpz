import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { requirePageDispatcher } from "@/lib/session";
import { getDriver } from "@/repositories/drivers";

export default async function EditDriverPage({ params }: PageProps<"/drivers/[id]">) {
  await requirePageDispatcher();
  const driver = await getDriver(Number((await params).id));
  if (!driver) notFound();
  return (
    <>
      <PageHeader title={driver.full_name} />
      <Card className="max-w-xl">
        <JsonForm
          url={`/api/drivers/${driver.id}`}
          method="PUT"
          submitLabel="Зберегти"
          redirectTo="/drivers"
          fields={[
            { name: "full_name", label: "ПІБ", defaultValue: driver.full_name },
            { name: "phone", label: "Телефон", defaultValue: driver.phone },
            { name: "license_category", label: "Категорія прав", defaultValue: driver.license_category },
            {
              name: "active",
              label: "Статус",
              type: "select",
              defaultValue: driver.active,
              options: [
                { value: 1, label: "Активний" },
                { value: 0, label: "Неактивний" },
              ],
            },
          ]}
        />
      </Card>
    </>
  );
}
