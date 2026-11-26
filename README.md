# ScholarPath AI — Frontend Showcase

ScholarPath AI is a frontend-only demonstration of a scholarship discovery and student guidance platform for secondary-school students.

**This is a showcase, not a live scholarship service.** The scholarship names, organizations, eligibility descriptions, deadlines and `example.org` links are fictional sample data. They are not verified opportunities and must not be used for real application decisions.

## Explore the features

- Scholarship Finder with search, filters and sorting
- Scholarship detail pages
- Sample profile and recommendations
- Rule-based demonstration eligibility checker
- Scholarship comparison
- Application tracker with editable sample tasks and statuses
- Deadline calendar
- AI Assistant in scripted Demo Mode (no external AI calls)
- Application writing guidance in Demo Mode
- Student resources and document checklist
- Light and dark themes

## Frontend-only architecture

- Plain HTML, CSS and JavaScript modules
- No PHP, MySQL, server-side API, login, registration or administrator access
- No build step or package installation
- Demo interactions use local browser data (`localStorage`)
- No API keys or environment variables are required

## Run locally

From the project folder:

```bash
python3 -m http.server 8000 --directory public
```

Open <http://localhost:8000>.

## Deploy to Vercel

1. Push this project to a GitHub repository.
2. Import that repository into Vercel.
3. Use the project root as the Root Directory.
4. Leave the Build Command empty.
5. Set the Output Directory to `public`.
6. Deploy.

The included `vercel.json` sets the static output directory.

## Deploy to Render

1. Create a new **Static Site** in Render and connect the GitHub repository.
2. Leave the Build Command empty.
3. Set the Publish Directory to `public`.
4. Deploy.

The included `render.yaml` is configured for a Render Static Site.

## Demo profile and reset

The sample profile, tracker items, checklist ticks and assistant conversation are stored in this browser only. Clearing this site's local storage resets the demo to its initial sample state.

## Important limitations

- There is no real account or cross-device persistence.
- There is no live AI model; assistant and writing guidance responses are scripted demonstrations.
- No application is submitted to a scholarship provider.
- Scholarship records and dates are illustrative and unverified.
