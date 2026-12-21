# Feedback Setup

This site has two feedback modes:

- Production feedback runs in the Cloudflare Worker.
  Students sign in with GitHub and comments are stored in Cloudflare KV.
- Local feedback runs in `npm run dev`.
  It stores comments in `.local/comments.json` so you can review and resolve comments while editing chapters locally.

Resolved local comments are synced back to Cloudflare KV with an explicit command.
Local editing does not silently write to production.

The deployed book already has GitHub sign-in and a `COMMENTS_KV` namespace.
Moderate feedback in the [dashboard](https://scalableweb.dev/admin/feedback/) or use the [local review workflow](#6-local-review-flow) with the namespace ID in the [production configuration](../wrangler.jsonc).
Steps 1–4 describe how to set up a new installation.

Students can open course-backed peer inquiry from a paragraph’s comment control or through **Teaching assistant → Peer discussion**.
[Its contract](learning-workspace.md#peer-inquiry-contract) uses course membership and explicit group/cohort audiences, without migrating private feedback.
Public inquiry offers require author consent and course-staff review; reviewed Markdown is handed to the existing book-editor workflow.
This does not change the visibility or featuring rules for existing feedback.

## 1. Create GitHub OAuth App

For a new installation, register a GitHub OAuth App with its own homepage and callback URL.
The settings below identify the app for `scalableweb.dev`.

- Application name: `Scalable Web feedback`
- Homepage URL: `https://scalableweb.dev`
- Authorization callback URL: `https://scalableweb.dev/api/auth/github/callback`

After creation, keep these values:

- Client ID
- Client secret

The Worker uses GitHub only for identity.
It requests the `read:user` scope.

## 2. Create Cloudflare KV Namespace

For a new installation, create an empty namespace for reader feedback.
On the existing site, the configured namespace holds the comments, replies and moderation records.
Pointing its binding at a new namespace would show an empty inbox. [Backup and restore](backups.md#verify-and-restore)

```bash
npx wrangler kv namespace create COMMENTS_KV
```

Wrangler prints an `id`.
Add that binding to `wrangler.jsonc`:

```jsonc
"kv_namespaces": [
  {
    "binding": "COMMENTS_KV",
    "id": "<comments-kv-namespace-id>",
  },
],
```

Keep the namespace id as well.
The local sync commands can use it directly.

## 3. Configure Worker Secrets And Vars

Set these values for the deployed Worker:

```bash
npx wrangler secret put GITHUB_CLIENT_ID
npx wrangler secret put GITHUB_CLIENT_SECRET
npx wrangler secret put SESSION_SECRET
npx wrangler secret put ADMIN_GITHUB_LOGINS
```

Use these meanings:

- `GITHUB_CLIENT_ID`: GitHub OAuth App client id.
- `GITHUB_CLIENT_SECRET`: GitHub OAuth App client secret.
- `SESSION_SECRET`: long random string used to sign login cookies.
  Generate one with `openssl rand -base64 32`.
- `ADMIN_GITHUB_LOGINS`: comma-separated GitHub usernames that can resolve comments, for example `juhovepsalainen`.

`ADMIN_GITHUB_LOGINS` can also be a plain Worker var, but keeping it as a secret is fine.

## 4. Deploy

Build and deploy:

```bash
npm run deploy
```

After deployment, visit:

```text
https://scalableweb.dev/api/auth/status
```

Expected shape:

```json
{
  "available": true,
  "authenticated": false,
  "admin": false,
  "user": null,
  "loginUrl": "/api/auth/github/start"
}
```

If `available` is `false`, the OAuth values or `SESSION_SECRET` are missing.

## 5. Student Feedback Flow

Open the comment control beside a paragraph in the book, a Project brief or a case study.
On the Cases index, use the control beside the introduction.
You can read any featured Reader note there before signing in.

- On readings that support course peer discussion, choose **My classmates…** under **Visible to**, then **Open peer discussion** to read and reply to classmates.
  The related-feedback panel also has a **Discuss with classmates** link.
  Sign in to your course and choose **Reveal peer inquiry** after saving your initial thinking for the passage.
  You can use a saved diary selection from Obsidian or an attempt in the companion. [Course diary guide](course-diary.md#bring-a-passage-into-your-diary)
- To send private feedback to the book team, choose **Sign in to comment** if signed out.
  Obsidian’s Web viewer opens the same paragraph in your default browser.
  Choose **Sign in with GitHub** to return to its comment form.
  With an existing feedback session you can go straight to the form.
  Leave **Visible to** set to **You and the book team**, choose a **Feedback type**, write your feedback and select **Send feedback**.
- To write a personal reflection, choose **Only me · learning diary…** and **Open diary guide**.
  The diary guide and peer discussion open separately.
  A draft for the book team stays in the original tab when you switch destinations.

Each page has its own feedback thread for each paragraph.
A brief opened from a course run keeps feedback with that edition, so its moderator link leads back to the wording the student read.
Comments are stored under `comments:<page-key>` and new resolutions under `feedback-resolution:<page-key>:<comment-id>` in the same KV namespace.
Book readings retain their original chapter slugs.
Project and Cases keys identify the published page, including the edition for an archived brief.
The dashboard and MCP combine these records and continue to read historical resolutions stored on the comment.
Each new resolution writes only its own key, so it can run alongside replies, new comments, and resolutions of other issues.

Students can see their own visible comments after posting and any admin replies to those comments.
Use **Acknowledged** for feedback the team has reviewed and can archive without a change, such as a reader reflection.
The thread moves out of the open queue and stays visible to its author at the original passage.
It also shows the acknowledgement alongside the original feedback category.
Other readers can see only curated Reader notes that feedback admins explicitly feature for public display.
Public Reader notes omit the author's identity and private replies.
Readers can open a public note through its paragraph badge without signing in.
Admin users can see all feedback records, including the stored author identity when a comment is displayed as anonymous.

The form opens directly beneath the highlighted passage, with focus on **Visible to**.
A short notice explains that the team may publish an edited Reader note without the author’s name. **?** opens more detail about replies and audience choices.
Selecting **Hide my name in the thread** changes the displayed name to **Anonymous student** and explains that feedback administrators can still see the stored GitHub identity.
After posting, a visible confirmation in the related-feedback panel says the feedback was sent to the book's feedback team and that replies can be read there.
Long words, URLs and author names wrap within feedback cards and their replies, preserving the complete text without widening the related-feedback panel or pushing its controls sideways.

Each chapter also has reflection prompts for unclear points, missing examples, and learned trade-offs.
Readers can revisit their chapter-wide reflections under **Chapter feedback** below the prompts.

After signing in as a feedback admin, open **Editorial tools** (**Tools** on phones) in the site header.
Choose a feedback view on any page.
The browser remembers it for pages with reader feedback.
This changes the feedback preview only; your account permissions stay the same.

- `Admin view`: all comments and moderation controls
- `Student view`: the comments visible to the logged-in account as a regular student
- `Public view`: featured reader notes visible to anonymous readers

In `Admin view`, moderation controls are available in paragraph feedback threads.
The `Export` button downloads a Markdown summary for the current page.
**Feedback overview** is available inside **Editorial tools** across the site.
Export appears only on pages with reader feedback.
The link opens `/admin/feedback/`, where admins can search and filter feedback across readings, project briefs and cases, then open a comment's exact passage.

In local editing mode, admins can promote a featured note into the chapter Markdown as a clarification block.
Promotion appends the clarification to the chapter source and uses the local editor API, so it is not available on the deployed read-only site.

## 6. Local Review Flow

Pull production comments into the local file:

```bash
npm run comments:pull -- --namespace-id <comments-kv-namespace-id>
```

Start the local editable site:

```bash
npm run dev
```

In local mode, the site signs you in as `local-editor` and treats you as an admin.
Reply, feature, resolve with a reason, or hide comments from the page feedback threads while editing chapters.

Local feedback state is stored in:

```text
.local/comments.json
```

This file is ignored by git.

## 7. Push Moderation State Back To KV

After replying, featuring, resolving, or hiding comments locally, push moderation state back to Cloudflare KV:

```bash
npm run comments:push -- --namespace-id <comments-kv-namespace-id>
```

This command only copies local moderation fields and admin replies to matching remote comments.
It does not overwrite comment bodies and does not delete remote comments.
It publishes local resolutions that are newer than the remote resolution, preserving changes already made through the dashboard or MCP after an earlier pull.

To push local moderation state and then refresh `.local/comments.json` from KV:

```bash
npm run comments:sync -- --namespace-id <comments-kv-namespace-id>
```

You can avoid passing `--namespace-id` each time by exporting:

```bash
export COMMENTS_KV_NAMESPACE_ID=<comments-kv-namespace-id>
```

## Private feedback MCP

The Worker serves a Streamable HTTP MCP endpoint at
`https://scalableweb.dev/api/admin/feedback/mcp` for editorial work in local Codex.
It reads the live feedback store.
`list_feedback` defaults to open issues and returns excerpts with stable IDs, chapter slugs, and links.
Pass `chapter`, `status`, `limit` (up to 20), and `offset` to narrow or page through results.
`get_feedback` takes the `chapter` and `id` from that list and returns the comment, resolution reason, and up to ten replies.
Use `nextReplyOffset` as `replyOffset` to continue.
Threads include the stored paragraph anchor when the page is still published, and reflections link to the chapter.
Older threads can refer to a passage that has since moved.

The tool responses omit reader and moderator account fields.
Comment and reply text can still contain identifying details supplied by their authors.
Review any proposed book edits in the normal editorial workflow.
With resolution access enabled, `resolve_feedback` closes one open issue by `chapter` and `id`.
Specify `fixed`, `answered`, `acknowledged`, `duplicate`, `not-actionable`, or `planned` as the reason.
The issue moves to the dashboard's resolved archive.
A retry on a resolved issue returns its existing resolution.
Use [the feedback dashboard](https://scalableweb.dev/admin/feedback/) to reply, feature, or hide a comment.

### Enable access for the owner

Set the optional Worker secret `FEEDBACK_MCP_CREDENTIAL` to a JSON object.
`login` is the single GitHub login authorized for this integration and must already be in `ADMIN_GITHUB_LOGINS`.
`sha256` is the hexadecimal SHA-256 of a locally generated 32-byte base64url bearer token.
`resolve` is optional and must be `true` to add resolution access.
For example, in a private terminal, replacing `YOUR_GITHUB_LOGIN`:

```bash
export SCALABLEWEB_FEEDBACK_MCP_TOKEN="$(node -p 'require("node:crypto").randomBytes(32).toString("base64url")')"
node -e 'const { createHash } = require("node:crypto"); process.stdout.write(JSON.stringify({ login: process.argv[1], sha256: createHash("sha256").update(process.env.SCALABLEWEB_FEEDBACK_MCP_TOKEN).digest("hex") }));' YOUR_GITHUB_LOGIN \
  | npx wrangler secret put FEEDBACK_MCP_CREDENTIAL
```

Keep the bearer token in your local credential store and supply it to the Codex host as `SCALABLEWEB_FEEDBACK_MCP_TOKEN`.
Add the server to your local Codex configuration:

```bash
codex mcp add scalableweb-feedback \
  --url https://scalableweb.dev/api/admin/feedback/mcp \
  --bearer-token-env-var SCALABLEWEB_FEEDBACK_MCP_TOKEN
```

Use a Codex session whose process receives that environment variable.
For a desktop client launched outside that shell, a local Codex `http_headers_helper` can read the token from your credential store and supply the `Authorization` header.
Keep the token out of the repository and conversation.
The Worker denies access when the secret is absent or invalid or the configured owner loses feedback-admin access.
Rotate access by replacing the Worker secret and local token together.
Deleting the Worker secret disables the endpoint.

After deployment and setup, verify that an anonymous request receives `401` and an authenticated Codex client discovers `list_feedback` and `get_feedback`, plus `resolve_feedback` if enabled.
Use the first tool to select an open issue and the second to verify its thread and passage link.
Exercise resolution with a synthetic comment in a local Worker.

## 8. Troubleshooting

If the feedback controls say login is not configured, check `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `SESSION_SECRET`.

If comments do not load in production, check that `COMMENTS_KV` is bound in `wrangler.jsonc` and redeploy.

If the GitHub callback fails, confirm the OAuth App callback URL is exactly:

```text
https://scalableweb.dev/api/auth/github/callback
```

If `comments:pull` or `comments:push` fails, run `npx wrangler whoami` and confirm Wrangler is authenticated to the Cloudflare account that owns the KV namespace.

## 9. Bot Hardening

For comments and legacy confusion submissions, the Worker allows up to 10 submissions per GitHub login and 30 per client IP in each ten-minute window.
Feedback administrators are exempt.
If either limit is exceeded, the Worker returns HTTP 429 with `Retry-After: 600`.
The counters expire in KV.
Concurrent writes can undercount submissions, and readers on a campus network may share an IP address. [Worker implementation](../worker/index.ts) · [Rate-limit tests](../tests/feedback-mcp.test.ts)

If abuse persists, the response depends on what moderators observe.
Each option below would require implementation.

- If one account repeatedly fills the inbox, allow a moderator to suspend that account's feedback writes temporarily.
  Use the verified numeric GitHub ID and record the reason, moderator, and expiry privately.
  Allow early reinstatement and keep course access available.
- If moderators face a backlog from one account, let them preview and hide selected submissions together.
  Keep the originals and moderation reasons so the action can be undone.
  Attribute submissions using verified identity, since display names can change and students can share an IP.
- If many accounts automate submissions, evaluate a challenge such as Turnstile at the point of submission.
  Measure the effect on legitimate readers and on moderation time.
