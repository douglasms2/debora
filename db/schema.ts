import { sql } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const bookings = sqliteTable("bookings", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  serviceId: text("service_id").notNull(),
  serviceName: text("service_name").notNull(),
  bookingDate: text("booking_date").notNull(),
  bookingTime: text("booking_time").notNull(),
  depositCents: integer("deposit_cents").notNull().default(5000),
  priceCents: integer("price_cents").notNull().default(0),
  costCents: integer("cost_cents").notNull().default(0),
  paymentStatus: text("payment_status").notNull().default("receipt_uploaded"),
  bookingStatus: text("booking_status").notNull().default("pending"),
  receiptKey: text("receipt_key").notNull().default(""),
  receiptName: text("receipt_name").notNull().default(""),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
  confirmedAt: text("confirmed_at"),
}, (table) => [
  uniqueIndex("bookings_active_slot_unique")
    .on(table.bookingDate, table.bookingTime)
    .where(sql`${table.bookingStatus} in ('pending', 'confirmed')`),
]);

export const inventory = sqliteTable("inventory", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull().default("Geral"),
  quantity: real("quantity").notNull().default(0),
  minimumQuantity: real("minimum_quantity").notNull().default(0),
  unit: text("unit").notNull().default("un."),
  unitCostCents: integer("unit_cost_cents").notNull().default(0),
  updatedAt: text("updated_at").notNull(),
});
