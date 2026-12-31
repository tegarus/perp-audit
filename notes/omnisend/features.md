# omnisend — feature and endpoint map

Walked as a normal user in the first account before anything was probed. A feature you
never opened is a feature you cannot test, so the map comes first.

## Account setup

- Two workspaces, both owner role, both self-owned. Deliberately no restricted role at first
  pass — the object-level checks do not need one, and an invite email is a second moving part.
- Free trial. Enough for contacts, segments, campaigns and imports; exports capped.

## Features walked

| Feature | Path | Methods | Request captured? |
| --- | --- | --- | --- |
| contact list | `/app/#/contacts-main` | GET | yes |
| single contact create | `/REST/oneByOne/v1/add` | POST | yes |
| single contact update | `/REST/oneByOne/v1/update` | PUT | yes |
| bulk import | `/REST/fileImport/v1/imports/*`, `startImport`, `finalize` | POST | yes |
| exports page | `/app/#/contact-data-exports` | GET | page only |
| segments | `/app/#/segments` | GET, POST | yes |

## Object identifiers in use

| Identifier | Where it appears | Shape |
| --- | --- | --- |
| `contactID` | every contact read and write | 24-char hex |
| `brandId` | every scoped request, and in the session | 24-char hex |
| `importID` | importer start/finalize/status | 24-char hex |
| `segmentID` | segment read and edit | 24-char hex |
| email address | contact keys, and the only identifier a merchant controls | email |

Confirmed for the chain: all of them are opaque, none are derived from the caller. Email is
the exception — it is the one identifier two different merchants can legitimately arrive at
with the same value, which is where the finding sat.

## Secondary flows

Import and export both opened. Export page renders but the download path was not driven to
completion. Invite, revoke, seat change, deletion, API key, webhook and custom domain were
not touched.

## Notes

The import UI asks what to do with repeating contacts and offers "Update subscription status
and contacts' properties" as the default. That question is what made the mismatch worth
chasing — the answer it implies is the one that does not happen for a repeat held elsewhere.
