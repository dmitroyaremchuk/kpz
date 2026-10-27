import { z } from "zod";

const text = (max = 200) => z.string().trim().min(1, "Обов'язкове поле").max(max);

const dateTime = z
  .string()
  .refine((v) => !Number.isNaN(new Date(v).getTime()), "Некоректна дата")
  .transform((v) => new Date(v).toISOString());

export const loginSchema = z.object({
  login: text(60),
  password: z.string().min(1, "Обов'язкове поле").max(200),
});

export const driverSchema = z.object({
  full_name: text(120),
  phone: text(30),
  license_category: text(20),
  active: z.coerce.number().int().min(0).max(1).default(1),
});

export const vehicleSchema = z.object({
  plate: text(20),
  model: text(80),
  capacity_kg: z.coerce.number().int().positive(),
  status: z.enum(["available", "in_use", "maintenance"]).default("available"),
});

export const tripSchema = z
  .object({
    origin: text(120),
    destination: text(120),
    depart_at: dateTime,
    arrive_at: dateTime,
  })
  .refine((v) => v.arrive_at > v.depart_at, {
    message: "Прибуття має бути пізніше за відправлення",
    path: ["arrive_at"],
  });

export const assignSchema = z.object({
  vehicle_id: z.coerce.number().int().positive(),
  driver_id: z.coerce.number().int().positive(),
});

export const tripStatusSchema = z.object({
  status: z.enum(["planned", "in_transit", "completed", "cancelled"]),
});

export const deliverySchema = z.object({
  trip_id: z.coerce.number().int().positive(),
  cargo_description: text(300),
  weight_kg: z.coerce.number().int().positive(),
  recipient: text(120),
  address: text(200),
});

export const deliveryUpdateSchema = deliverySchema.omit({ trip_id: true });

export const deliveryStatusSchema = z.object({
  status: z.enum(["delivered", "failed"]),
  note: z.string().trim().max(300).default(""),
});
