# API specification changes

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
