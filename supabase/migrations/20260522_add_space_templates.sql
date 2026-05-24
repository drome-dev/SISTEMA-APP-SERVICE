-- Create space_templates table for pre-configured spaces
CREATE TABLE IF NOT EXISTS public.space_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.space_templates DISABLE ROW LEVEL SECURITY;
