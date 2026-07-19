CREATE TABLE `learning_progress` (
	`owner_email` text PRIMARY KEY NOT NULL,
	`state_json` text NOT NULL,
	`updated_at` text NOT NULL
);
