# ScholarPath AI — Demo Mode

This is a frontend-only showcase. It does not include PHP, a database, account registration, login, administrator tools, or a server-side AI service.

## Data and privacy
- The 50 scholarship records are fictional sample records from the original project.
- Names, organizations, deadlines, eligibility descriptions and `example.org` links are illustrative only.
- Do not use these records to make real application decisions.
- The sample profile, tracker, and assistant conversation are stored locally in the visitor's browser using `localStorage`.
- No personal information is required to explore the demo.

## Run locally
From the project folder, run:

```bash
python3 -m http.server 8000 --directory public
```

Then open http://localhost:8000.

## Deploy
- Vercel: connect the GitHub repository. No build command is required; the included `vercel.json` publishes `public/`.
- Render: create a Static Site from the repository. Leave Build Command empty and set Publish Directory to `public`.
