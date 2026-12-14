drop policy if exists "Read active exchange rates or all as admin" on public.exchange_rates;

create policy "Public can read active exchange rates"
on public.exchange_rates
for select
to anon
using (is_active = true);

create policy "Authenticated can read active exchange rates and admins all"
on public.exchange_rates
for select
to authenticated
using (is_active = true or (select public.is_admin()));
