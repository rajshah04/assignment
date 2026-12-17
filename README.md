# Creators.app

Run `npm ci` and `npm run dev` for local development.
Use `npm run lint` and `npm run build` before committing.

The landing page opens `/login/email`. Switch to `/login/phone` and send a code
to open `/login/otp`. Enter `000000` to see the verification error.
Other six-digit codes and mock social sign-ins save a new-user handoff in
`auth.pending` and navigate to `/profile`. Email continues to
`/register/password`. Both destination screens are pending implementation.

With Vite running, use `node tests/auth.mjs` to exercise the flows in Chrome
and save 1440px screenshots in `test-results/`. Set `BASE_URL` for a different
dev server address. The [cached design contexts](docs/figma-cache/) use
hyphens in place of colons for Windows compatibility.

See the [frame inventory](docs/figma-frames.md) and [theme reference](docs/design-tokens.md).
