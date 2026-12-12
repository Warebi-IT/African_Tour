-- Tableau de bord de pilotage : suivi des inscriptions et messages de contact.
-- À exécuter après 20261220000001_registrations.sql

-- 1. Suivi des inscriptions
ALTER TABLE public.registrations
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'nouveau'
    CHECK (status IN ('nouveau', 'contacte', 'confirme', 'annule')),
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'contact'
    CHECK (source IN ('contact', 'voyage')),
  ADD COLUMN IF NOT EXISTS allergies TEXT,
  ADD COLUMN IF NOT EXISTS engagement TEXT,
  ADD COLUMN IF NOT EXISTS assurance TEXT,
  ADD COLUMN IF NOT EXISTS autre TEXT,
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS email_sent BOOLEAN NOT NULL DEFAULT false;

-- Les inscriptions passent désormais uniquement par la fonction "submit-form"
DROP POLICY IF EXISTS "Anyone can register" ON public.registrations;

-- 2. Messages du formulaire "Nous contacter"
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prenom TEXT NOT NULL CHECK (char_length(prenom) BETWEEN 1 AND 100),
  nom TEXT NOT NULL CHECK (char_length(nom) BETWEEN 1 AND 100),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 3 AND 200),
  destination TEXT,
  message TEXT CHECK (char_length(message) <= 5000),
  status TEXT NOT NULL DEFAULT 'nouveau'
    CHECK (status IN ('nouveau', 'traite', 'archive')),
  email_sent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage contact messages" ON public.contact_messages;
CREATE POLICY "Admins can manage contact messages"
ON public.contact_messages
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
