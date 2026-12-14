# Supabase project state and migration recovery

This repository is connected to Supabase project `ncpuhzhitamycnfsvosh`.

## Current production state

The production database reports 46 applied migration records. The repository currently contains only these SQL migration files:

- `20261214061000_admin_delete_customer_reviews.sql`
- `20261214074502_split_public_and_authenticated_exchange_rate_policies.sql`

The first file's timestamp does **not** match the live migration history entry `20261214045826_admin_delete_customer_reviews`. The second file matches the live entry `20261214074502_split_public_and_authenticated_exchange_rate_policies`.

The earlier production migrations (including the 2026-12-12 and 2026-12-13 changes) are not present as SQL files in this repository. Supabase's migration history API returns their version/name metadata, not their original SQL source. Recreating migration files from names or from the current schema would risk inventing historical SQL and could cause destructive or duplicate changes on another database.

## Safe recovery status

- The current public/private schema types are generated from the live database in `src/types/database.types.ts`.
- All four deployed Edge Function sources are tracked under `supabase/functions/`.
- JWT verification settings are tracked in `supabase/config.toml`.
- The latest production database state must be treated as the source of truth until the missing historical SQL migrations are recovered from their original source or a reviewed baseline is created for a fresh environment.

## Before using migrations on another environment

1. Do not run a guessed or reconstructed version of the missing historical migrations against production.
2. Recover the original SQL from the original authoring workspace/backups if available.
3. Otherwise create and review a fresh-environment baseline from the live schema, policies, functions, triggers, storage configuration, and required seed data.
4. Validate that baseline on an empty disposable Supabase project before using it elsewhere.

This file documents a known migration-history gap; it does not claim that the full historical migration archive has been reconstructed.
