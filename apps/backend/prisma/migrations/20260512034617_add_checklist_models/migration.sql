-- CreateTable
CREATE TABLE "work_order_checklist_templates" (
    "id" TEXT NOT NULL,
    "work_type" "WorkOrderType" NOT NULL,
    "item_name" VARCHAR(300) NOT NULL,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_order_checklist_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "work_order_checklists" (
    "id" TEXT NOT NULL,
    "work_order_id" TEXT NOT NULL,
    "item_name" VARCHAR(300) NOT NULL,
    "is_checked" BOOLEAN NOT NULL DEFAULT false,
    "is_required" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "work_order_checklists_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "work_order_checklists" ADD CONSTRAINT "work_order_checklists_work_order_id_fkey" FOREIGN KEY ("work_order_id") REFERENCES "work_orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
