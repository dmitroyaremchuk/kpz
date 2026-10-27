import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { TripBadge } from "@/components/ui/badges";
import { eventTypeLabel, formatDateTime, tripStatusLabel } from "@/lib/labels";
import { requirePageSession } from "@/lib/session";
import type { TripStatus } from "@/lib/types";
import { listRecentEvents } from "@/repositories/events";
import { countTripsByStatus, listTrips } from "@/repositories/trips";

export default async function DashboardPage() {
  const session = await requirePageSession();
  const driverId = session.role === "driver" ? (session.driverId ?? -1) : null;
  const [trips, events, counts] = await Promise.all([
    listTrips(driverId ? { driverId } : {}),
    listRecentEvents(8, driverId),
    countTripsByStatus(),
  ]);
  const statuses: TripStatus[] = ["planned", "in_transit", "completed", "cancelled"];
  const upcoming = trips.filter((t) => t.status === "planned" || t.status === "in_transit").slice(0, 6);
  const routeById = new Map(trips.map((t) => [t.id, `${t.origin} → ${t.destination}`]));

  return (
    <>
      <PageHeader title="Дашборд" subtitle="Стан рейсів і останні події" />
      {session.role === "dispatcher" && (
        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statuses.map((s) => (
            <Card key={s}>
              <p className="text-xs text-muted">{tripStatusLabel[s]}</p>
              <p className="mt-1 text-3xl font-semibold">{counts.find((c) => c.status === s)?.n ?? 0}</p>
            </Card>
          ))}
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Активні та найближчі рейси">
          <Table head={["Маршрут", "Відправлення", "Статус"]} empty={upcoming.length ? undefined : "Немає рейсів"}>
            {upcoming.map((t) => (
              <tr key={t.id}>
                <Td>
                  <Link href={`/trips/${t.id}`} className="font-medium text-primary hover:underline">
                    {t.origin} → {t.destination}
                  </Link>
                </Td>
                <Td>{formatDateTime(t.depart_at)}</Td>
                <Td>
                  <TripBadge status={t.status} />
                </Td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Останні події">
          <ul className="space-y-3 text-sm">
            {events.length === 0 && <li className="text-muted">Подій ще немає</li>}
            {events.map((e) => (
              <li key={e.id} className="flex justify-between gap-3">
                <span>
                  <Link href={`/trips/${e.trip_id}`} className="font-medium hover:underline">
                    {eventTypeLabel[e.type] ?? e.type}
                  </Link>
                  <span className="text-muted"> · {routeById.get(e.trip_id) ?? `рейс #${e.trip_id}`}</span>
                </span>
                <span className="shrink-0 text-xs text-muted">{formatDateTime(e.created_at)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
