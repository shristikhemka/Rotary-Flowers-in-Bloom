# Flowers in Bloom: setup

## 1. Supabase
1. New project, region Mumbai.
2. SQL Editor: paste all of setup.sql and Run.
3. Table Editor > players > Insert > Import data from CSV. Use exactly two column headings: name,club
   (delete the Sr No column; change row 189 to Deepak Dokania).
4. From Project Settings, copy the Project URL and the secret (service_role) key.

## 2. GitHub
New PRIVATE repository. Upload the contents of this folder (keep the api and public folders).

## 3. Vercel
Import the repository (framework: Other). Add these Environment Variables, then Deploy:
- SUPABASE_URL
- SUPABASE_SECRET_KEY (never put this in the code or share it)
- EVENT_CODE (what players type, e.g. ALOHA)
- APP_SECRET (any long random text; do not change it once people have logged in)
- TEST_MODE = true (while testing; delete it and redeploy before the event)

## Organiser tasks (in Supabase, for now)
- Results: Table Editor views most_met, leaderboard, club_mixing (export as CSV).
- Photos: Storage > selfies.
- Reset a PIN: in players, set that row's pin to NULL and fails to 0.
- Before the event: clear test data with: delete from meets; update players set pin=null, fails=0, grid=null;
  and empty the selfies bucket.
