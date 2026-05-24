-- Strategy purchases appear in unit_topups ledger with payment_method = STRATEGY.
DO $$ BEGIN
  ALTER TYPE topup_payment_method ADD VALUE 'STRATEGY';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
