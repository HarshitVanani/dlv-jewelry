# Security

This is a portfolio / concept project. If you find a security problem, please open a
private security advisory on GitHub (Security → Report a vulnerability) rather than a public issue.

What is in place:

- Admin login with a single password, compared in constant time; signed, httpOnly, SameSite session cookie
- Login rate limit: 5 wrong passwords per IP address per 15 minutes (stored in Postgres)
- Every admin page, server action and API checks the session; the read-only demo is refused on the server for every change
- Input validation for every product field, in the form and in Excel imports; all SQL uses parameters
- Uploads: images only, size-limited, stored in Vercel Blob; photo URLs are checked before they are saved or shown
- Security headers on every response: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, HSTS
- Secrets only in environment variables (see `.env.example`); dependency scanning in CI and weekly Dependabot updates
