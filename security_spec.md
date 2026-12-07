# Security Specification: Bahasa - The World Language Adventure

## 1. Data Invariants
1. A `PlayerSave` document at `/users/{userId}/save/profile` can only be read, created, or updated by its authenticated, email-verified owner (`request.auth.uid == userId`).
2. `PlayerSave.uid` and `PlayerSave.createdAt` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
3. `PlayerSave` bounded arrays (`unlockedRegions`, `ownedCostumes`, `ownedDecor`, `placedDecor`, `ownedVinyls`, `gardenPlots`, `learnedVocabIds`, `learnedGrammarIds`, `completedQuests`, `dailyQuestsCompleted`, `achievements`, `trophies`) are strictly size-capped (`<= 200` max, gardenPlots `== 4`) to prevent resource exhaustion.
4. `LeaderboardEntry` documents at `/leaderboard/{entryId}` contain zero PII, are immutable once created (`update` and `delete` denied), must have `uid == request.auth.uid`, `isPublic == true`, `score` in `[0, 50000]`, and `createdAt == request.time`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Save Read**: Unauthenticated `GET /users/userA/save/profile` -> Denied (`request.auth == null`).
2. **Cross-User Save Read**: User B `GET /users/userA/save/profile` -> Denied (`uid != userId`).
3. **Unverified Email Write**: User A (`email_verified == false`) `CREATE /users/userA/save/profile` -> Denied.
4. **UID Spoofing on Create**: User A sets `uid: "userB"` in `CREATE /users/userA/save/profile` -> Denied.
5. **Shadow Field Injection on Create**: User A includes `isAdmin: true` in `PlayerSave` -> Denied (`keys().hasOnly(...)`).
6. **Shadow Field Injection on Update**: User A includes `ghostFlag: true` in `UPDATE /users/userA/save/profile` -> Denied (`affectedKeys().hasOnly(...)`).
7. **Timestamp Forgery on Create**: User A supplies client-side `createdAt` instead of `request.time` -> Denied.
8. **Immortal Field Tampering on Update**: User A attempts to change `uid` or `createdAt` -> Denied.
9. **Path ID Poisoning**: User A writes to `/users/userA/save/../../hack` or 1.5KB doc ID -> Denied (`isValidId` + `saveId == 'profile'`).
10. **Denial-of-Wallet Array Overflow**: User A sends `learnedVocabIds` with 500 elements -> Denied (`.size() <= 200`).
11. **Leaderboard Score Tampering / Update**: User A attempts `UPDATE /leaderboard/entry1` to inflate score -> Denied (`allow update: if false`).
12. **Leaderboard Fake User Attribution**: User A creates `/leaderboard/entry1` with `uid: "userB"` or `score: 9999999` -> Denied.
