-- CreateEnum
CREATE TYPE "AdPlacement" AS ENUM ('BANNER', 'SIDEBAR', 'POPUP');

-- CreateTable
CREATE TABLE "advertisements" (
    "id" TEXT NOT NULL,
    "placement_type" "AdPlacement" NOT NULL,
    "asset_url" TEXT NOT NULL,
    "target_redirect_url" TEXT NOT NULL,
    "schedule_start" TIMESTAMP(3) NOT NULL,
    "schedule_end" TIMESTAMP(3) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "telemetry" JSONB NOT NULL DEFAULT '{"impressions":0,"clicks":0}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "advertisements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "advertisements_placement_type_is_active_idx" ON "advertisements"("placement_type", "is_active");
