# Ishadhi Upeksha Paranage — Portfolio

Personal portfolio website for **Ishadhi Upeksha Paranage**, final-year B.Sc. in Industrial Information Technology undergraduate at Uva Wellassa University of Sri Lanka, open to internships in **IT infrastructure, system and cloud administration, networking, Microsoft 365, IT support and software development**.

Live site: https://ishadhisl.github.io/Portfolio/

## Keeping the site up to date

| What changed | What to do | Result |
|---|---|---|
| New project | Add the topic `portfolio` to the GitHub repo | Appears under "More from GitHub" within a day (the "Sync GitHub projects" action runs daily) |
| New certificate | Upload the PDF or image to `certificates-inbox/` | Card, image and thumbnail are created automatically (see `certificates-inbox/README.md`) |
| Edit a certificate title or date | Edit `data/certificates.json` | The site rebuilds itself |
| New job, skills or featured project | Edit `index.html` / `js/script.js` | Manual (these change rarely) |

LinkedIn has no free official way to read your own profile data automatically, and scraping it breaks LinkedIn's terms, so the certificates inbox is the replacement.
