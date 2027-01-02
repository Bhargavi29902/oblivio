
-- ==========================================
-- OBLIVIO: INITIAL DATABASE SCHEMA
-- Migration: 001_initial_schema.sql
-- ==========================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. USER PROFILES
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. WEBSITES
CREATE TABLE public.websites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    domain TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, domain),
    UNIQUE (id, user_id)
);

-- 3. SCANS
CREATE TABLE public.scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    website_id UUID,
    page_url TEXT NOT NULL,
    page_title TEXT,
    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (id, user_id),

    FOREIGN KEY (website_id, user_id)
        REFERENCES public.websites(id, user_id)
        ON DELETE SET NULL (website_id)
);

-- 4. COMMITMENTS
CREATE TABLE public.commitments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    scan_id UUID,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN (
        'subscription',
        'free_trial',
        'warranty',
        'return_policy',
        'privacy_policy',
        'service_agreement',
        'other'
    )),
    description TEXT,
    confidence NUMERIC(5,2)
        CHECK (confidence >= 0 AND confidence <= 100),
    status TEXT NOT NULL DEFAULT 'pending_review'
        CHECK (status IN ('pending_review', 'active', 'archived', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Required for the composite foreign key in deadlines
    UNIQUE (id, user_id),

    FOREIGN KEY (scan_id, user_id)
        REFERENCES public.scans(id, user_id)
        ON DELETE SET NULL (scan_id)
);

-- 5. EVIDENCE
CREATE TABLE public.evidence (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commitment_id UUID NOT NULL
        REFERENCES public.commitments(id) ON DELETE CASCADE,
    source_url TEXT NOT NULL,
    quoted_text TEXT NOT NULL,
    source_section TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. DEADLINES
CREATE TABLE public.deadlines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    commitment_id UUID NOT NULL,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    due_at TIMESTAMPTZ NOT NULL,
    reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    FOREIGN KEY (commitment_id, user_id)
        REFERENCES public.commitments(id, user_id)
        ON DELETE CASCADE
);

-- INDEXES
CREATE INDEX idx_websites_user_id
ON public.websites(user_id);

CREATE INDEX idx_scans_user_id
ON public.scans(user_id);

CREATE INDEX idx_commitments_user_id
ON public.commitments(user_id);

CREATE INDEX idx_evidence_commitment_id
ON public.evidence(commitment_id);

CREATE INDEX idx_deadlines_user_id
ON public.deadlines(user_id);

CREATE INDEX idx_deadlines_due_at
ON public.deadlines(due_at);

-- AUTOMATIC UPDATED_AT
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER commitments_updated_at
BEFORE UPDATE ON public.commitments
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- AUTOMATIC PROFILE CREATION
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name)
    VALUES (
        NEW.id,
        NEW.raw_user_meta_data ->> 'full_name'
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deadlines ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "Users can view own profile"
ON public.profiles
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = id);

CREATE POLICY "Users can update own profile"
ON public.profiles
FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);

-- WEBSITES
CREATE POLICY "Users can manage own websites"
ON public.websites
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- SCANS
CREATE POLICY "Users can manage own scans"
ON public.scans
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- COMMITMENTS
CREATE POLICY "Users can manage own commitments"
ON public.commitments
FOR ALL TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

-- EVIDENCE
CREATE POLICY "Users can access own evidence"
ON public.evidence
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.commitments c
        WHERE c.id = evidence.commitment_id
          AND c.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.commitments c
        WHERE c.id = evidence.commitment_id
          AND c.user_id = (SELECT auth.uid())
    )
);

-- DEADLINES
CREATE POLICY "Users can manage own deadlines"
ON public.deadlines
FOR ALL TO authenticated
USING (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1
        FROM public.commitments c
        WHERE c.id = deadlines.commitment_id
          AND c.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    (SELECT auth.uid()) = user_id
    AND EXISTS (
        SELECT 1
        FROM public.commitments c
        WHERE c.id = deadlines.commitment_id
          AND c.user_id = (SELECT auth.uid())
    )
);
