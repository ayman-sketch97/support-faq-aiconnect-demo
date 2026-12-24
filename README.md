# Sample Workspace support

A small support FAQ chatbot built as an AI Connect example. It answers from three fictional help articles, shows which article it used, and offers an unsent handoff draft when it does not have an answer. There is no real product, ticket system, or customer data.

## Run the offline preview

Node.js 22.12+ and npm. No install, account, wallet, site key, model call, or internet access is needed for this path.

```sh
npm run preview:offline
```

Open `http://127.0.0.1:4173/`. Try **Expired invite**, **Download invoice**, or **A question not covered**. You can also ask how to export a CSV. For an unsupported question, choose **Draft a handoff** and inspect the result. The draft stays on the page and does not open a ticket or send anything. **See what the tools returned** shows the underlying data.

The preview uses a simple keyword fixture, not a model. It covers a small set of support topics and does not promise general question understanding. Use fictional examples only.

## Screenshots from the offline preview

| Answer with a source | Unknown question and unsent draft |
| --- | --- |
| <img src="docs/mobile-answer.png" width="300" alt="Mobile preview showing the expired invitation answer and its FAQ-101 source"> | <img src="docs/mobile-handoff.png" width="300" alt="Mobile preview declining to invent a refund policy and showing a draft explicitly marked not sent"> |

## How AI Connect fits

`src/support-tools.mjs` is shared by both modes. `search_faq` returns a matching article or an explicit no-match result. `draft_support_handoff` returns a generic, read-only draft for one of four fixed topics. There are no send tools, external lookups, or custom metadata fields. The offline page calls these tools directly. The optional React app in `src/live.jsx` uses the AI Connect provider and chat hook to pass the same tools to a visitor's connected AI account.

The optional path follows the [React quickstart](https://tensorpass.app/docs/quickstart/react) and [React API reference](https://tensorpass.app/docs/reference/react). It pins the [AI Connect 0.1.27 release](https://github.com/tensorpass/aiconnect/releases/tag/v0.1.27). It was checked against the docs only: dependencies were not installed, and the SDK build, account connection and live replies were not run.

A reviewer who wants to try that path later can review the dependencies, then run `npm install` and `npm run dev:connect`, and open the loopback URL printed by Vite. To add TensorPass sign-in, set `VITE_TENSORPASS_SITE_KEY` in a local `.env.local`; see the [site-key guide](https://tensorpass.app/docs/quickstart/site-key). Free answers are disabled in this mode. A connected provider receives the questions, so use only fictional inputs. No keys are included here.

## What was verified

```sh
npm test
```

Six tests check article lookup, uncovered topics, draft-only behavior, invalid inputs, and the shared tool interface. The offline preview was also exercised in Chromium at 320px, 390px, and desktop width, including keyboard submission, error recovery, the three covered topics, and the unsent handoff. The preview page made no non-local requests during those checks. The offline and live paths are separate entry points.
