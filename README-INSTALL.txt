CAREERBRIDGE AI - AUTHENTICATION UPDATE

This ZIP is a file overlay for the existing Next.js app. Extract its contents
INSIDE the careerbridge-ai folder (not the outer CareerBridge-AI-Starter folder).
Allow Windows to merge folders. It adds files; it does not replace your DB schema.

Required packages (already installed according to the project setup):
drizzle-orm, pg, bcryptjs, jose, zod

1. Ensure careerbridge-ai/.env.local contains DATABASE_URL (already copied
   from the root .env in the setup) and add:
   JWT_SECRET="replace-this-with-a-random-secret-of-at-least-32-characters"

   To generate a strong secret in PowerShell from the careerbridge-ai folder:
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   Copy the output after JWT_SECRET= in .env.local. Never share .env.local.

2. Run from the careerbridge-ai folder:
   npm run dev

3. Open:
   http://localhost:3000/signup
   Create a Candidate or Recruiter account, then log in.

NOTES
- This update uses the existing users table and password_hash column.
- Candidate and recruiter dashboard pages are starter shells. Their job,
  application, resume and AI matching modules are not implemented in this ZIP.
- Logout is implemented as a POST form submission.
- This is a local MVP authentication foundation, not a production security audit.
