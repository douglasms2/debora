CREATE TABLE `bookings` (
	`id` text PRIMARY KEY NOT NULL,
	`customer_name` text NOT NULL,
	`phone` text NOT NULL,
	`service_id` text NOT NULL,
	`service_name` text NOT NULL,
	`booking_date` text NOT NULL,
	`booking_time` text NOT NULL,
	`deposit_cents` integer DEFAULT 5000 NOT NULL,
	`payment_status` text DEFAULT 'receipt_uploaded' NOT NULL,
	`booking_status` text DEFAULT 'pending' NOT NULL,
	`receipt_key` text NOT NULL,
	`receipt_name` text NOT NULL,
	`notes` text,
	`created_at` text NOT NULL,
	`confirmed_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookings_date_time_unique` ON `bookings` (`booking_date`,`booking_time`);