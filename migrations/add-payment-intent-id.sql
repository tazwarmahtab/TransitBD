-- Add payment_intent_id column to transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS payment_intent_id TEXT;

-- Add updated_at column to transactions table
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP;