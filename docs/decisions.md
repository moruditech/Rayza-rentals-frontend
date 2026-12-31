# Decisions

## 2026-12-26: inline scripts are allowed on the tenant site

The architecture document (section 14) says no inline scripts. Next.js writes inline scripts into each
page. Blocking them needs a new code on every request, which stops pages being cached. Speed on 3G
matters more, so the tenant policy allows inline scripts. The two dashboards do not allow them.

## 2026-12-26: small changes from the prototypes

- Small buttons, menu items and section chips are 44 px high on phones (NFR-U1).
- Sidebar group labels and the dark-mode "System status" badge have more contrast (WCAG 2.2 AA).

- Legal pages (About, Safety guide, Terms, Privacy) rewritten and a POPIA terms page added at /popia, on request. Company details are in COMPANY in packages/content/src/pages.ts. The text still needs legal review.

## 2026-12-31: the tenant JavaScript limit is 170 KB

The architecture document (section 15) said about 60 KB. Next.js alone is larger than that; the search
page sends about 154 KB. The 500 KB limit for the whole page is unchanged.
