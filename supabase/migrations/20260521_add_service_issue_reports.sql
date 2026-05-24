-- Create service_issue_reports table for attaching issue reports to services
CREATE TABLE IF NOT EXISTS public.service_issue_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  space_id UUID REFERENCES public.checklist_spaces(id) ON DELETE SET NULL,
  comment TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.service_issue_reports ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Authenticated can read issue reports" ON public.service_issue_reports;
CREATE POLICY "Authenticated can read issue reports" ON public.service_issue_reports
  FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can insert their own issue reports" ON public.service_issue_reports;
CREATE POLICY "Users can insert their own issue reports" ON public.service_issue_reports
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.services WHERE id = service_id AND user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );

DROP POLICY IF EXISTS "Users can delete their own issue reports" ON public.service_issue_reports;
CREATE POLICY "Users can delete their own issue reports" ON public.service_issue_reports
  FOR DELETE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.services WHERE id = service_id AND user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin'::app_role)
  );

-- Create storage bucket for issue photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('issue-photos', 'issue-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS policies for issue-photos bucket
DROP POLICY IF EXISTS "Authenticated can upload issue photos" ON storage.objects;
CREATE POLICY "Authenticated can upload issue photos"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'issue-photos');

DROP POLICY IF EXISTS "Anyone can view issue photos" ON storage.objects;
CREATE POLICY "Anyone can view issue photos"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'issue-photos');

DROP POLICY IF EXISTS "Owners can delete their issue photos" ON storage.objects;
CREATE POLICY "Owners can delete their issue photos"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'issue-photos' AND auth.uid() = owner);
