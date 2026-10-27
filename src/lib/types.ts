export type VehicleStatus = "available" | "in_use" | "maintenance";
export type TripStatus = "planned" | "in_transit" | "completed" | "cancelled";
export type DeliveryStatus = "pending" | "in_transit" | "delivered" | "failed";

export type Driver = {
  id: number;
  full_name: string;
  phone: string;
  license_category: string;
  active: number;
};

export type Vehicle = {
  id: number;
  plate: string;
  model: string;
  capacity_kg: number;
  status: VehicleStatus;
};

export type TripRecord = {
  id: number;
  origin: string;
  destination: string;
  depart_at: string;
  arrive_at: string;
  vehicle_id: number | null;
  driver_id: number | null;
  status: TripStatus;
};

export type Trip = TripRecord & {
  vehicle_plate: string | null;
  driver_name: string | null;
  cargo_weight: number;
  deliveries_count: number;
};

export type DeliveryRecord = {
  id: number;
  trip_id: number;
  cargo_description: string;
  weight_kg: number;
  recipient: string;
  address: string;
  status: DeliveryStatus;
  delivered_at: string | null;
};

export type Delivery = DeliveryRecord & { trip_route: string };

export type TripEvent = {
  id: number;
  trip_id: number;
  delivery_id: number | null;
  type: string;
  note: string;
  created_at: string;
};

export type User = {
  id: number;
  login: string;
  password_hash: string;
  role: "dispatcher" | "driver";
  driver_id: number | null;
};
