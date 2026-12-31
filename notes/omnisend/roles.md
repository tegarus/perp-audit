# omnisend — role map

Built from the invite flow with the second workspace. Record the delta, then test the block.

| Action | Owner | Admin | Member | Read-only |
| --- | --- | --- | --- | --- |
| view contacts | Y | ? | ? | ? |
| export contacts | Y | ? | ? | ? |
| create campaign | Y | ? | ? | ? |
| edit template | Y | ? | ? | ? |
| invite member | Y | ? | ? | ? |
| revoke member | Y | ? | ? | ? |
| API key read | ? | ? | ? | ? |
| billing | ? | ? | ? | ? |
| SSO / auth settings | ? | ? | ? | ? |

Legend: `Y` allowed, `N` blocked in the UI, `?` not seen yet.

Only the owner row is filled. Both accounts were owner, so the whole restricted column is
still open — that is the largest untouched surface on this target, and the reason the pass
has not run its course.

## Candidate routes

Endpoints only an admin can reach are the ones to replay with the member token, and vice
versa. None recorded yet; this needs the restricted account first.

## Notes

Two owner workspaces still test object-level authz between tenants — swapping a `contactID`
or `brandId` for the other tenant's. They test nothing about privilege deltas inside one.
