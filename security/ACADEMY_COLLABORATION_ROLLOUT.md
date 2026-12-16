# Academy cloud collaboration rollout (disabled by default)

The private Learning Workspace remains functional with the existing account-scoped personal bank. The new capstone and shared-classroom panels are gated by `REACT_APP_ACADEMY_COLLABORATION=true`; do not set it until the following are complete.

1. Export/review the **current** production Firestore rules in Firebase Console. Merge the match blocks from `security/academy-collaboration.rules.fragment` inside the existing documents match. It is a fragment, not a full ruleset. Do not replace existing rules or allow broad wildcard access. Firestore allow rules are ORed, so overlapping permissive matches must be removed or narrowed before using these collections.
2. Use a trusted Firebase Admin SDK environment to set the `academyInstructor: true` custom claim only for verified instructors. Do not use a browser-editable profile role. Require a token refresh after changes. Never put service-account keys in React environment variables.
3. Test in a separate Firebase project/emulator with unrelated accounts, an invited member, owner and an instructor. Confirm unauthorized reads and writes fail, including student grade changes, self-issued credentials, certificate issuance before a passing paper and independent instructor verification, forged member/response identities, and access after membership revocation. Test queries with production indexes and Firestore limits.
4. Only after the tests pass, set the public build flag in the intended Vercel environment and rebuild. The flag is not authorization; deployed rules are the enforcement layer.

## Workflow
Students submit a title and research paper (client minimum 2,500 words; rules enforce bounded string size, not word count). Instructor assigns a score and feedback, with thresholds 70% Associate / 75% Diploma. The instructor must independently verify requirements, including prerequisite certificates and focus integrity. A separate immutable non-accredited completion record can then be issued. The record is not an accredited degree or externally authenticated PDF. Students can view their own issued records. Certificate PDF/PNG generation, revocation and public verification are not implemented.

Classroom owners create a class, explicitly add a member using the member's Firebase account UID, and privately share the classroom ID. Members may read assignments and submit their own response; classroom owners read responses. UID is an identifier, not a credential. No email invitations, group leaderboard, consent/acceptance, group discovery or instructor dashboard analytics are implemented. Membership revocation is supported in the rules but not yet surfaced in the UI. Do not use for real student information until privacy and retention procedures are reviewed.

## Verification
This repository does not contain the currently deployed rules. No production rules or custom claims were changed. The client feature remains disabled unless the rollout flag is deliberately enabled.
