import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const day = 24 * 60 * 60 * 1000;
const at = (offsetDays: number, hour: number) => {
  const d = new Date(Date.now() + offsetDays * day);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

async function main() {
  const dispatcherHash = await bcrypt.hash("dispatcher123", 10);
  const driverHash = await bcrypt.hash("driver123", 10);
  const now = new Date().toISOString();

  const db = {
    drivers: [
      { id: 1, full_name: "Іван Петренко", phone: "+380501112233", license_category: "C+E", active: 1 },
      { id: 2, full_name: "Олег Коваль", phone: "+380672223344", license_category: "C", active: 1 },
      { id: 3, full_name: "Марія Шевченко", phone: "+380933334455", license_category: "C+E", active: 1 },
    ],
    vehicles: [
      { id: 1, plate: "AA1234BB", model: "MAN TGX", capacity_kg: 20000, status: "available" },
      { id: 2, plate: "BC5678KK", model: "Mercedes Sprinter", capacity_kg: 3500, status: "available" },
      { id: 3, plate: "AX9012HH", model: "Volvo FH", capacity_kg: 24000, status: "maintenance" },
    ],
    users: [
      { id: 1, login: "dispatcher", password_hash: dispatcherHash, role: "dispatcher", driver_id: null },
      { id: 2, login: "driver1", password_hash: driverHash, role: "driver", driver_id: 1 },
      { id: 3, login: "driver2", password_hash: driverHash, role: "driver", driver_id: 2 },
    ],
    trips: [
      { id: 1, origin: "Київ", destination: "Львів", depart_at: at(1, 6), arrive_at: at(1, 16), vehicle_id: 1, driver_id: 1, status: "planned" },
      { id: 2, origin: "Одеса", destination: "Харків", depart_at: at(2, 7), arrive_at: at(2, 20), vehicle_id: null, driver_id: null, status: "planned" },
      { id: 3, origin: "Дніпро", destination: "Запоріжжя", depart_at: at(3, 9), arrive_at: at(3, 14), vehicle_id: 2, driver_id: 2, status: "planned" },
    ],
    deliveries: [
      { id: 1, trip_id: 1, cargo_description: "Побутова техніка", weight_kg: 8000, recipient: "ТОВ Техномаркет", address: "Львів, вул. Стрийська 100", status: "pending", delivered_at: null },
      { id: 2, trip_id: 1, cargo_description: "Будматеріали", weight_kg: 6500, recipient: "ПП Будівельник", address: "Львів, вул. Городоцька 55", status: "pending", delivered_at: null },
      { id: 3, trip_id: 2, cargo_description: "Продукти харчування", weight_kg: 2400, recipient: "Супермаркет Фуршет", address: "Харків, просп. Науки 12", status: "pending", delivered_at: null },
      { id: 4, trip_id: 3, cargo_description: "Запчастини", weight_kg: 1200, recipient: "СТО Мотор", address: "Запоріжжя, вул. Перемоги 8", status: "pending", delivered_at: null },
    ],
    trip_events: [
      { id: 1, trip_id: 1, delivery_id: null, type: "created", note: "Київ → Львів", created_at: now },
      { id: 2, trip_id: 1, delivery_id: null, type: "assigned", note: "AA1234BB, Іван Петренко", created_at: now },
      { id: 3, trip_id: 2, delivery_id: null, type: "created", note: "Одеса → Харків", created_at: now },
      { id: 4, trip_id: 3, delivery_id: null, type: "created", note: "Дніпро → Запоріжжя", created_at: now },
      { id: 5, trip_id: 3, delivery_id: null, type: "assigned", note: "BC5678KK, Олег Коваль", created_at: now },
    ],
  };

  fs.writeFileSync(path.resolve(process.cwd(), "db.json"), JSON.stringify(db, null, 2) + "\n");
  console.log("db.json created");
}

main();
