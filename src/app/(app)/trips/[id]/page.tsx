import { notFound } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { ActionButton } from "@/components/ui/ActionButton";
import { JsonForm } from "@/components/ui/JsonForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, Td } from "@/components/ui/Table";
import { DeliveryBadge, TripBadge } from "@/components/ui/badges";
import { eventTypeLabel, formatDateTime, tripTransitions } from "@/lib/labels";
import { requirePageSession } from "@/lib/session";
import { listDeliveries } from "@/repositories/deliveries";
import { listDrivers } from "@/repositories/drivers";
import { listEvents } from "@/repositories/events";
import { getTrip } from "@/repositories/trips";
import { listVehicles } from "@/repositories/vehicles";

export default async function TripPage({ params }: PageProps<"/trips/[id]">) {
  const session = await requirePageSession();
  const { id } = await params;
  const trip = await getTrip(Number(id));
  if (!trip) notFound();
  const isDispatcher = session.role === "dispatcher";
  if (!isDispatcher && trip.driver_id !== session.driverId) notFound();

  const [deliveries, events, vehicles, drivers] = await Promise.all([
    listDeliveries({ tripId: trip.id }),
    listEvents(trip.id),
    isDispatcher ? listVehicles() : [],
    isDispatcher ? listDrivers() : [],
  ]);
  const planned = trip.status === "planned";
  const nextStatuses = tripTransitions[trip.status].filter((s) => isDispatcher || s !== "cancelled");

  return (
    <>
      <PageHeader
        title={`${trip.origin} → ${trip.destination}`}
        subtitle={`${formatDateTime(trip.depart_at)} — ${formatDateTime(trip.arrive_at)}`}
        actions={
          <>
            <TripBadge status={trip.status} />
            {nextStatuses.includes("in_transit") && (
              <ActionButton url={`/api/trips/${trip.id}/status`} body={{ status: "in_transit" }} variant="primary">
                Розпочати рейс
              </ActionButton>
            )}
            {nextStatuses.includes("completed") && (
              <ActionButton url={`/api/trips/${trip.id}/status`} body={{ status: "completed" }} variant="success">
                Завершити рейс
              </ActionButton>
            )}
            {nextStatuses.includes("cancelled") && (
              <ActionButton
                url={`/api/trips/${trip.id}/status`}
                body={{ status: "cancelled" }}
                variant="danger"
                confirm="Скасувати рейс?"
              >
                Скасувати
              </ActionButton>
            )}
            {isDispatcher && trip.status !== "in_transit" && (
              <ActionButton
                url={`/api/trips/${trip.id}`}
                method="DELETE"
                variant="secondary"
                confirm="Видалити рейс разом з доставками?"
                redirectTo="/trips"
              >
                Видалити
              </ActionButton>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Доставки">
            <Table
              head={["Вантаж", "Вага", "Отримувач", "Адреса", "Статус", ""]}
              empty={deliveries.length ? undefined : "Доставок ще немає"}
            >
              {deliveries.map((d) => (
                <tr key={d.id}>
                  <Td>{d.cargo_description}</Td>
                  <Td>{d.weight_kg} кг</Td>
                  <Td>{d.recipient}</Td>
                  <Td>{d.address}</Td>
                  <Td>
                    <DeliveryBadge status={d.status} />
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      {d.status === "in_transit" && (
                        <>
                          <ActionButton
                            url={`/api/deliveries/${d.id}/status`}
                            body={{ status: "delivered" }}
                            variant="success"
                          >
                            Доставлено
                          </ActionButton>
                          <ActionButton
                            url={`/api/deliveries/${d.id}/status`}
                            body={{ status: "failed" }}
                            variant="danger"
                            confirm="Позначити як не доставлено?"
                          >
                            Збій
                          </ActionButton>
                        </>
                      )}
                      {isDispatcher && planned && (
                        <ActionButton url={`/api/deliveries/${d.id}`} method="DELETE" confirm="Видалити доставку?">
                          Видалити
                        </ActionButton>
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </Table>
          </Card>

          {isDispatcher && planned && (
            <Card title="Додати доставку">
              <JsonForm
                url="/api/deliveries"
                submitLabel="Додати"
                resetOnSuccess
                columns={2}
                extra={{ trip_id: trip.id }}
                fields={[
                  { name: "cargo_description", label: "Опис вантажу" },
                  { name: "weight_kg", label: "Вага, кг", type: "number" },
                  { name: "recipient", label: "Отримувач" },
                  { name: "address", label: "Адреса" },
                ]}
              />
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Ресурси">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Транспорт</dt>
                <dd>{trip.vehicle_plate ?? "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Водій</dt>
                <dd>{trip.driver_name ?? "—"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Вага вантажу</dt>
                <dd>{trip.cargo_weight} кг</dd>
              </div>
            </dl>
            {isDispatcher && planned && (
              <div className="mt-5 border-t border-border pt-5">
                <JsonForm
                  url={`/api/trips/${trip.id}/assign`}
                  submitLabel="Призначити"
                  fields={[
                    {
                      name: "vehicle_id",
                      label: "Транспорт",
                      type: "select",
                      defaultValue: trip.vehicle_id ?? undefined,
                      options: vehicles.map((v) => ({
                        value: v.id,
                        label: `${v.plate} · ${v.model} · ${v.capacity_kg} кг`,
                      })),
                    },
                    {
                      name: "driver_id",
                      label: "Водій",
                      type: "select",
                      defaultValue: trip.driver_id ?? undefined,
                      options: drivers
                        .filter((d) => d.active)
                        .map((d) => ({ value: d.id, label: d.full_name })),
                    },
                  ]}
                />
              </div>
            )}
          </Card>

          <Card title="Журнал">
            <ul className="space-y-3 text-sm">
              {events.map((e) => (
                <li key={e.id}>
                  <p className="font-medium">{eventTypeLabel[e.type] ?? e.type}</p>
                  {e.note && <p className="text-muted">{e.note}</p>}
                  <p className="text-xs text-muted">{formatDateTime(e.created_at)}</p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
