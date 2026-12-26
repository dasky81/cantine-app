CREATE FUNCTION public.approve_winery_claim(claim_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
  claim public.rivendicazioni%ROWTYPE;
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can approve a winery claim' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO claim
  FROM public.rivendicazioni
  WHERE id = claim_id
  FOR UPDATE;

  IF NOT FOUND OR claim.status <> 'pending' THEN
    RETURN;
  END IF;

  UPDATE public.cantine
  SET owner_id = claim.user_id, verified = true
  WHERE id = claim.cantina_id AND (owner_id IS NULL OR owner_id = claim.user_id);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'This winery already has a different owner' USING ERRCODE = '23505';
  END IF;

  UPDATE public.profiles
  SET role = 'cantina_owner'
  WHERE id = claim.user_id AND role = 'user';

  UPDATE public.rivendicazioni
  SET status = 'approved'
  WHERE id = claim.id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.approve_winery_claim(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_winery_claim(uuid) TO authenticated;
