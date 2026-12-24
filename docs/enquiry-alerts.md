# Enquiry log and alert (Google Sheet)

Every website enquiry is saved in the site's database first (see it at `/admin`). With this set up, it is
also added to a Google Sheet and emailed to the team. It is free and needs no domain.
Until both secrets in step 4 are set, the website skips this part.

## Setup, about 10 minutes

1. Create a Google Sheet. Open **Extensions → Apps Script**, delete what is there, and paste in
   `integrations/enquiry-sheet.gs`. Put your real addresses in `ALERT_EMAILS`, then save.
2. Choose `setup` in the function list and press **Run**. Google asks for permission to edit the sheet and
   send email as you. The log at the bottom then shows `LEAD_WEBHOOK_SECRET`.
3. Press **Deploy → New deployment → Web app**. Set *Execute as* to **Me** and *Who has access* to
   **Anyone**. Deploy and copy the web app URL, which ends in `/exec`. Requests without the secret are refused.
4. In Cloudflare, open **Workers → skyvox-digital → Settings → Variables and Secrets** and add two
   entries of type **Secret**:
   - `LEAD_WEBHOOK_URL`: the web app URL
   - `LEAD_WEBHOOK_SECRET`: the value from step 2
5. Send a test enquiry through the website. A row and an email should arrive within a minute.

Never put the secret in this repository, because the repository is public.

## Good to know

- After editing the script, use **Deploy → Manage deployments → Edit → New version**. The URL stays the same.
- If the sheet can't be reached, the website tries three times. The enquiry stays in `/admin` either way.
- Status and notes in the sheet and in `/admin` are separate. Choose one place to update them.
- For a client, make a new sheet with its own copy of the script, `BUSINESS_NAME` and secret.
