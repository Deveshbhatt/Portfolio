# Devesh Kumar Bhatt: portfolio

A 3D portfolio website with a private admin panel. Everything on the site can be edited from the panel, without touching code.

| Folder | What it is | Where it runs |
| --- | --- | --- |
| `frontend/` | The website and the admin panel (React, Vite, Three.js) | Vercel |
| `backend/` | The API (Node, Express, MongoDB) | Render |
| `render.yaml` | Render's setup file, read automatically | Render |

The order for going live is **GitHub, then Render, then Vercel, then back to Render once** to connect the two.

---

## 1. Before you start

**Change the passwords that were shared in chat.** The MongoDB password and the Cloudinary secret were sent over WhatsApp, so treat them as public.

- MongoDB: Atlas > Database Access > Edit user > Edit password. Use letters and numbers only, because symbols break the connection address.
- Cloudinary: Settings > API Keys > create a new key, then delete the old one.

**Let Render reach the database.** Atlas > Network Access > Add IP Address > **Allow access from anywhere** (`0.0.0.0/0`). Render's free servers do not have a fixed address, so this is needed. The database password is what protects the data.

**Find the Cloudinary cloud name.** It is on the Cloudinary dashboard, next to the API key. Without it, images are stored in MongoDB, and everything still works.

---

## 2. Run it on your computer

You need [Node.js](https://nodejs.org) 20.19 or newer. `backend/.env` and `frontend/.env` are already filled in.

Terminal 1:

```
cd backend
npm install
npm run dev
```

Terminal 2:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

---

## 3. Put the code on GitHub

Create an empty **private** repository on GitHub, then run this inside the project folder:

```
git init
git add .
git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

> Do not use GitHub's "upload files" page. It ignores `.gitignore` and would publish `backend/.env`, which holds your passwords.

---

## 4. Backend on Render

1. Sign in at https://render.com with GitHub.
2. Choose **New > Blueprint** and pick the repository. Render finds `render.yaml` by itself.
3. Render asks for these values. Copy them from `backend/.env`, with your new passwords:

   | Name | Value |
   | --- | --- |
   | `MONGODB_URI` | The full `mongodb+srv://...` address with the password inside |
   | `ADMIN_CODE` | Your admin code |
   | `ADMIN_PASSWORD` | Your admin password |
   | `CLOUDINARY_CLOUD_NAME` | From the Cloudinary dashboard |
   | `CLOUDINARY_API_KEY` | From Cloudinary |
   | `CLOUDINARY_API_SECRET` | From Cloudinary |

   No cloud name yet? Type `none` for it. Images are then stored in MongoDB until you change it.
4. Press **Apply** and wait until the service is **Live**.
5. Copy the address at the top, for example `https://devesh-portfolio-api.onrender.com`.
6. Check it: open that address with `/api/health` at the end. It should show `{"status":"ok"}`.

`JWT_SECRET` is created by Render. You do not need to type it.

---

## 5. Frontend on Vercel

1. Sign in at https://vercel.com with GitHub.
2. Choose **Add New > Project** and import the same repository.
3. Set **Root Directory** to `frontend`. This step is easy to miss.
4. Open **Environment Variables** and add one:

   | Name | Value |
   | --- | --- |
   | `VITE_API_URL` | Your Render address, with no slash at the end |

5. Press **Deploy**, then copy the website address, for example `https://devesh-bhatt.vercel.app`.

---

## 6. Connect the two

The API only answers websites it knows, so tell it your Vercel address.

1. Open `render.yaml`, find `FRONTEND_URL`, and replace `https://your-site.vercel.app` with your real address, with no slash at the end.
2. Save it to GitHub:

   ```
   git add render.yaml
   git commit -m "Set website address"
   git push
   ```

3. Render restarts by itself. Open the website, sign in to the admin panel and save something to confirm it works.

| Where | Setting | Holds |
| --- | --- | --- |
| Vercel > Environment Variables | `VITE_API_URL` | the **Render** address |
| `render.yaml` | `FRONTEND_URL` | the **Vercel** address |

After changing `VITE_API_URL`, redeploy on Vercel. It is built into the site, so a saved change alone does nothing.

### Using your own domain

1. Vercel > Settings > Domains > add the domain and follow the DNS steps shown there.
2. Add it to `FRONTEND_URL` in `render.yaml`, separated by commas, then push:

   ```
   value: https://deveshbhatt.com,https://www.deveshbhatt.com,https://devesh-bhatt.vercel.app
   ```

---

## 7. The admin panel

1. Open the website and add `#admin` to the address, for example `https://devesh-bhatt.vercel.app/#admin`.
2. **Reload the page.** Nothing changes until you do.
3. Sign in with the admin code and password.

From there you can manage projects, services, skills, the journey, certificates, every heading and menu name, the about text, photo, contact details, social links, the resume file and the text Google shows. Each section can be hidden. Messages from the contact form arrive under **Messages**.

`#admin` only hides the door. The lock is the admin code and password, which the server checks on every request, with a limit on wrong attempts. Use a strong password.

**Change the login:** Admin panel > Change login. This signs out every other device.

**Forgot the login?** On Render, open the service > Environment:

1. Set `ADMIN_CODE` and `ADMIN_PASSWORD` to new values.
2. Add `ADMIN_RESET` with the value `true` and save. Render restarts.
3. Sign in, then remove `ADMIN_RESET`. If it stays on, every restart resets the login again.

---

## 8. Good to know

**The free Render server sleeps.** After 15 quiet minutes it stops, and the next request takes up to a minute. Visitors do not wait for it: the website shows its saved content at once and updates when the server answers. Signing in and sending a message may be slow the first time. A paid Render plan removes the wait.

**Edits appear right away.** Someone visiting for the first time while the server is asleep may briefly see the text from the last Vercel deploy. After a big edit, press **Redeploy** on Vercel to refresh that copy. It also updates what Google and link previews read.

**The database fills itself once.** On its first start the API adds the starting content. It never overwrites a database that already has content.

---

## 9. If something goes wrong

| What you see | What to do |
| --- | --- |
| "Could not reach the server" | Open `/api/health` on the Render address. If that works, `FRONTEND_URL` does not match the website address exactly. Check `https`, `www` and the slash at the end. |
| "The website is not connected to its server yet" | `VITE_API_URL` is missing on Vercel. Add it and redeploy. |
| Render log says "Startup failed" with a server selection error | Allow `0.0.0.0/0` in Atlas > Network Access. |
| Render log says "bad auth" | The password inside `MONGODB_URI` is wrong. |
| Render log says "Cannot start: fix these environment variables" | The lines below it name what is missing. |
| Image upload fails with "Cloudinary rejected the upload" | One of the three Cloudinary values is wrong. Remove `CLOUDINARY_CLOUD_NAME` to store images in MongoDB instead. |
| `#admin` shows the normal website | Reload the page after typing it. |

---

## For developers

```
backend/src
  config/       environment checks, database connection
  routes/       every address in one file
  controllers/  request handling
  services/     content, files, first-time setup
  models/       MongoDB collections
  validation/   rules for everything the admin can save
  middleware/   sign-in, limits, uploads, errors
frontend/src
  site/         public website: sections, components, scene (3D)
  admin/        admin panel; config.js describes every form
  lib/          API client and content loading
```

- Run the API tests with `npm test` in `backend/`. They use a temporary in-memory database. Set `TEST_MONGODB_URI` to use another server.
- To add a field, add it to `backend/src/validation/schemas.js`, the model, and `frontend/src/admin/config.js`.
- The Anek Latin font is by Ek Type, under the SIL Open Font License (`frontend/public/fonts/LICENSE.txt`).
