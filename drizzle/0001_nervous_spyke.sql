CREATE TABLE `domainChecks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`domain` varchar(255) NOT NULL,
	`available` boolean NOT NULL,
	`checkedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `domainChecks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `offices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`domain` varchar(255) NOT NULL,
	`status` enum('pending','payment_pending','active','expired','cancelled') NOT NULL DEFAULT 'pending',
	`websiteType` varchar(100),
	`businessDescription` text,
	`tone` varchar(50),
	`websiteUrl` text,
	`emailStatus` enum('pending','provisioning','active','failed') NOT NULL DEFAULT 'pending',
	`emailAccounts` text,
	`amount` decimal(10,2) NOT NULL DEFAULT '500000.00',
	`paymentMethod` varchar(50) DEFAULT 'qris',
	`paymentStatus` enum('pending','paid','failed') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `offices_id` PRIMARY KEY(`id`),
	CONSTRAINT `offices_domain_unique` UNIQUE(`domain`)
);
