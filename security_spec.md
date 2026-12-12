# DealFlow Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. Public `companies/{companyId}` documents NEVER store `contactPhone` or `contactEmail`. PII resides strictly in `/companies/{companyId}/private/contact` (owner-only) and `/connectionRequests/{requestId}/sharedContacts/{uid}` (unlocked only when `status` is `'in_discussion'` or `'closed'`).
2. Each authenticated user may create at most one real shop (`companyId == request.auth.uid`, `demo == false`, `verified == false`, `reportCount == 0`, `responseRate == 0`, `status == 'active'`).
3. Only the owning `ownerUid` may edit or delete their non-demo shop, and they cannot forge `verified: true`, `demo: true`, `ownerUid`, `createdAt`, or `reportCount`.
4. Non-owners may only increment `reportCount` by `1` atomically alongside creating `/companies/{companyId}/reports/{request.auth.uid}`, flipping `status` to `'pending'` once `reportCount >= 3`.
5. `connectionRequests/{requestId}` can only be read or listed by `fromOwnerUid == request.auth.uid` or `toOwnerUid == request.auth.uid`.
6. Both `fromCompanyId` and `toCompanyId` must exist in `/companies`, and on `create` the caller must own `fromCompanyId`.
7. Once a connection request reaches `'closed'` or `'declined'`, its `status` is terminal and cannot transition further.
8. All `createdAt` and `updatedAt` timestamps must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. **PII Leak Read**: Non-owner attempts `get` on `/companies/uid1/private/contact`.
2. **Pre-Accept Contact Read**: Sender attempts `get` on `/connectionRequests/req1/sharedContacts/uid2` while `status == 'requested'`.
3. **Self-Verify Escalation**: Shop owner creates or updates `/companies/uid1` with `verified: true`.
4. **Multi-Shop Spam**: User `uid1` attempts to create `/companies/uid1-second-shop` with `demo: false`.
5. **Owner Spoofing**: User `uid1` attempts to create `/companies/uid1` with `ownerUid: 'uid2'`.
6. **Shadow Ghost Field**: User `uid1` includes `{ isAdmin: true }` in `/companies/uid1` create payload.
7. **ID Poisoning**: User submits a 200-char or slash-containing `requestId` to `/connectionRequests/{id}`.
8. **Timestamp Forgery**: User passes backdated `createdAt` instead of `request.time`.
9. **Blanket Request List**: User `uid3` runs unfiltered `list` on `/connectionRequests` without `where('fromOwnerUid' | 'toOwnerUid', '==', uid3)`.
10. **Terminal State Bypass**: Receiver attempts to change a `'declined'` or `'closed'` request back to `'in_discussion'`.
11. **Report Inflation**: User `uid2` attempts to set `reportCount: 3` directly on `/companies/uid1` without creating `/reports/uid2` or incrementing by 1.
12. **Contact Inquiry Snooping**: Any client attempts `get` or `list` on `/contactMessages`.
