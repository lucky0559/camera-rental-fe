# Camera Rental Frontend

Next.js public storefront and admin operations client for the camera-rental application.

## Local setup

Install Node.js 20.9+ and enable Corepack; the repository pins pnpm 9.15.5:

```bash
corepack enable
cp .env.example .env.local
pnpm install
pnpm run api:generate
pnpm run typecheck
pnpm run build
```

Start the development server with:

```bash
pnpm run dev
```

The public routes cover catalog/detail, pricing and availability, booking requests, signed status links, contact, terms, and privacy. The protected `/admin` routes cover sign-in/out, booking and rental operations, inventory edit/publish/archive, image upload/register/remove, calendar blocks, inquiries, settings, and email-delivery retry. The client reads the backend from `NEXT_PUBLIC_API_URL`, defaults to `http://localhost:4000/api/v1`, and reports an honest unavailable state when the API is not running.

`api:generate` reads the sibling backend contract by default. Set `OPENAPI_SPEC_PATH` when the contract is checked out elsewhere. `pnpm run test:e2e` starts the built backend in memory mode and the Next development server, then runs the catalog, inquiry, booking/status, admin action-queue, and mobile readability smoke flows; set `PLAYWRIGHT_BASE_URL` when the servers are already running.

The API client sends credentials with requests and stores only the CSRF token in session storage after login; the session itself stays in the backend-managed `HttpOnly` cookie. Image uploads use the backend presign flow and direct S3 PUTs in production, or the protected local upload route in development. Expired status responses render a generic recovery state without booking details, while altered links remain a 404. The Playwright smoke suite currently has 10 passing public/admin/mobile/accessibility/retry flows, including managed admin access, credential rotation, invalid-link redaction, and safe notification retry; broader concurrency and expiry coverage remain launch work.
