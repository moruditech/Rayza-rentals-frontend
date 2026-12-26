# Checks before release

The automated tests cover journeys, failures, size and accessibility rules. These need a person.

## Browsers and phones

- [ ] Safari on a real iPhone
- [ ] Chrome on a mid-range Android phone, on mobile data
- [ ] Firefox and Edge on a computer
- [ ] WhatsApp and Call buttons open the right app
- [ ] Photo upload from the camera and the gallery

## Keyboard (every page)

- [ ] Tab reaches every control in reading order, with a visible outline
- [ ] Enter and Space work on buttons and menus
- [ ] Escape closes dialogs and menus, and focus returns to where it was

## Screen reader (VoiceOver or TalkBack)

- [ ] Search, open a room, get the number
- [ ] Register, sign in, add a room with photos
- [ ] Approve a listing
- [ ] Errors and confirmations are read out

## Security and hosting

- [ ] `npm audit` shows nothing high or critical
- [ ] Each live site sends the headers in `packages/config/security.mjs`
- [ ] The browser console shows no Content Security Policy errors
- [ ] `ADMIN_IDLE_MINUTES` (API) matches `VITE_IDLE_MINUTES` (admin)
