BEGIN;

-- Finance UI lifecycle fields that are present in the Angular model but not in db_backup.
ALTER TABLE IF EXISTS fee_structures
  ADD COLUMN IF NOT EXISTS status text DEFAULT 'DRAFT',
  ADD COLUMN IF NOT EXISTS "structureType" text DEFAULT 'ANNUAL',
  ADD COLUMN IF NOT EXISTS "effectiveFrom" date,
  ADD COLUMN IF NOT EXISTS installments jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "lateFeeRule" jsonb,
  ADD COLUMN IF NOT EXISTS concessions jsonb,
  ADD COLUMN IF NOT EXISTS "usedForDemand" boolean DEFAULT false;

-- Durable finance settings for fee heads, payment modes, receipt templates, and similar screens.
CREATE TABLE IF NOT EXISTS finance_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid,
  setting_key text NOT NULL,
  setting_value jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, setting_key)
);

-- Bank statement transactions imported during reconciliation.
CREATE TABLE IF NOT EXISTS bank_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id uuid REFERENCES reconciliations(id) ON DELETE CASCADE,
  bank_name text,
  transaction_date date NOT NULL,
  narration text,
  amount numeric(12,2) NOT NULL DEFAULT 0,
  reference_no text,
  matched boolean NOT NULL DEFAULT false,
  exception_reason text,
  imported_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS reconciliation_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reconciliation_id uuid REFERENCES reconciliations(id) ON DELETE CASCADE,
  bank_transaction_id uuid REFERENCES bank_transactions(id) ON DELETE CASCADE,
  payment_id uuid REFERENCES payments(id),
  receipt_no text,
  confidence_score numeric(5,2),
  matched_by uuid,
  matched_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fee_demands_student_year ON fee_demands ("studentId", "academicYear");
CREATE INDEX IF NOT EXISTS idx_fee_demands_status ON fee_demands (status);
CREATE INDEX IF NOT EXISTS idx_payments_tenant_created ON payments (tenant_id, created_at);
CREATE INDEX IF NOT EXISTS idx_refunds_status ON refund_requests (status);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciliation ON bank_transactions (reconciliation_id);

COMMIT;
