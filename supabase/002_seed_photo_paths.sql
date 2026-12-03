-- Move the six seed photos from seed/ to recipes/ in R2. Run once in the Supabase SQL editor.
update public.recipes
set photo_url = replace(photo_url, '/seed/', '/recipes/')
where can_delete = false and photo_url like '%/seed/%';
