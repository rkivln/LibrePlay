# Security Specification — LibrePlay Index Firestore Rules

## 1. Data Invariants
1. **Owner-Only Profiles & Bookmarks**: Only an authenticated, email-verified user matching `{userId}` may read, create, update, or delete `/users/{userId}` or `/users/{userId}/bookmarks/{gameId}`. No PII (`email`, `phone`, `address`) is stored in Firestore.
2. **One Review Per User Per Game**: Review document IDs under `/gameStats/{gameId}/reviews/{userId}` MUST match `request.auth.uid` and `incoming().userId == request.auth.uid`.
3. **Atomic Aggregate Integrity**: Every create, update, or delete on `/gameStats/{gameId}` MUST correspond atomically (`getAfter` / `existsAfter`) to an exact `rating` delta on the caller's `/gameStats/{gameId}/reviews/{request.auth.uid}` document.
4. **Strict Keys, Types & Timestamps**: Every document validates exact required/allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, integer ranges (`1 <= rating <= 5`), and server timestamps (`request.time`).
5. **Path ID Hardening**: All `{userId}` and `{gameId}` path variables are validated against strict regexes (`^[a-zA-Z0-9_\\-]+$` and `^[0-9]+$`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Review Create**: Anonymous client writes `/gameStats/540/reviews/fakeUid`.
2. **Unverified Email Spoof**: Signed-in user with `email_verified: false` attempts review or bookmark write.
3. **UID Spoofing on Review**: User `alice` writes `/gameStats/540/reviews/bob` or sets `userId: "bob"` inside `/gameStats/540/reviews/alice`.
4. **Shadow Ghost Field**: User includes `isVerified: true` or `role: "admin"` in `UserProfile` or `GameReview` payload.
5. **Out-of-Range Rating**: User submits `rating: 99` or `rating: 0` or `rating: 4.5` (float) in `GameReview`.
6. **Aggregate Score Tampering**: User updates `/gameStats/540` with `ratingSum: 5000` without an atomic matching `reviews/{uid}` delta.
7. **Cross-User Bookmark Read**: User `alice` reads or lists `/users/bob/bookmarks`.
8. **Cross-User Bookmark Write**: User `alice` writes `/users/bob/bookmarks/540`.
9. **Orphaned Bookmark Write**: User creates a bookmark when `/users/{uid}` does not exist.
10. **Client Timestamp Forgery**: User sends a past or future `Date` for `createdAt` or `updatedAt` instead of `request.time`.
11. **Oversized String Poisoning (DoW)**: User submits a 10KB `comment` or 1.5KB `gameId` path segment.
12. **Immutable Field Mutation**: User updates `createdAt` or `gameId` or `userId` on an existing `GameReview`.
