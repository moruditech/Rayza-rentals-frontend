# API specification changes

## 2027-01-02: tenant and privacy

- `GET /api/listings` takes `utilitiesOnly`, `sharing` and `availableBy`; facets add `utilities` and `sharing`.
- New: `POST /api/waiting-list/confirm`, `POST /api/area-alerts`.
- A waiting list address counts only after it is confirmed.

## 2027-01-01: listings and admin

- `POST /api/me/listings/{id}/copy`, `POST /api/admin/listings/{id}/lift-suspension`, `POST /api/admin/data-export`.
- `PATCH` and photo calls now accept rented rooms.

## 2026-12-31: rent

- A room can have several tenants. `GET /api/me/rent/{listingId}` returns `tenancies`.
- Tenant routes moved to `/api/me/rent/{listingId}/tenants/{tenantId}`.
- New: opening balance, deposit, charges, statement, `GET /api/me/rent-overview`.
- Payments and receipt checks add `kind` and `balanceCents`.

## 2026-12-31: accounts

- `DELETE /api/me` now needs `password`.
- `PATCH /api/admin/team/{id}` also takes `fullName` and `email`.
- New: `POST /api/me/email`, `POST /api/auth/confirm-email`,
  `POST /api/admin/auth/{confirm-email,forgot-password,reset-password}`, `PATCH /api/admin/me`,
  `POST /api/admin/me/{password,email}`, `POST /api/admin/landlords/{id}/send-reset`,
  `PATCH /api/admin/landlords/{id}`.

## 2026-12-30: rent receipt check

- New: `GET /api/receipts/{code}` (public, limited to 30 an hour per visitor).
- Each payment adds `code`, `landlord`, `room` and `changedOn`.
- Receipt records stay for 12 months after move-out or room deletion.

## 2026-12-30: system status

- `GET /api/admin/system/status` is for super admins only, and adds `storageProvider`
  (`cloudinary`, `r2` or null).
- `assetsUrl` is `ready` when Cloudinary is used.

## 2026-12-30: staff roles and accounts made by staff

- `Account` has `staffRole`. `AdminLandlord` has `invited`. New schema `Staff`.
- New: `GET|POST /api/admin/team`, `PATCH /api/admin/team/{id}`, `POST /api/admin/team/{id}/invite`,
  `POST /api/admin/landlords`, `POST /api/admin/landlords/{id}/invite`,
  `POST /api/auth/accept-invite`, `POST /api/admin/auth/accept-invite`.
- Administrator sign-in needs the emailed code, except for a super admin who has not turned
  two-step on. `/api/admin/security/two-step/*` is for super admins.
- A route under `/api/admin` answers 403 when the role does not allow it.

## 2026-12-29: review changes while the room stays live

- A published room with changes to rent, photos, area, property, address or numbers keeps its status.
  Listings have `changesPending`. Tenants see the approved version until the decision. A lower rent shows at once.
- `AdminListing` has `mobileCheck`, `whatsappCheck` and `previous`.
- New: `POST /api/admin/listings/{id}/number-confirmed`, `GET /api/saved-listings`.

## 2026-12-28: towns

- A town created by `POST /api/admin/locations` starts with `active: false`.
- `GET /api/locations` leaves out the areas of a town that is not active.

## 2026-12-28: coming soon, waiting list and rent tracker

- New: `POST /api/me/listings/{id}/coming-soon`, `GET /api/me/waiting-list`,
  `POST /api/listings/{slug}/waiting-list`, `POST /api/waiting-list/unsubscribe`.
- New: `GET /api/me/rent`, `GET|POST|DELETE /api/me/rent/{listingId}`,
  `POST /api/me/rent/{listingId}/payments`.
- New: `PATCH /api/me/rent/{listingId}`, `PATCH|DELETE /api/me/rent/{listingId}/payments/{paymentId}`.
- Room cards, public rooms and listings have `freeFrom`. A public room has `taken`.

## 2026-12-27: relist a rented room

- New: `POST /api/me/listings/{id}/relist`. Returns the listing as `active`, or `pending_review` if
  contact numbers or property details changed while it was rented.

## 2026-12-27: other included items

- Listings and public rooms have `otherInclusions`: up to 10 items of 100 characters each, in the
  landlord's words, next to the fixed `inclusions`.

## 2026-12-27

Two-step sign-in is now an optional 6-digit code by email, for landlords and administrators.

- `POST /api/auth/login` and `POST /api/admin/auth/login` return `twoStep` and `challenge` when a code
  is needed.
- New: `/api/auth/login/code`, `/api/auth/login/resend`, `/api/admin/auth/login/code`,
  `/api/admin/auth/login/resend`, `/api/me/two-step/*` and `/api/admin/security/two-step/*`.
- Removed: `POST /api/admin/auth/totp`.
- `Account` has `twoStep`.

## 2026-12-23 (second)

- `rules` on rooms changed from text to a list of text.
- Search counts and the rent histogram are now described.

## 2026-12-23

First snapshot of `openapi.json`, from the amended backend delivered the same day.

## 2026-12-24

`GET /api/availability/{token}` also returns `roomType` and `rentCents`.

`POST /api/me/listings/{id}/renew` also works on a live listing, to confirm it is still available
(no change to openapi.json).

## Phase 6 (no change to openapi.json)

Links the API puts in emails to landlords. The landlord site serves these paths:

- `/verify-email?token=…`
- `/reset-password?token=…`
- `/confirm-availability?token=…`
- `/dashboard`

## Phase 5 (no change to openapi.json)

The API calls the tenant site: `POST /_internal/revalidate` with header `x-revalidate-secret`, no body,
204 on success. Flags on `/api/listings/{slug}/unavailable` no longer hide a room.

## Phase 9

`GET /api/admin/reports`: each report's `room` now includes `roomType` (string or null).

## Phase 10

- Administrator sessions now end after `ADMIN_IDLE_MINUTES` (default 15) without a request. The next
  request gets 401 `UNAUTHENTICATED`. No endpoint or field changed.
