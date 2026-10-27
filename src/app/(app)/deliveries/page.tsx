import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { DeliveryBadge } from "@/components/ui/badges";
import { formatDateTime } from "@/lib/labels";
import { requirePageSession } from "@/lib/session";
import { listDeliveries } from "@/repositories/deliveries";

export default async function DeliveriesPage() {
  const session = await requirePageSession();
  const deliveries = await listDeliveries(session.role === "driver" ? { driverId: session.driverId ?? -1 } : {});
  return (
    <>
      <PageHeader title="Доставки" subtitle="Контроль виконання по всіх рейсах" />
      <Card>
        <Table
          head={["Вантаж", "Вага", "Отримувач", "Рейс", "Статус", "Доставлено"]}
          empty={deliveries.length ? undefined : "Доставок ще немає"}
        >
          {deliveries.map((d) => (
            <tr key={d.id}>
              <Td>{d.cargo_description}</Td>
              <Td>{d.weight_kg} кг</Td>
              <Td>{d.recipient}</Td>
              <Td>
                <Link href={`/trips/${d.trip_id}`} className="text-primary hover:underline">
                  {d.trip_route}
                </Link>
              </Td>
              <Td>
                <DeliveryBadge status={d.status} />
              </Td>
              <Td>{formatDateTime(d.delivered_at)}</Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
