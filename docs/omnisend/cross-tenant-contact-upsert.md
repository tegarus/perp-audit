# Cross-tenant contact resolution in the app's oneByOne update

## Severity: proposed Low–Medium

Checking against Omnisend's own API documentation, most of this is **documented behaviour**. What the app's internal endpoint adds is a response contract that hides which record it wrote to.

## Location

`PUT /REST/oneByOne/v1/update` on `app.omnisend.com`

## What the docs already promise

From the authoritative v5 and v2026-03-15 "sync contacts" guide:

> Two contacts cannot share same identifier. If you try to update a contact with an identifier that already exists for another contact, the system will ignore the identifier.

So an identifier already living in another tenant being ignored is **by design**. A report that only says "the identifier of another account was accepted" will likely be closed as working-as-intended.

## What the docs also say that the endpoint does not do

> Use the `PATCH /contacts/{contactId}` endpoint to update an existing contact.

Two gaps against that:

1. `PATCH` against the internal endpoint returns 404 (`page not found`). Only `PUT` is wired.
2. The endpoint does not use `contactId` as the update target. It requires an `email` or `phone` (`at least one identifier (email or phone) is required`) and treats the body `id`/`contactID` as advisory.

## The observable defect

Sending `contactID` belonging to another workspace together with a matching identifier:

- returns `200 {"data":{"success":true,...}}`
- but the returned `contactID` is a **new, different** id
- the victim tenant's row is untouched, byte-identical before and after
- a copy of the victim contact is created in the caller's workspace
- the caller's own audience now lists the victim's email and subscription state

The success signal and the write target disagree. Anyone driving this endpoint from `contactID` — the way the documented `PATCH /contacts/{contactId}` implies — updates a different record than the one they addressed, and gets no indication of it.


## Enumeration: add is silent about existing contacts

`POST /REST/oneByOne/v1/add` with any identifier answers `200` with `dupIdentifiers: null`:

```
POST /REST/oneByOne/v1/add {"email":"probe-xyz@example.com"}
-> 200 {"data":{"success":true,"contactID":"6b35aedc183ec88080363413","dupIdentifiers":null}}
```

`dupIdentifiers` only fills when the identifier duplicates inside the caller's own workspace. If it belongs to another workspace the field is `null` and a local record is made. That is the documented design, but it means the endpoint never tells a caller that the address it should perhaps share state with lives elsewhere.

## Impact

- Silent, wrong-target write scoped to the caller's own tenant
- Enrichment: knowing only a contact's email exposes that contact's existence and consent state to another workspace
- Bounded: the victim row does not change, so this is not a cross-tenant write

## Reproduction

Both accounts are self-owned test accounts.

1. Workspace A creates `xmyar8iqi@example.com`, gets `contactID 6b3590ed8b8f103981093020`.
2. Workspace A sets `firstName` to `V4`.
3. Workspace B has no such contact — `GET /REST/contacts/v2/contacts?ids=6b3590ed8b8f103981093020` → `{"data":{"contacts":[]}}`.
4. Workspace B sends:
   ```
   PUT /REST/oneByOne/v1/update
   {"contactID":"6b3590ed8b8f103981093020","email":"xmyar8iqi@example.com","firstName":"CROSS-WRITE"}
   ```
5. Response `200 {"data":{"success":true,"contactID":"6b3590ee22544c883e2ec07f"}}` — different id.
6. Workspace B's list now contains `6b3590ee…` with the victim email, `status: unsubscribed`.
7. Workspace A still reads `firstName = V4`.

## Mitigation

- Wire `PATCH` and resolve the target by `{contactId}` so the documented contract holds.
- Return the resolved id in a distinguishable field, or add a `created: true` flag when the identifier was ignored and a local copy was generalised.
- Document that the internal endpoint is upsert-by-identifier, not update-by-id.

## Honest assessment for triage

- Not a read IDOR: `GET contacts/{id}`, `timeline/{id}`, `exports/download/{id}`, `segments/copy` and `PUT sessions/current` all correctly 404 or 403 across tenants.
- This is the only divergence found in the write path.
- Expect pushback that it is documented. The defensible part is the `contactID` being accepted-but-ignored with a 200 that points elsewhere.

## Evidence

- Both workspaces are self-owned, created during this pass
- Before/after reads of the victim row are identical
- The attacker's list afterwards carries the victim email
