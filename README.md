# Movie Watchlist

A personal movie watchlist app built with React, Supabase, and the TMDB API.

## Features

- Email/password authentication
- Search movies via the TMDB API with poster, title, and overview
- Save movies to a personal watchlist stored in Supabase
- Write and save reviews for watchlisted movies
- Persists active tab and search query across page reloads

## Tech Stack

- **Frontend** — React + Vite
- **Database & Auth** — Supabase
- **Movie Data** — TMDB API
- **Deployment** — Netlify

## Running Locally

1. Clone the repo and install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the project root:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_TMDB_API_KEY=your_tmdb_api_key
```

3. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Database Setup

Run the following SQL in your Supabase SQL Editor:

```sql
create table watchlist (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  movie_id integer not null,
  title text not null,
  poster_path text,
  overview text,
  release_date text,
  review text,
  created_at timestamptz default now(),
  unique(user_id, movie_id)
);

alter table watchlist enable row level security;

create policy "Users can view their own watchlist"
  on watchlist for select using (auth.uid() = user_id);

create policy "Users can add to their watchlist"
  on watchlist for insert with check (auth.uid() = user_id);

create policy "Users can update their own watchlist"
  on watchlist for update using (auth.uid() = user_id);

create policy "Users can remove from their watchlist"
  on watchlist for delete using (auth.uid() = user_id);
```

## Build

```bash
npm run build
```
