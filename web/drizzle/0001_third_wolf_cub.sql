CREATE TABLE `continuity` (
	`learner` text PRIMARY KEY NOT NULL,
	`tutor` text NOT NULL,
	`grade` integer NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`history` text DEFAULT '[]' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `continuity_tutor_unique` ON `continuity` (`tutor`);