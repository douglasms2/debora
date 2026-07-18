import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const bookings = sqliteTable("bookings", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  serviceId: text("service_id").notNull(),
  serviceName: text("service_name").notNull(),
  bookingDate: text("booking_date").notNull(),
  bookingTime: text("booking_time").notNull(),
  depositCents: integer("deposit_cents").notNull().default(5000),
  paymentStatus: text("payment_status").notNull().default("receipt_uploaded"),
  bookingStatus: text("booking_status").notNull().default("pending"),
  receiptKey: text("receipt_key").notNull(),
  receiptName: text("receipt_name").notNull(),
  notes: text("notes"),
  createdAt: text("created_at").notNull(),
  confirmedAt: text("confirmed_at"),
}, (table) => [uniqueIndex("bookings_date_time_unique").on(table.bookingDate, table.bookingTime)]);

