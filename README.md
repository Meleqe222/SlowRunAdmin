# SlowRun Admin (CMS for Mameve public site)

A lightweight **admin dashboard** for a public website (**Mameve**).  
Admins edit content in **slowAdmin**; the public site **mameve** reads it.  
Backend is handled by **Supabase** (Postgres, Auth, Storage).

> Live demo / screenshots: _(add links or images here)_

---

##  Features

- Update **hero image** (front page main photo)
- Edit **contact block** (title, email, address, textarea hint)
- Choose **map image** (PNG/JPG) or **Google Maps iframe** as fallback
- Position the **floating map info card** (top-left / top-right / bottom-left / bottom-right)
- Manage messages from the public site (list, mark read/unread, delete)
- Supabase **Storage** for image hosting and **RLS** for secure updates

---

## Tech Stack

- **React + Vite**
- **Serverless backend with Supabase** (Postgres, Auth, Storage) — no custom server code
- Vanilla CSS (no framework lock-in)

---

## Architecture

Two React apps share one Supabase backend:

- **slowAdmin** – admin/editor (updates content)
- **mameve** – public client (reads content)

**Table `site_settings`** (single row: `id=1`) stores editable content:
- `hero_image_url`
- `contact_title`, `contact_address`, `contact_email`, `phone` (used as the textarea hint)
- `map_image_url` (screenshot photo)
- `map_iframe_src` (fallback)
- `map_overlay_pos` (`tl|tr|bl|br`)

**Table `contact`** stores messages from the public site:
- `id, created_at, name, email, location, message, is_read`

**Storage bucket `site`** for images (hero + map). Public read, admin write.

---

##  Database (SQL)

```sql
-- Content document (single row with id=1)
create table if not exists public.site_settings (
  id int primary key default 1,
  hero_image_url text,
  contact_title text,
  contact_address text,
  contact_email text,
  phone text, -- used as the textarea hint in the form
  map_image_url text,
  map_iframe_src text,
  map_overlay_pos text check (map_overlay_pos in ('tl','tr','bl','br')) default 'tl'
);

-- Public messages
create table if not exists public.contact (
  id bigserial primary key,
  created_at timestamptz default now(),
  name text,
  email text,
  location text,
  message text,
  is_read boolean default false
);
