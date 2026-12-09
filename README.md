 # Curbside Health

 Curbside Health is a React web app prototype for clinician-led virtual care. It includes care information, guided symptom check-ins, appointment booking, and account entry points.
## Features

- Browse treatment information for urinary tract infections (UTI), upper respiratory infections (URI), and STI exposure.
- Complete a branching symptom check-in before booking.
- Continue to an embedded Healthie appointment form for the selected treatment.
- Explore how care works, FAQs, contact details, and the About, Privacy, and Terms pages.
- Sign in hands off to the Healthie patient portal; patient accounts are created in Healthie when a patient books.
 
## Getting started
Requirements: Node.js and npm.

```bash
npm install
npm run dev
```

Vite prints the local development URL in the terminal when the server starts.
## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Run the TypeScript project build and create the production bundle. |
| `npm run preview` | Serve the production bundle locally after building. |
| `npm run lint` | Run Oxlint. |
| `npm run typecheck` | Type-check the project with `tsc -b`. |
| `npm test` | Run the Vitest suite once (`npm run test:watch` to watch). |

### Triage tests

`src/data/algorithms.test.ts` checks that every triage answer leads to an existing question or an outcome (`er` / `form`), and snapshots every answer path. If a change to `src/data/algorithms.ts` changes the routing, the snapshot test fails. Check the new paths against the protocol supplied by the clinicians, then update the snapshot with `npx vitest run -u`. Links still waiting on clinical input are listed in `PENDING_CLINICAL_INPUT` in that test file.

## App routes
| Path | Page |
| --- | --- |
| `/` | Home |
| `/how-it-works` | Care process |
| `/treatments` | Treatment options |
| `/booking?treatment=uti` | Guided check-in and booking (also supports `uri` and `sti`) |
| `/about` | About Curbside Health |
| `/contact` | Contact |
| `/faq` | Frequently asked questions |
| `/sign-in` | Hand-off to the Healthie patient portal |
| `/sign-up` | How patient accounts are created (on first booking) |
| `/privacy` | Privacy information |
| `/terms` | Terms |

## Tech stack

- React 19 and TypeScript
- Vite 8
- React Router 7
- Tailwind CSS 4
- Oxlint

## Project structure

```text
src/
  components/   Shared UI and layout components
  data/         Treatment, FAQ, and symptom-check-in content
  pages/        Route-level screens
  config/       Healthie settings (VITE_HEALTHIE_* env vars)
  App.tsx       Application routes
  main.tsx      Client entry point
```

## Integration notes

Booking forms and the patient portal link come from one config, [src/config/healthieConfig.ts](src/config/healthieConfig.ts), driven by `VITE_HEALTHIE_*` environment variables (see [.env.example](.env.example)). With no variables set, the app uses the Healthie **staging** account used for testing.

To go live, set all five variables in Vercel for the Production environment, using the production Healthie account's ids, then redeploy. The build fails if a value is invalid, or if the base URL points at another account while any id is left on its staging default. The build log prints which Healthie environment it used. The app currently contains client-side pages and interactions; connect authentication, data storage, and any production APIs before treating it as a live care service.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
