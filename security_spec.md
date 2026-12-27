# AZURE FINS — Firestore Security Specification

## 1. Data Invariants
1. **Admin-Only Mutations**: Only an authenticated, email-verified administrator (`request.auth.token.email == 'neon.shade21@gmail.com' && request.auth.token.email_verified == true` OR a document exists at `/admins/$(request.auth.uid)`) can create, update, or delete `/settings/business`, `/fish/{fishId}`, or `/instagram/{postId}`.
2. **Public Storefront Reads**: Customers browse `/settings/business`, `/fish`, and `/instagram` publicly without signing in. Note: `phoneNumber` and `whatsappNumber` in `/settings/business` are intentionally public *business storefront contact numbers* managed by the admin (not private customer PII). No customer PII or customer records are stored in Firestore.
3. **No Privilege Escalation**: `/admins/{adminUid}` denies all client writes (`create`, `update`, `delete: if false`). Users may only `get` their own admin record (`request.auth.uid == adminUid`).
4. **Strict Schema & Bounds**: Every write validates required keys (`hasAll`), rejects unknown/shadow keys (`hasOnly`), enforces string lengths, numeric ranges, enum allowlists, safe URL schemes (`https://` or `/src/assets/`), `isValidId()`, `updatedBy == request.auth.uid`, and server timestamps (`request.time`).
5. **Immutable Creation Timestamps**: `createdAt` cannot be modified during updates to `/fish/{fishId}` or `/instagram/{postId}`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Settings Tampering**: Unauthenticated `setDoc('/settings/business', { whatsappNumber: '1234567890' })`.
2. **Non-Admin Fish Creation**: Signed-in non-admin user creates `/fish/hacked-fish` with valid fields.
3. **Unverified Admin Email Spoof**: Signed-in user with `email: 'neon.shade21@gmail.com'` and `email_verified: false` attempts to update `/settings/business`.
4. **Shadow Field Injection on Fish**: Admin sends `/fish/betta-1` with extra ghost field `isVerified: true` or `discountHack: 99`.
5. **Shadow Field Injection on Settings**: Admin sends `/settings/business` with unknown key `adminOverride: true`.
6. **Self-Admin Escalation**: Authenticated user creates `/admins/{theirUid}` with `{ email: 'attacker@example.com' }`.
7. **ID Poisoning**: Admin creates `/fish/../../../invalid!!id` or a 200-character document ID.
8. **XSS URL Injection**: Admin creates `/fish/xss-1` with `imageUrl: 'javascript:alert(1)'`.
9. **Instagram URL Hijack**: Admin updates `/settings/business` with `instagramUrl: 'https://evil-phishing.example/azure_fins'`.
10. **Negative Price / Value Poisoning**: Admin creates `/fish/bad-price` with `priceInr: -500` or string `"100"`.
11. **Client-Spoofed Timestamp**: Admin writes `/fish/time-spoof` with `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()`.
12. **Immutable createdAt Overwrite**: Admin updates `/fish/betta-1` changing `createdAt` to a new timestamp.

## 3. Red Team Audit Summary
- **Identity Spoofing**: Blocked — `updatedBy == request.auth.uid` enforced on every write; `isAdmin()` requires `email_verified == true` or trusted `/admins/{uid}` doc.
- **Shadow Updates**: Blocked — `keys().hasAll(...) && keys().hasOnly(...)` on create, `diff(existing()).affectedKeys().hasOnly(...)` + full `isValid*()` on update.
- **Resource Poisoning**: Blocked — `isValidId()` caps IDs at 128 chars alphanumeric/`_`/`-`; every string field enforces explicit `.size()` bounds; price and sortOrder enforce numeric min/max.
- **URL Safety**: Blocked — `isSafeImageUrl()` permits only relative `/src/assets/...` paths or `https://` URLs; `isSafeInstagramUrl()` enforces `https://(www.)instagram.com/...`.
- **Single-Doc Settings Lock**: `/settings/{settingId}` restricts writes strictly to `settingId == 'business'`, no `list`, no `delete`.
