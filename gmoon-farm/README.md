# GMoon Farm
Click the cow to earn gmoon. 1 click = 1 gmoon. Points are saved to localStorage and also POSTed to `/api/points`.

## Run locally
Just open `index.html` in your browser. (API calls will 404 locally; that's fine.)

## Deploy to Vercel (no framework)
1. Create a new GitHub repo and push these files, or zip-upload on Vercel.
2. Go to https://vercel.com/new and import the repo.
3. **Framework Preset:** "Other".
4. **Build Command:** (leave empty)
5. **Output Directory:** `.`
6. Deploy. Vercel will host `index.html` as a static file and expose `/api/*` serverless functions.
