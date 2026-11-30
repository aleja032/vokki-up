# Auth views: login and register (design D)

## Objective
Faithful login view from the design and a new register view, domain `auth`.

## Why
The user asked for both views before starting the "Escribir con Noma" feature.

## Scope and constraints
- Design source: artifact 127d87ba-4fb1-4ea3-b229-8101c0355425, `VokkiDLogin` and `VokkiDLoginMobile`. There is no register artboard: derive it from the login.
- Email and password only (existing Supabase boundary). Guest mode stays. No password recovery.
- Out of scope: writing feature, AI quota, sync changes, `.env*`.
- User asked to save tokens and not run test suites: verification is tsc, eslint and one short browser pass. Tests are written but not run.
- Push every finished unit to `stage`.

## Tasks
- [x] A1 Shared auth layout (art panel + form column) and faithful login, web and mobile.
- [x] A2 Register view `/register`: schema, hook, form, email-confirmation state, links between both views.
- [x] A3 Localized auth provider errors (today the raw English message is shown), English entries.

## Delivery
Route: one delegated writer (more than two non-trivial files). Forecast about 500 authored lines; commits per unit, pushed to stage.

## Progress and evidence
- A1: shared `AuthLayout`, art panel, field, password field and form frame; `login.css` replaced by `account.css`. `npx tsc --noEmit` and `npx eslint src/domains/auth` clean. Tests not run; commit `c5ad1bd`.
- A2 and A3 (one commit): `/register` with confirmation state, links between views, shared email and password schemas, `getAuthErrorMessage` over the provider code and status now exposed by `src/lib/auth`.
- Verification: `npx tsc --noEmit` exit 0; `npx eslint` on the changed files exit 0; Playwright pass on /login and /register (1440x900, 390x844, 320x640, 900x600, dark and light): no horizontal overflow, no console errors, no app navigation, validation and mismatch messages shown, first invalid field focused on login, no animations under reduced motion.
- Not run: test files (user instruction). Not verified: real sign in or sign up, the confirmation screen in a browser, provider error responses.
- Pending outside the code: keep Supabase "Confirm email" enabled and set the Site URL / redirect allow list for the confirmation link.
