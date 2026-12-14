grant delete on table public.customer_reviews to authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'customer_reviews'
      and policyname = 'Admins can delete customer reviews'
  ) then
    create policy "Admins can delete customer reviews"
      on public.customer_reviews
      for delete
      to authenticated
      using ((select public.is_admin()));
  end if;
end
$$;
