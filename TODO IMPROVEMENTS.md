# TODO Improvements

### Untracked .env still lives in git history
- **Category:** Bug
- **What:** `.env` was tracked in git since the initial commit and has now been removed from tracking (`git rm --cached`) and added to `.gitignore`. Its content (`VITE_API_URL`, `VITE_SITE_URL`, both harmless localhost defaults) still exists in past commits.
- **Where:** git history, commit `28b0817` onward; `.gitignore`
- **Why:** Even though the current values are non-sensitive local defaults, template users who copy this repo's history habit could end up committing real secrets the same way. Rewriting history (`git filter-repo`/BFG + force-push) removes it fully but is destructive and affects anyone with an existing clone.
- **Risk:** Low (current committed values aren't secrets) but the habit is worth breaking deliberately.
- **Effort:** Medium (history rewrite + force-push + contributor coordination)

### No unit tests for auth/account views
- **Category:** Test
- **What:** Only `Button.vue` and `api-client.ts` have unit tests. `LoginView`, `RegisterView`, `ForgotPasswordView`, `ResetPasswordView`, `AccountView`, `AdminView`, and the auth store's `login`/`register`/`refreshSession` flows have no unit-level coverage (only the two e2e specs touch auth, and the happy-path one self-skips without a live API).
- **Where:** `src/views/auth/*.vue`, `src/views/AccountView.vue`, `src/views/AdminView.vue`, `src/stores/auth.ts`
- **Why:** Template consumers copy this scaffold as-is; validation logic (password mismatch, required fields) and store behavior (token persistence, refresh-triggered logout) are exactly the kind of regressions unit tests should catch before they reach e2e.
- **Risk:** None (additive)
- **Effort:** Medium
