import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { TripBadge } from "@/components/ui/badges";
import { buttonClass } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/labels";
import { requirePageSession } from "@/lib/session";
import { listTrips } from "@/repositories/trips";

export default async function TripsPage() {
  const session = await requirePageSession();
  const trips = await listTrips(session.role === "driver" ? { driverId: session.driverId ?? -1 } : {});
  return (
    <>
      <PageHeader
        title="Рейси"
        actions={
          session.role === "dispatcher" && (
            <Link href="/trips/new" className={buttonClass("primary")}>
              Новий рейс
            </Link>
          )
        }
      />
      <Card>
        <Table
          head={["Маршрут", "Відправлення", "Прибуття", "Транспорт", "Водій", "Вантаж", "Статус"]}
          empty={trips.length ? undefined : "Рейсів ще немає"}
        >
          {trips.map((t) => (
            <tr key={t.id}>
              <Td>
                <Link href={`/trips/${t.id}`} className="font-medium text-primary hover:underline">
                  {t.origin} → {t.destination}
                </Link>
              </Td>
              <Td>{formatDateTime(t.depart_at)}</Td>
              <Td>{formatDateTime(t.arrive_at)}</Td>
              <Td>{t.vehicle_plate ?? "—"}</Td>
              <Td>{t.driver_name ?? "—"}</Td>
              <Td>{t.cargo_weight} кг</Td>
              <Td>
                <TripBadge status={t.status} />
              </Td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  );
}
