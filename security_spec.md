# AZURE FINS — Firestore Security Specification

## 1. Data Invariants
1. **Passcode-Verified Atomic Writes**: Admin mutations to `/settings/business`, `/fish/{fishId}`, `/instagram/{postId}`, and `/socialLinks/{linkId}` must be committed in an atomic `WriteBatch` alongside a write-only receipt at `/adminPass/{txId}` whose `pass` value matches the server-side salted SHA-256 digest in `firestore.rules` and whose `at` timestamp equals `request.time`. The plaintext passcode is never stored in client source code or any publicly readable Firestore document.
2. **Write-Only Passcode Receipts**: `/adminPass/{txId}` denies all `read`, `update`, and `delete` operations (`allow read, update, delete: if false`). Only `create` with a valid passcode and `at == request.time` is permitted.
3. **Public Storefront Reads**: Customers browse `/settings/business`, `/fish`, `/instagram`, and `/socialLinks` publicly without signing in (filtered by `where('sortOrder', '>=', 0)` for collection queries). `phoneNumber` and `whatsappNumber` in `/settings/business` are intentionally public business contact numbers. No customer PII is stored in Firestore.
4. **No Hard Deletes**: `allow delete: if false` is enforced across all collections because `deleteDoc()` carries no document body for receipt verification. Removals from `/fish`, `/instagram`, and `/socialLinks` perform a passcode-verified soft-delete (`archived: true`).
5. **Strict Schema & Bounds**: Every write validates required keys (`hasAll`), rejects unknown/shadow keys (`hasOnly`), enforces string lengths, numeric ranges, enum allowlists, safe URL schemes (`https://` or `/src/assets/images/...`), `isValidId()`, `updatedAt == request.time`, and immutable `createdAt`.

## 2. Security Limitations & Note
- A 4-digit numeric passcode has low entropy (10,000 possible values) and is susceptible to automated guessing without user authentication or rate limiting. For stronger production protection, consider switching to a longer passphrase or re-enabling Google Sign-In / Firebase Authentication with an allowlist in the future.
- Rules should be reviewed before broad production use.

## 3. Core Protections Verified
- **Unauthenticated / Wrong-Passcode Writes**: Denied via `isAuthorizedPassTx(incoming().lastTxId)` checking `existsAfter` + `getAfter` + `hashing.sha256` + `request.time`.
- **Shadow Field Injection**: Denied via `keys().hasAll(...) && keys().hasOnly(...)` on create and `diff(existing()).affectedKeys().hasOnly(...)` + full `isValid*()` on update.
- **Hard Delete / Receipt Replay**: Hard deletes denied (`allow delete: if false`); receipts require `at == request.time` and cannot be read or overwritten.
- **URL & ID Safety**: `isValidId()` caps IDs at 128 chars `[a-zA-Z0-9_-]`; `isSafeImageUrl()`, `isSafeInstagramUrl()`, and `isSafeHttpsUrl()` block `javascript:` and non-HTTPS schemes.
- **Single-Doc Settings Lock**: `/settings/{settingId}` allows `get`, `create`, and `update` only for `settingId == 'business'`, with `list` and `delete` denied.
