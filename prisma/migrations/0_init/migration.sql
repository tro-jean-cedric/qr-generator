-- CreateTable
CREATE TABLE `QrCode` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `targetUrl` TEXT NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `fgColor` VARCHAR(191) NOT NULL DEFAULT '#000000',
    `bgColor` VARCHAR(191) NOT NULL DEFAULT '#ffffff',
    `dotStyle` VARCHAR(191) NOT NULL DEFAULT 'square',
    `logoPath` VARCHAR(191) NULL,
    `scanCount` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `QrCode_slug_key`(`slug`),
    INDEX `QrCode_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Scan` (
    `id` VARCHAR(191) NOT NULL,
    `qrCodeId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `userAgent` TEXT NULL,
    `referrer` TEXT NULL,
    `ip` VARCHAR(191) NULL,

    INDEX `Scan_qrCodeId_createdAt_idx`(`qrCodeId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Scan` ADD CONSTRAINT `Scan_qrCodeId_fkey` FOREIGN KEY (`qrCodeId`) REFERENCES `QrCode`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
