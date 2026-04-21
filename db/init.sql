-- ============================================================
-- Report Platform — init schema + seed data
-- ============================================================

-- Report runs (platform state)
CREATE TABLE report_runs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id   VARCHAR(100) NOT NULL,
  status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
  params      JSONB,
  file_id     VARCHAR(500),
  error       TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_report_runs_status    ON report_runs (status);
CREATE INDEX idx_report_runs_report_id ON report_runs (report_id);

-- ============================================================
-- Source data for "orders-summary" report
-- ============================================================

CREATE TABLE orders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer    VARCHAR(100) NOT NULL,
  product     VARCHAR(100) NOT NULL,
  amount      NUMERIC(10, 2) NOT NULL,
  status      VARCHAR(20) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO orders (customer, product, amount, status, created_at) VALUES
  ('Acme Corp',       'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '30 days'),
  ('Globex Inc',      'Plan Starter',   299.00, 'paid',    NOW() - INTERVAL '28 days'),
  ('Initech',         'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '25 days'),
  ('Umbrella Ltd',    'Plan Enterprise',4900.00, 'paid',   NOW() - INTERVAL '22 days'),
  ('Hooli',           'Plan Pro',      1200.00, 'pending', NOW() - INTERVAL '20 days'),
  ('Pied Piper',      'Plan Starter',   299.00, 'paid',    NOW() - INTERVAL '18 days'),
  ('Aviato',          'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '15 days'),
  ('Raviga Capital',  'Plan Enterprise',4900.00, 'failed', NOW() - INTERVAL '12 days'),
  ('Bachmanity',      'Plan Starter',   299.00, 'paid',    NOW() - INTERVAL '10 days'),
  ('End Frame',       'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '8 days'),
  ('Nucleus',         'Plan Starter',   299.00, 'pending', NOW() - INTERVAL '6 days'),
  ('Gavin Belson Inc','Plan Enterprise',4900.00, 'paid',   NOW() - INTERVAL '4 days'),
  ('Intersite',       'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '2 days'),
  ('Code/Rag',        'Plan Starter',   299.00, 'paid',    NOW() - INTERVAL '1 day'),
  ('Flutterbeam',     'Plan Pro',      1200.00, 'paid',    NOW() - INTERVAL '6 hours');
