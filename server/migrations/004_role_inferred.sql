-- True when the role was judged from the description rather than stated in the title.
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS role_inferred BOOLEAN NOT NULL DEFAULT false;
