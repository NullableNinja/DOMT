CREATE TABLE `cloud_saves` (
	`owner` text NOT NULL,
	`revision` integer NOT NULL,
	`saved_at` integer NOT NULL,
	`payload` text NOT NULL,
	PRIMARY KEY(`owner`, `revision`)
);
