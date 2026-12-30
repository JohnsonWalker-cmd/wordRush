# Private setup and release

1. Create a development Supabase project. Copy its URL and public anon key to a local .env following .env.example. Never put the service role in Expo, CI logs or the repository.
2. With Node 22 and the Supabase CLI, run the following from the repository root. Use a fresh project and review the migration before applying it. Replace PROJECT_REF with the dashboard project reference.

```sh
node scripts/seed.mjs
npx supabase login
npx supabase link --project-ref PROJECT_REF
npx supabase db push --include-seed
npx supabase functions deploy play --no-verify-jwt
```

The function validates the bearer token using Auth before processing a request. The gateway flag allows modern signing keys. Supabase injects SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY into hosted functions. Enable email authentication in Auth Providers and configure a trusted confirmation URL. Restart Expo after changing public variables. Use staging accounts and follow TESTING.md.

In Auth → Email Templates → Reset Password, include the OTP placeholder `{{ .Token }}` in the message. The app uses the emailed code with verifyOtp. Set the minimum password length to eight. Use a development or internal build with the registered wordrush scheme for provider sign-in.

3. Before native distribution, verify ownership of the example package identifiers in app.json and set your own. Run `npx eas-cli login`, `npx eas-cli init`, and set the two EXPO_PUBLIC variables under the appropriate EAS environment. Run `npx eas-cli build --profile preview --platform android` and the equivalent with ios. iOS internal distribution requires device registration and Apple credentials. For production use the production profile after device QA, privacy disclosures, account deletion verification and store assets. No submission step is automated.

## Web release on Vercel

1. Import the GitHub repository in Vercel. `vercel.json` sets the build command, output folder and page routing.
2. Add `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` and `EXPO_PUBLIC_CONTACT_EMAIL` as environment variables. The contact address appears publicly in the privacy policy. Set `SITE_URL` only if link previews should use a different address from the Vercel production domain. Never add the service role key.
3. In Supabase Authentication → URL Configuration, set the Site URL to the live address. Confirmation links open there.
4. Connect a custom SMTP provider in Supabase before inviting players. The built-in sender is for testing.
5. On the live site, refresh `/settings`, register with a new email, recover the password, finish a ranked game and share the result.

Run `npm run build:web` and `npx serve -s dist` to check the same build locally.

## Optional mobile OAuth

- In Supabase Authentication → URL Configuration, add `wordrush://account` as an allowed redirect. Copy the exact callback shown in each Supabase provider panel. For hosted projects it normally has the form `https://PROJECT_REF.supabase.co/auth/v1/callback`.
- In Google Cloud Console, configure the consent screen and create a Web application OAuth client. Add the Supabase callback as an authorized redirect URI. Enter the client ID and secret in Supabase's Google provider panel and enable it. Set EXPO_PUBLIC_GOOGLE_ENABLED=true.
- In Apple Developer, enable Sign in with Apple for the app ID. Create an associated Services ID with web authentication, register the project host and Supabase callback as the return URL, and create a Sign in with Apple key. Use the team ID, key ID, Services ID and private key with the Apple provider secret generator linked by Supabase. Store the generated secret only in Supabase, schedule renewal before it expires and enable the provider. Set EXPO_PUBLIC_APPLE_ENABLED=true for iOS.
- Rebuild the app after environment changes. Verify both cancel and success paths on device. OAuth profiles start with a generated handle and ZZ for unknown country. Edit these under Profile → Account. Test profile deletion and provider token revocation requirements before store submission. No provider secret belongs in .env on mobile.

## Before live competition

The separate server starter seed is committed for development. Replace it with private content before launch. Add rate limits, abuse monitoring, username moderation, country validation, retention policies and a privacy policy. Validate recovery, account erasure and interrupted matches in staging. Deploy only after review.
