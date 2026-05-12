-- CreateEnum
CREATE TYPE "BastStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'REVISION', 'APPROVED', 'SIGNED', 'COMPLETED');

-- CreateTable
CREATE TABLE "basts" (
    "id" TEXT NOT NULL,
    "bast_number" TEXT NOT NULL,
    "work_order_id" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "status" "BastStatus" NOT NULL DEFAULT 'DRAFT',
    "installation_date" DATE,
    "service_start_date" DATE,
    "package_id" TEXT,
    "device_brand" VARCHAR(100),
    "device_model" VARCHAR(100),
    "device_serial" VARCHAR(100),
    "ip_address" VARCHAR(50),
    "test_result_notes" TEXT,
    "speed_test_down" DECIMAL(10,2),
    "speed_test_up" DECIMAL(10,2),
    "customer_signature_at" TIMESTAMP(3),
    "company_signature_by_id" TEXT,
    "company_signature_at" TIMESTAMP(3),
    "approved_by_id" TEXT,
    "approved_at" TIMESTAMP(3),
    "document_id" TEXT,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "basts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "basts_bast_number_key" ON "basts"("bast_number");

-- CreateIndex
CREATE UNIQUE INDEX "basts_document_id_key" ON "basts"("document_id");

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_work_order_id_fkey" FOREIGN KEY ("work_order_id") REFERENCES "work_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "service_packages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_company_signature_by_id_fkey" FOREIGN KEY ("company_signature_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "basts" ADD CONSTRAINT "basts_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
