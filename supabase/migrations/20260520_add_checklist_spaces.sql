-- Create checklist_spaces table
CREATE TABLE IF NOT EXISTS public.checklist_spaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  checklist_id UUID NOT NULL REFERENCES public.checklists(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.checklist_spaces ENABLE ROW LEVEL SECURITY;

-- Add columns to checklist_items
ALTER TABLE public.checklist_items ADD COLUMN IF NOT EXISTS space_id UUID REFERENCES public.checklist_spaces(id) ON DELETE CASCADE;
ALTER TABLE public.checklist_items ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'checkbox';

-- RLS policies for checklist_spaces
DROP POLICY IF EXISTS "Authenticated can read checklist spaces" ON public.checklist_spaces;
CREATE POLICY "Authenticated can read checklist spaces" ON public.checklist_spaces
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Admins can manage checklist spaces" ON public.checklist_spaces;
CREATE POLICY "Admins can manage checklist spaces" ON public.checklist_spaces
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));
