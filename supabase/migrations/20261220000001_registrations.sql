-- Inscriptions aux voyages (formulaire "Inscription" de la page Contact)
CREATE TABLE IF NOT EXISTS public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trip_id UUID REFERENCES public.trips(id) ON DELETE SET NULL,
  trip_name TEXT NOT NULL,
  nom TEXT NOT NULL CHECK (char_length(nom) BETWEEN 1 AND 100),
  prenom TEXT NOT NULL CHECK (char_length(prenom) BETWEEN 1 AND 100),
  email TEXT NOT NULL CHECK (char_length(email) BETWEEN 3 AND 200),
  telephone TEXT NOT NULL CHECK (char_length(telephone) BETWEEN 5 AND 40),
  age INTEGER NOT NULL CHECK (age BETWEEN 1 AND 120),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Tout visiteur peut s'inscrire (insertion seulement)
CREATE POLICY "Anyone can register"
ON public.registrations
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Seuls les admins peuvent lire / modifier / supprimer les inscriptions
CREATE POLICY "Admins can read registrations"
ON public.registrations
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update registrations"
ON public.registrations
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete registrations"
ON public.registrations
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
