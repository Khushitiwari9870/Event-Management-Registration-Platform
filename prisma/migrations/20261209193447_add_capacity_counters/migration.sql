-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "registrationCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "TicketCategory" ADD COLUMN     "bookedCount" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "capacity" SET DEFAULT 0;
