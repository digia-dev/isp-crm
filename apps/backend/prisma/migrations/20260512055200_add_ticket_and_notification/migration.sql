-- ─────────────────────────────────────────────────────────────────────────────
-- Migration: add_ticket_sla_notification
-- Covers T-061 (Ticket), T-065 (SlaRule), T-068 (Notification), T-072 (UserNotificationPreference)
-- ─────────────────────────────────────────────────────────────────────────────

-- CreateEnum: TicketPriority
DO $$ BEGIN
  CREATE TYPE "TicketPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- CreateEnum: TicketStatus
DO $$ BEGIN
  CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'ESCALATED', 'PENDING_CUSTOMER', 'RESOLVED', 'CLOSED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- CreateEnum: TicketCategory
DO $$ BEGIN
  CREATE TYPE "TicketCategory" AS ENUM ('BILLING', 'TECHNICAL', 'COMPLAINT', 'GENERAL', 'SERVICE_REQUEST');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- CreateEnum: NotificationType
DO $$ BEGIN
  CREATE TYPE "NotificationType" AS ENUM ('IN_APP', 'EMAIL', 'WHATSAPP', 'SYSTEM');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- CreateEnum: NotificationStatus
DO $$ BEGIN
  CREATE TYPE "NotificationStatus" AS ENUM ('UNREAD', 'READ', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- ── SlaRule ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "sla_rules" (
    "id" TEXT NOT NULL,
    "priority" "TicketPriority" NOT NULL,
    "response_time_minutes" INTEGER NOT NULL,
    "resolution_time_minutes" INTEGER NOT NULL,
    "description" VARCHAR(300),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "sla_rules_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "sla_rules_priority_key" ON "sla_rules"("priority");

-- ── Ticket ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "tickets" (
    "id" TEXT NOT NULL,
    "ticket_number" TEXT NOT NULL,
    "customer_id" TEXT NOT NULL,
    "subject" VARCHAR(300) NOT NULL,
    "description" TEXT NOT NULL,
    "category" "TicketCategory" NOT NULL DEFAULT 'GENERAL',
    "priority" "TicketPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "sla_rule_id" TEXT,
    "response_due_at" TIMESTAMP(3),
    "resolution_due_at" TIMESTAMP(3),
    "responded_at" TIMESTAMP(3),
    "response_breached" BOOLEAN NOT NULL DEFAULT false,
    "resolution_breached" BOOLEAN NOT NULL DEFAULT false,
    "alerts_sent" JSONB NOT NULL DEFAULT '[]',
    "assigned_to_id" TEXT,
    "escalated_to_id" TEXT,
    "escalated_at" TIMESTAMP(3),
    "escalation_reason" TEXT,
    "resolved_at" TIMESTAMP(3),
    "closed_at" TIMESTAMP(3),
    "resolution_notes" TEXT,
    "created_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "tickets_ticket_number_key" ON "tickets"("ticket_number");
CREATE INDEX IF NOT EXISTS "tickets_status_idx" ON "tickets"("status");
CREATE INDEX IF NOT EXISTS "tickets_priority_idx" ON "tickets"("priority");
CREATE INDEX IF NOT EXISTS "tickets_customer_id_idx" ON "tickets"("customer_id");

ALTER TABLE "tickets"
    ADD CONSTRAINT "tickets_customer_id_fkey"
    FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "tickets" VALIDATE CONSTRAINT "tickets_customer_id_fkey";

ALTER TABLE "tickets"
    ADD CONSTRAINT "tickets_sla_rule_id_fkey"
    FOREIGN KEY ("sla_rule_id") REFERENCES "sla_rules"("id") ON DELETE SET NULL ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "tickets" VALIDATE CONSTRAINT "tickets_sla_rule_id_fkey";

ALTER TABLE "tickets"
    ADD CONSTRAINT "tickets_assigned_to_id_fkey"
    FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "tickets" VALIDATE CONSTRAINT "tickets_assigned_to_id_fkey";

ALTER TABLE "tickets"
    ADD CONSTRAINT "tickets_escalated_to_id_fkey"
    FOREIGN KEY ("escalated_to_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "tickets" VALIDATE CONSTRAINT "tickets_escalated_to_id_fkey";

ALTER TABLE "tickets"
    ADD CONSTRAINT "tickets_created_by_id_fkey"
    FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "tickets" VALIDATE CONSTRAINT "tickets_created_by_id_fkey";

-- ── TicketComment ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "ticket_comments" (
    "id" TEXT NOT NULL,
    "ticket_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_internal" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ticket_comments_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "ticket_comments"
    ADD CONSTRAINT "ticket_comments_ticket_id_fkey"
    FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "ticket_comments" VALIDATE CONSTRAINT "ticket_comments_ticket_id_fkey";

-- ── Notification (T-068) ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "notifications" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL DEFAULT 'IN_APP',
    "event_type" VARCHAR(100) NOT NULL,
    "title" VARCHAR(300) NOT NULL,
    "message" TEXT NOT NULL,
    "payload" JSONB,
    "status" "NotificationStatus" NOT NULL DEFAULT 'UNREAD',
    "is_read" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMP(3),
    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "notifications_user_id_idx" ON "notifications"("user_id");
CREATE INDEX IF NOT EXISTS "notifications_status_idx" ON "notifications"("status");

ALTER TABLE "notifications"
    ADD CONSTRAINT "notifications_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "notifications" VALIDATE CONSTRAINT "notifications_user_id_fkey";

-- ── UserNotificationPreference (T-072) ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS "user_notification_preferences" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "event_type" VARCHAR(100) NOT NULL,
    "channel" "NotificationType" NOT NULL,
    "is_enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "user_notification_preferences_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "user_notification_preferences_user_id_event_type_channel_key"
    ON "user_notification_preferences"("user_id", "event_type", "channel");

ALTER TABLE "user_notification_preferences"
    ADD CONSTRAINT "user_notification_preferences_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE
    NOT VALID;

ALTER TABLE "user_notification_preferences" VALIDATE CONSTRAINT "user_notification_preferences_user_id_fkey";
