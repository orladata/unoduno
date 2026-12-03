-- Clerk owns authentication. Supabase owns data only.
-- Clerk user ids look like "user_2abc..." (not UUIDs) and do not exist in auth.users,
-- so the Supabase Auth coupling is removed from the schema.
-- Order matters: policies and foreign keys must be dropped before the column types change.

-- 1. Supabase Auth trigger that created profiles (the Clerk webhook creates them now)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- 2. Policies based on auth.uid(). All access goes through server code with the service role.
DROP POLICY IF EXISTS "Users can view their own profiles" ON public.profiles;
DROP POLICY IF EXISTS "Allow users to update their own profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Usuários podem ver seus próprios vídeos" ON public.processed_videos;

-- 3. Foreign keys tying ids to auth.users and profiles
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_id_fkey;
ALTER TABLE public.transactions DROP CONSTRAINT IF EXISTS transactions_user_id_fkey;
ALTER TABLE public.processed_videos DROP CONSTRAINT IF EXISTS processed_videos_user_id_fkey;

-- 4. Clerk ids are text
ALTER TABLE public.profiles ALTER COLUMN id TYPE TEXT USING id::text;
ALTER TABLE public.transactions ALTER COLUMN user_id TYPE TEXT USING user_id::text;
ALTER TABLE public.processed_videos ALTER COLUMN user_id TYPE TEXT USING user_id::text;

-- 5. Keep the transactions -> profiles relation
ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;

-- 6. Credit RPCs accept Clerk ids
DROP FUNCTION IF EXISTS public.increment_credits(UUID, INTEGER);
DROP FUNCTION IF EXISTS public.decrement_credits(UUID, INTEGER);

CREATE OR REPLACE FUNCTION public.increment_credits(
    target_user_id TEXT,
    amount_cents INTEGER
)
RETURNS VOID AS $$
BEGIN
    UPDATE public.profiles
    SET credit_balance = COALESCE(credit_balance, 0) + amount_cents
    WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.decrement_credits(
    target_user_id TEXT,
    amount_cents INTEGER
)
RETURNS BOOLEAN AS $$
DECLARE
    current_balance INTEGER;
BEGIN
    SELECT COALESCE(credit_balance, 0) INTO current_balance
    FROM public.profiles
    WHERE id = target_user_id
    FOR UPDATE;

    IF current_balance >= amount_cents THEN
        UPDATE public.profiles
        SET credit_balance = credit_balance - amount_cents
        WHERE id = target_user_id;
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
