-- Create KV store table for edge function
CREATE TABLE IF NOT EXISTS kv_store_fa0e873c (
  key TEXT NOT NULL PRIMARY KEY,
  value JSONB NOT NULL
);

-- Note: No RLS policies are needed because the edge function uses the service role key
