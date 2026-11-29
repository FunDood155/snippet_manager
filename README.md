# Snippo — Technical archive

This permanent branch preserves the documentation and database schema history from the [pre-restructure source snapshot](https://github.com/FunDood155/snippet_manager/tree/e9f97f8facdeb72c20fdf721fa2c1bebdcf222e0). It contains no runtime database exports. It is not a deployable application branch.

## Contents

- [Database migrations](database/migrations/): ten original SQL files, in filename order, with the three historical rollback scripts under [database/](database/). The security migration `20261129020000_security_remediation.sql` is included; its presence here does not mean it has been applied to Production.
- [Technical documentation](docs/): six historical setup and operational documents, including [security remediation](docs/security-remediation.md) and [account deletion](docs/account-deletion.md).
- [User guide](USER_GUIDE.md): historical guide. Use the active application's README and extension guide for current user workflows.
- [Retired importer](migrate.py): preserved for reference only; do not use it to initialize current databases.

Migration files and rollback scripts retain their original bytes and filenames. The former `supabase/` directory is now `database/`. Historical documents may refer to old paths or checkpoints; their original source snapshot remains linked above. Apply migrations only to an explicitly authorized environment, with prerequisites, ordering, backup and compatibility verified. Never execute old rollback scripts on a live database merely to test them.

## Preserved files

| Original path | Archive path | Original Git blob ID |
| --- | --- | --- |
| `LICENSE` | `LICENSE` | `180a2a3250ff54970af9a9ec47cf4044df1ece41` |
| `USER_GUIDE.md` | `USER_GUIDE.md` | `78a3dc444aa59706be3ed2031b0cb770d8586983` |
| `docs/account-deletion.md` | `docs/account-deletion.md` | `c69606b70ec4885b17bfa100d1551ef0417ed908` |
| `docs/authentication.md` | `docs/authentication.md` | `6c35f4c8c9647ab2d424d5f0163a63cbe4c1635a` |
| `docs/marketplace-readiness.md` | `docs/marketplace-readiness.md` | `ce1d9cb423ee6835084104626bef7a425b776ef2` |
| `docs/public-authentication.md` | `docs/public-authentication.md` | `d6c7ef6fd57f452ec576625b7b231cda51fa3f2b` |
| `docs/security-remediation.md` | `docs/security-remediation.md` | `056d03d194a04b1f559d2b97929e18b06ca53c18` |
| `docs/shared-default-snippets.md` | `docs/shared-default-snippets.md` | `8724531429a164836526b84d95c1f36271da3c56` |
| `migrate.py` | `migrate.py` | `afc774a12784a830ddcfe9d0145a7c7db7cc2489` |
| `supabase/migrations/20261126000000_snippet_ownership.sql` | `database/migrations/20261126000000_snippet_ownership.sql` | `3f90d979dcc11176d342297d73e12bfe95233c06` |
| `supabase/migrations/20261126000100_default_starter_snippets.sql` | `database/migrations/20261126000100_default_starter_snippets.sql` | `758771053ef187fdf347c6d02e7320e76098b393` |
| `supabase/migrations/20261126005226_public_authentication.sql` | `database/migrations/20261126005226_public_authentication.sql` | `caeedde517fc557e11423c8020c90241a03690c7` |
| `supabase/migrations/20261127193609_shared_default_snippets.sql` | `database/migrations/20261127193609_shared_default_snippets.sql` | `db56c00dba0e176d568093e95cca505601c86a5a` |
| `supabase/migrations/20261127193616_retire_starter_copies.sql` | `database/migrations/20261127193616_retire_starter_copies.sql` | `c44d0111dad54c89f93a40250f2294e5d750518c` |
| `supabase/migrations/20261127201346_hidden_default_snippets.sql` | `database/migrations/20261127201346_hidden_default_snippets.sql` | `ee9b53b112f7c594228c1bbd7b02a13b18d267da` |
| `supabase/migrations/20261127205049_snippet_favorites_and_editing.sql` | `database/migrations/20261127205049_snippet_favorites_and_editing.sql` | `53d8e0bf100c7adbd2f018cc76b4abf9af871217` |
| `supabase/migrations/20261128134000_developer_productivity.sql` | `database/migrations/20261128134000_developer_productivity.sql` | `aa692f8659cff991d7654f4b4dd0e713227b9ad1` |
| `supabase/migrations/20261128144000_default_snippet_templates.sql` | `database/migrations/20261128144000_default_snippet_templates.sql` | `f12cb0177a787eeefcb30080577b4bae975d593c` |
| `supabase/migrations/20261129020000_security_remediation.sql` | `database/migrations/20261129020000_security_remediation.sql` | `888c8af965d0d768e72e45024b4cf26857e719f2` |
| `supabase/rollback_public_authentication.sql` | `database/rollback_public_authentication.sql` | `67b798a6fd754497449c11fd4bd8de26d071d534` |
| `supabase/rollback_starter_snippets.sql` | `database/rollback_starter_snippets.sql` | `9062791610419335a47560210db09f001d15ef37` |
| `supabase/rollback_wp01.sql` | `database/rollback_wp01.sql` | `024badb968d713e42beac273432f7bd9aaae7f8b` |

All listed files are retained unchanged from the snapshot, including the MIT license. The live project and approved README are on their separate application branches.
