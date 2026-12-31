# Contacts sharing an identifier across workspaces are silently duplicated

## Severity: proposed Low

Workspace holds are read-only here; both workspaces belong to the same tester, and the
contact ids and the import id below can be replayed from any workspace. Nothing below is
specific to the account it was found on.

Tested across the read path, the single-contact write path and the bulk import path. Everything holds up for the owning tenant; what does not hold up is that no surface tells a caller that the identifier it is using belongs to another workspace.

## Location

`POST /REST/oneByOne/v1/add`, `PUT /REST/oneByOne/v1/update`, `REST/fileImport/v1/imports/*` on `app.omnisend.com`

## What the docs promise

From the v5 / v2026-03-15 "sync contacts" guide:

> Two contacts cannot share same identifier. If you try to update a contact with an identifier that already exists for another contact, the system will ignore the identifier.

> Use the `PATCH /contacts/{contactId}` endpoint to update an existing contact.

If the contract were kept fully, an identifier already present in another tenant would resolve to that contact. It does not, and nothing says so.

## The observable behaviour

All pairs are two workspaces the tester owns.

| Call | Response | What actually happened |
| --- | --- | --- |
| `add` with an address living in the other workspace | `200`, new `contactID`, `dupIdentifiers: null` | third silent duplicate created |
| `add` with the same address twice, same workspace | `200`, existing `contactID`, `dupIdentifiers: null` | correctly deduped, still no signal |
| `update` with the other workspace's `contactID` + address | `200`, **different** `contactID` | local copy, victim row untouched |
| bulk import, `existingContactOption: updateAll`, address in the other workspace | `200 success` | no local record, victim row untouched, no message |
| `startImport` / `finalize` with another tenant's `importID` | `403` / `500` | handled, but 500 not 404 |

The bulk path is the worst case: the UI asks "What do you want to do with repeating contacts?" and offers "Update subscription status and contacts' properties" as the default. For an address that is only repeating **elsewhere**, that update is a no-op with a success answer.

## Impact

- A merchant importing a list that overlaps another workspace ends up with contacts that look imported but never received the update. No error, no counter, no flag.
- `update` keyed by `contactID` writes to a different record than the one addressed and reports success.
- `dupIdentifiers` is the field that exists to report exactly this and stays `null` in every case.
- No cross-tenant read or write: the owner's data is never altered.

## Reproduction

1. Workspace A: `add x@example.com` → contact `…919e`, `firstName ORIGINAL`.
2. Workspace B (no such contact): `add x@example.com` → `200`, contact `…b75d`, `dupIdentifiers: null`.
3. Workspace B: import `email,firstName` with that row, `existingContactOption: updateAll` → `200 success`.
4. Workspace A still reads `firstName = ORIGINAL`. Workspace B has no contact with that address afterwards.

## Mitigation

- Populate `dupIdentifiers` when the identifier resolves outside the caller's workspace, and say which workspace holds it.
- In the bulk importer, count and display "repeating in another workspace" separately from "repeating here", or process those rows as inserts when the user selected an update strategy.
- Return `404` rather than `500` for an `importID` outside the caller's workspace.

## Honest assessment for triage

- Everything here is consistent with the documented "identifier ignored" rule, so a report framed as cross-tenant leakage will be closed.
- The defensible part is that the surfaces that promise an update stay silent when the update does not happen.
- Severity is Low. No data crossing, only a false success.

## Evidence

- Both workspaces self-owned. Contact ids `…919e` / `…b75d` and import `…bf5`, truncated so
  the write-up reads without the owning account.
- Victim row byte-identical across all steps.
