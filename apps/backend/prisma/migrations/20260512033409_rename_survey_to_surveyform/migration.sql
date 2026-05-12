/*
  Warnings:

  - You are about to drop the `surveys` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "surveys" DROP CONSTRAINT "surveys_customer_id_fkey";

-- DropForeignKey
ALTER TABLE "surveys" DROP CONSTRAINT "surveys_opportunity_id_fkey";

-- DropForeignKey
ALTER TABLE "surveys" DROP CONSTRAINT "surveys_surveyor_id_fkey";

-- DropTable
DROP TABLE "surveys";

-- CreateTable
CREATE TABLE "survey_forms" (
    "id" TEXT NOT NULL,
    "survey_number" TEXT NOT NULL,
    "opportunity_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "surveyor_id" TEXT NOT NULL,
    "scheduled_date" DATE,
    "actual_date" DATE,
    "status" "SurveyStatus" NOT NULL DEFAULT 'SCHEDULED',
    "location_address" TEXT,
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "building_type" VARCHAR(100),
    "floor_level" INTEGER,
    "distance_to_pop" DECIMAL(10,2),
    "power_availability" BOOLEAN,
    "cable_route_notes" TEXT,
    "feasibility" "FeasibilityStatus" NOT NULL DEFAULT 'CONDITIONAL',
    "technical_notes" TEXT,
    "reviewer_notes" TEXT,
    "reviewed_by_id" TEXT,
    "reviewed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "survey_forms_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "survey_forms_survey_number_key" ON "survey_forms"("survey_number");

-- AddForeignKey
ALTER TABLE "survey_forms" ADD CONSTRAINT "survey_forms_opportunity_id_fkey" FOREIGN KEY ("opportunity_id") REFERENCES "opportunities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_forms" ADD CONSTRAINT "survey_forms_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_forms" ADD CONSTRAINT "survey_forms_surveyor_id_fkey" FOREIGN KEY ("surveyor_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survey_forms" ADD CONSTRAINT "survey_forms_reviewed_by_id_fkey" FOREIGN KEY ("reviewed_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
