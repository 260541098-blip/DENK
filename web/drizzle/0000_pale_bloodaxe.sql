CREATE TABLE `demo_styles` (
	`slot` integer PRIMARY KEY NOT NULL,
	`edit_key` text NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`style` text DEFAULT '{}' NOT NULL
);
