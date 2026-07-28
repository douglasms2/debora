CREATE TABLE `inventory` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`category` text DEFAULT 'Geral' NOT NULL,
	`quantity` real DEFAULT 0 NOT NULL,
	`minimum_quantity` real DEFAULT 0 NOT NULL,
	`unit` text DEFAULT 'un.' NOT NULL,
	`unit_cost_cents` integer DEFAULT 0 NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_name` text NOT NULL,
	`phone` text NOT NULL,
	`service_id` text NOT NULL,
	`service_name` text NOT NULL,
	`booking_date` text NOT NULL,
	`booking_time` text NOT NULL,
	`deposit_cents` integer DEFAULT 5000 NOT NULL,
	`price_cents` integer DEFAULT 0 NOT NULL,
	`cost_cents` integer DEFAULT 0 NOT NULL,
	`payment_status` text DEFAULT 'receipt_uploaded' NOT NULL,
	`booking_status` text DEFAULT 'pending' NOT NULL,
	`receipt_key` text DEFAULT '' NOT NULL,
	`receipt_name` text DEFAULT '' NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`confirmed_at` text
);
--> statement-breakpoint
INSERT INTO `__new_bookings`("id", "customer_name", "phone", "service_id", "service_name", "booking_date", "booking_time", "deposit_cents", "price_cents", "cost_cents", "payment_status", "booking_status", "receipt_key", "receipt_name", "notes", "created_at", "confirmed_at") SELECT "id", "customer_name", "phone", "service_id", "service_name", "booking_date", "booking_time", "deposit_cents", 0, 0, "payment_status", "booking_status", "receipt_key", "receipt_name", "notes", "created_at", "confirmed_at" FROM `bookings`;--> statement-breakpoint
DROP TABLE `bookings`;--> statement-breakpoint
ALTER TABLE `__new_bookings` RENAME TO `bookings`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_active_slot_unique` ON `bookings` (`booking_date`,`booking_time`) WHERE "bookings"."booking_status" in ('pending', 'confirmed');
