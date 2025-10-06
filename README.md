## Next Toppers (Edulearning 2.0)

Lightweight, single-file SPA (HTML/CSS/JS) for student learning and an admin dashboard. Works offline with localStorage.

### Run
- Open `index.html` in any modern browser (Chrome/Edge/Firefox). No install needed.

### Admin Login
- Click the key icon (top-right) → enter code `26127`.
- Session persists locally until you close/clear storage.

### Features
- Home: Choose Batch, see Subjects, counts (videos/notes/DPP), and Live status.
- Courses: Lectures/Notes tabs. Lectures open video links. Notes download PDFs.
- Settings (User): Buttons for Telegram, WhatsApp, Instagram, Discord, YouTube, Other Apps, Donate, Changelog.
- Admin Dashboard: Cards overview and sections for Batches, Subjects, Lectures, Notes, Live Classes, Settings.
- CRUD: Add/Edit/Delete items. Changes reflect instantly in the user views.
- Social Links: Admin → Settings to set Telegram/WhatsApp/Instagram/Discord/YouTube/Other Apps.

### Data & Persistence
- Data is stored in `localStorage` key `nextToppers:data:v1`.
- Session is stored in `localStorage` key `nextToppers:session:v1`.
- Default demo content: one batch, example subjects.

### Design
- Primary: Violet `#6C63FF`, Accent: Yellow `#FFD400`, Live: Red `#FF4444`.
- Rounded cards (radius 16px), soft shadows, mobile-first.

### Notes
- To reset the app: open DevTools → Application → Local Storage → clear `nextToppers:*` keys, then reload.
- For production with multiple admins/users, back this with a real backend and auth; this demo is single-device only.


