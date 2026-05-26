# Magic HQ

Private magician command center for Wishlist, My Tricks, Set Lists, Bookings, Revenue, Expenses, Ideas, Scripts, Resources, Notes / Apple Pencil, Lectures, Custom Pages, and Settings.

## Important upload note

This ZIP avoids the iPad/GitHub folder problem. Upload every file at the repo top level:

- `index.html`
- `README.md`
- `supabase-setup.sql`
- `product-info.js`
- `package.json`
- `build.js`
- `vercel.json`

Do **not** create an `api` folder manually. During Vercel deploy, `build.js` creates `api/product-info.js` automatically.

## Vercel settings

Use:

- Framework Preset: Other
- Install Command: blank or default
- Build Command: `npm run build`
- Output Directory: blank

After deploy, test:

`https://your-site.vercel.app/api/product-info`

It should say the Magic HQ product autofill endpoint is live.

## Supabase

Run `supabase-setup.sql` in Supabase SQL Editor, then add your Project URL, public anon/publishable key, and vault name in Magic HQ Settings.
