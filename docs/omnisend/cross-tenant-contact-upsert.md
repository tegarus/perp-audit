# Cross-tenant contact data pulled into the attacker workspace via oneByOne update

## Severity: proposed Medium

Not a read IDOR — every read path checks ownership. The gap is in the write path, and the effect is that a copy of another tenant's contact lands in the attacker's own audience.

## Location

`PUT /REST/oneByOne/v1/update` on `app.omnisend.com`

## Preconditions

- Two accounts the tester owns (attacker and victim), both authenticated
- The victim contact's email or id

No role on the victim workspace. No invite. No brand header.

## Root cause

The endpoint requires an identifier (`email` or `phone`) and also accepts a `contactID`. When `contactID` belongs to another tenant, the ownership check does not reject it. The update resolves the identifier against the caller's own brand, finds nothing, and instead of failing it materialises a new contact in the caller's workspace seeded from the id — returning its **own** `contactID` in the 200 response.

Because the response id differs from the one sent, callers cannot tell the write landed on a copy. The victim's row is untouched.

## Steps

1. In workspace A create contact `victim-probe@example.com`, note `contactID` `6b3590ed8b8f103981093020`.
2. From workspace B, `PUT /REST/oneByOne/v1/update` with body:
   `{"contactID":"6b3590ed8b8f103981093020","email":"xmyar8iqi@example.com","firstName":"CROSS-WRITE"}`
3. Response: `200 {"data":{"success":true,"contactID":"6b3590ee22544c883e2ec07f"}}` — a different id.
4. Workspace B's `GET /REST/contacts/v2/contacts` now lists `6b3590ee…` with the victim's email, `dateAdded` and subscription state.
5. Workspace A's `GET /REST/contacts/v1/contacts/6b3590ed…` still shows the old `firstName`.

## Expected vs actual

- Expected: either 404 (unknown id for this brand) or a write to the victim's contact
- Actual: 200 success against a locally created copy, victim unchanged, copy remains in the attacker's audience

## Impact

An attacker who knows a contact's email can harvest that contact's existence, opt-in/opt-out state and attributes into their own audience with no invite and no confirmation. Bounded to contacts whose identifier is known; the record does not change for the owner, so the "success" is silent.

## Evidence

- `attacker PUT -> 200`, response `contactID` differs from request
- Attacker list afterwards contains the victim's email
- Owner read before and after is byte-identical for the victim row

## Mitigation

Reject a `contactID` that does not belong to the calling brand (404), or accept it as a cross-tenant reference and update that row. At minimum, return the resolved id and flag that a copy was created.

## Notes

- Known issue? checked, not listed
- Duplicate check: not a public report as of this pass
- Related: `POST /REST/oneByOne/v1/add` accepts a bare email with no `contactID` and creates a local record — the `contactID` is what makes it resolve cross-tenant
