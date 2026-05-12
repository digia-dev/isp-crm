-- CreateEnum
CREATE TYPE "ServiceType" AS ENUM ('FIBER', 'WIRELESS', 'DEDICATED', 'SHARED');

-- CreateEnum
CREATE TYPE "OpportunityStage" AS ENUM ('NEW', 'QUALIFYING', 'PRESALES', 'QUOTED', 'CONFIRMED', 'SUBSCRIBED', 'LOST');

-- CreateTable
CREATE TABLE "service_packages" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "type" "ServiceType" NOT NULL,
    "bandwidth_down" INTEGER NOT NULL,
    "bandwidth_up" INTEGER NOT NULL,
    "monthly_fee" DECIMAL(15,2) NOT NULL,
    "setup_fee" DECIMAL(15,2) NOT NULL,
    "contract_period_months" INTEGER NOT NULL DEFAULT 12,
    "sla_uptime" DECIMAL(5,2) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "opportunities" (
    "id" TEXT NOT NULL,
    "opportunity_number" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "stage" "OpportunityStage" NOT NULL DEFAULT 'NEW',
    "package_id" TEXT,
    "estimated_value" DECIMAL(15,2) NOT NULL,
    "probability" INTEGER NOT NULL DEFAULT 0,
    "close_date_target" DATE,
    "source" VARCHAR(100),
    "sales_id" TEXT NOT NULL,
    "loss_reason" TEXT,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "opportunities_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "opportunities_opportunity_number_key" ON "opportunities"("opportunity_number");

-- AddForeignKey
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "opportunities" ADD CONSTRAINT "opportunities_sales_id_fkey" FOREIGN KEY ("sales_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
