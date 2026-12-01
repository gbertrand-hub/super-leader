# Visitor Journey 360 — implementation and acceptance gates

Status: PROPOSAL ONLY. This branch is not deployed; production remains unchanged.

## Why this is isolated
The connected GitHub main branch has its most recent visible commit dated 2026-11-22, while the working Super Leader code has subsequently advanced. Rebase this proposal onto the actual current local Golden-derived source before touching the database or Vercel.

## Canonical data
- One `crm_clients` contact can link to one `canton_visitors` visitor profile, with many `canton_appointments`.
- One immutable human-readable `visit_reference` per appointment; UUID remains the primary key.
- Reference labels are *not* access tokens. Perform authenticated, site/organization-scoped authorization before returning a search result.
- Once a referral is saved, persist `visit_origin='crm'` and `crm_referred_by` with the actual sender, and return the new or existing appointment ID/ref from the server.
- Search for exact ref before fuzzy name/phone search. No global SQL query exposed client-side.

## Search contract
The authorized server endpoint should normalize spaces/case and strictly validate `^[A-Z0-9]{3,5}-[0-9]{4}-[0-9]{6,}$`; it should return one visit with current status, site, department, host, most recent transition, timestamps, visit origin and responsible user. Avoid exposing feedback tokens and private notes unnecessarily. For missing OR inaccessible references return the same neutral 404. Rate-limit and audit searches.

## Roles
- Owner: all organization sites, auditable operational overrides.
- Host Canton: only Canton visits with check-in, follow-through, feedback tools and operational QR controls; no global role management.
- Referral salesperson: only records they submitted / are assigned to; no check-in or closing.
- Manager: their team referrals and assigned site as explicitly granted; no cross-site blanket access.
- Unknown roles: deny by default.
Verify permissions on the API and RLS (never by menu hiding alone).

## Regression scenarios
1. Referral by Cameroon commercial to Canton; result includes reference and is visible to authorized manager/Owner/Canton reception.
2. Repeat submit of the *same* referral with same site/slot/contact: return existing appointment reference, do not insert duplicate. Concurrent submit test required.
3. New appointment for same visitor on another day: new reference, same linked CRM/visitor.
4. Visitor with no email but same E.164 phone: identify possible match; require confirmation before attaching.
5. Host Canton stays on Canton tabs (Reception, Appointments, Tracking, QR); cannot see all-site admin.
6. Owner may access Canton referral even if created by Cameroon staff.
7. Unauthorized staff searching a known reference receives the same response as a nonexisting one.
8. Changing site or trying to edit reference does not change original reference.
9. Existing 3 appointments retain their UUID/status/visitor/site associations after backfill.
10. Completing a future visit requires an explicit override and reason; avoid accidental completion.
11. Confirm normal create operations succeed under actual authenticated DB role; sequence permissions require targeted review.
12. English and French labels, and mobile/desktop navigation, behave consistently.

## Gates before deploying
- Backup production DB and compare real environment schema, current source and migration history.
- Apply proposal to a staging clone and run each regression scenario; inspect RLS policy semantics.
- Do not infer access from raw user metadata.
- Never expose service-role keys or use a permissive SECURITY DEFINER lookup.
- Deploy application code and migration in an intentionally ordered release with rollback plan.
