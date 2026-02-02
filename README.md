# Be My Valentine? 💘

A sweet little quiz for asking your girlfriend to be your Valentine. Built as a simple static site, perfect for GitHub Pages.

## Edit The Quiz

- Questions live in `script.js` under `QUESTIONS`.
- Pass criteria is configured in `CONFIG`:
  - `passCriteria: 'allYes'` requires all answers to be Yes.
  - Or use `'threshold'` with `passThresholdPercent`.

## Optional Notification On Completion

You can receive a notification when she finishes the quiz by setting `CONFIG.notifyWebhookUrl` in `script.js`.

### Easiest options

- **Discord Webhook** (recommended):
  1. Create a Discord server (or use yours) → Server Settings → Integrations → Webhooks → New Webhook.
  2. Copy the webhook URL and paste into `CONFIG.notifyWebhookUrl`.
  3. The site will POST a message when the quiz completes.
- **Formspree (Email)**:
  1. Create a form at https://formspree.io.
  2. Use the provided endpoint in `CONFIG.notifyWebhookUrl`.
  3. You'll receive emails with the JSON payload.

- **Pipedream / Zapier**: Use a "catch webhook" trigger and route to email/Slack.

> Note: Client-side webhooks are visible in source. For a personal project this is fine; avoid sensitive endpoints.

## Local Preview

Open a terminal in this folder and run a simple web server:

```bash
python -m http.server 5500
# then open http://localhost:5500/ in your browser
```

If Python isn't installed, you can also use Node (if available):

```bash
npx serve .
# or
npx http-server -p 5500
```

Or just open `index.html` directly in your browser.

## Deploy to GitHub Pages

1. Create a new GitHub repository (e.g., `valentineday`).
2. Commit and push these files to the `main` branch.
3. In your repo: Settings → Pages → Source: `Deploy from a branch` → Branch: `main` → Folder: `/root` → Save.
4. After a minute, your site will be live at `https://<your-username>.github.io/<repo-name>/`.

## Files

- `index.html` — First page with start, quiz, and result views.
- `styles.css` — Valentine-themed styling.
- `script.js` — Quiz logic + webhook notification.
