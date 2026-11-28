# Cloud backup setup (Supabase)

1. Make a free account at https://supabase.com and create a project (any name, any region close to you).
2. In the project, open **SQL Editor → New query**, paste everything below, and press **Run**.
3. Optional but easiest: **Authentication → Sign In / Providers → Email**, switch off **Confirm email**.
4. Open **Project Settings → API Keys**. Copy the **publishable** key (starts with `sb_publishable_`). Never use the **secret** key in the app. The **Project URL** is under **Project Settings → Data API** (it looks like `https://xxxx.supabase.co`). Older projects show an **anon public** key instead, which works the same way.
5. In the app: Settings (gear on Home) → Cloud backup → paste both → Connect → Create account → Sign in.

The publishable key is safe to put in the app: the rules below only let each signed-in person read and write their own folder.

```sql
-- private bucket for closet backups
insert into storage.buckets (id, name, public)
values ('closet', 'closet', false)
on conflict (id) do nothing;

-- each signed-in user can only touch files in the folder named after their user id
create policy "closet read own" on storage.objects for select to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet update own" on storage.objects for update to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "closet delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'closet' and (storage.foldername(name))[1] = auth.uid()::text);
```
