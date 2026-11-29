<p align="center">
  <img src=".github/assets/readme/hero.svg" width="740" alt="Snippo — Your code. Always within reach.">
</p>

<h1 align="center">Cloud-Connected Code Snippet Manager</h1>
<p align="center">Save, organize, and reuse code across your private web library and VS Code.</p>

<p align="center">
  <img src=".github/assets/readme/badges.svg" width="586" alt="Python 3.12, Flask, TypeScript, Supabase, Vercel, VS Code">
</p>

<p align="center"><strong><a href="https://snippet-manager-tan.vercel.app">Explore Snippo ↗</a> · <a href="https://marketplace.visualstudio.com/items?itemName=dineshkaarthik.snippo-code-snippets">Install VS Code Extension ↗</a></strong><br>
<sub>Personal developer tool · MIT licensed</sub></p>

<h2 align="center">What Snippo offers</h2>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/features-dark.svg">
    <img src=".github/assets/readme/features.svg" width="740" alt="Personal cloud library. Save private snippets and access them from your browser and editor. VS Code integration. Search, insert, and save selected code without leaving the editor. Snippet organization. Categories, languages, favorites, search, and flexible library filters. Reusable templates. Shared starters and linked, editable native VS Code placeholders. Developer workflow. Recently used snippets and custom shortcuts for faster reuse. Account protection. Verified accounts, OAuth with PKCE, and database-level isolation.">
  </picture>
</p>

## Get started

1. Open the [web library](https://snippet-manager-tan.vercel.app), create an account, and verify your email.
2. Install [Snippo - Code Snippets](https://marketplace.visualstudio.com/items?itemName=dineshkaarthik.snippo-code-snippets) in a compatible VS Code Desktop installation.
3. Run **Snippo: Sign In** from the Command Palette and approve access in your browser.
4. Create a snippet on the website or select code in VS Code and choose **Snippo: Save Selected Code**.

No local server or database is needed to use the hosted service.

### Web library

Create, edit, duplicate, delete, and copy personal snippets. Organize them by category and language, mark favorites, and sort or filter the library. Choose a light or dark theme. Four shared Python starters are available: Hello World, Loop Through a List, Function Template, and Exception Handling. Hide or restore shared defaults without changing other users' libraries.

### VS Code commands

| Command | Windows / Linux shortcut |
| --- | --- |
| Snippo: Show Snippets | `Ctrl+K`, then `Ctrl+Shift+1` |
| Snippo: Search Snippets | `Ctrl+K`, then `Ctrl+Shift+2` |
| Snippo: Insert Snippet | `Ctrl+K`, then `Ctrl+Shift+3` |
| Snippo: Save Selected Code | `Ctrl+K`, then `Ctrl+Shift+4` |

Focus the editor before using a shortcut. Insert requires a writable editor, and Save requires a single nonempty selection. Sign In and Sign Out are also available from the Command Palette. All bindings can be customized in VS Code.

For macOS shortcuts, native templates, sign-in, and troubleshooting, see the [extension guide](vscode_extension/README.md).

<h2 align="center">Architecture</h2>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/readme/architecture-dark.svg">
    <img src=".github/assets/readme/architecture.svg" width="740" alt="Web browser and VS Code connect to Flask on Vercel via HTTPS. Flask accesses Supabase PostgreSQL using a dedicated role and verifies identity with Supabase Auth. VS Code also uses OAuth with PKCE directly with Supabase Auth.">
  </picture>
</p>

The Flask backend is the only snippet-data interface. The extension never connects directly to PostgreSQL. Supabase Auth manages identity, and the application enforces account ownership alongside database-level policies. Both the Vercel execution region and the hosted database are in Tokyo to reduce inter-service network latency.

| Layer | Technology |
| --- | --- |
| Backend | Python, Flask, psycopg2 |
| Web interface | Jinja2, HTML, CSS, vanilla JavaScript |
| Data and identity | Supabase PostgreSQL, Supabase Auth |
| Editor integration | TypeScript, VS Code Extension API |
| Hosting and source control | Vercel, GitHub |

## Development

Use a dedicated, isolated Supabase environment for local development and testing. Never point fixtures or migrations at a live user database.

```bash
git clone https://github.com/FunDood155/snippet_manager.git
cd snippet_manager
python -m venv .venv
```

Activate the environment (Windows PowerShell: `.venv\Scripts\Activate.ps1`; Windows Git Bash: `source .venv/Scripts/activate`; macOS/Linux: `source .venv/bin/activate`), then install dependencies:

```bash
python -m pip install -r requirements.txt
```

Copy [`.env.example`](.env.example) to `.env` and configure your isolated Auth project, session key, OAuth client and dedicated `snippet_app` database login. Review the [authentication setup](https://github.com/FunDood155/snippet_manager/blob/7acef08f85819d58cafe541a74bf683413976594/docs/authentication.md), [public authentication guide](https://github.com/FunDood155/snippet_manager/blob/7acef08f85819d58cafe541a74bf683413976594/docs/public-authentication.md), [security remediation rollout](https://github.com/FunDood155/snippet_manager/blob/7acef08f85819d58cafe541a74bf683413976594/docs/security-remediation.md), and [versioned migrations](https://github.com/FunDood155/snippet_manager/tree/7acef08f85819d58cafe541a74bf683413976594/database/migrations/) in the pinned technical archive together. These historical documents refer to older layout paths: SQL now lives under `database/` on the archive branch, and older setup checkpoints do not by themselves initialize the latest schema. Do not use the retired SQLite importer for current setup.

After configuring the environment and schema:

```bash
python app.py
```

For extension development (Node.js 24):

```bash
cd vscode_extension
npm ci --ignore-scripts
npm test
npm run package
```

The package command builds a VSIX for local installation. It does not publish to Marketplace.

### Testing

Backend tests use disposable PostgreSQL and synthetic identities; follow the test fixture configuration in [the test suite](tests/test_authentication.py) before running them. The SQL history is kept in the permanent [technical archive](https://github.com/FunDood155/snippet_manager/tree/7acef08f85819d58cafe541a74bf683413976594). From the repository root, retrieve the exact archive snapshot once in the ignored test directory (use a fresh directory, not a live database checkout):

```bash
git init .test-archive
git -C .test-archive fetch --depth 1 https://github.com/FunDood155/snippet_manager.git 7acef08f85819d58cafe541a74bf683413976594
git -C .test-archive -c core.autocrlf=false checkout --detach FETCH_HEAD
```

The tests default to `.test-archive/database`, or accept an explicit `SNIPPET_TEST_SQL_ROOT` pointing to an identical archived SQL directory. Each of the 13 SQL files is checked against the [pinned manifest](tests/migration_manifest.json) before use. GitHub Actions retrieves the same commit; application startup never downloads or applies migrations.

```bash
python -m unittest discover -s tests -v
node --test tests/test_vscode_launch.cjs
cd vscode_extension
npm test
```

Snippo has been developed with automated backend, database isolation, browser, and extension regression checks. Final security hardening and release verification are tracked separately from the currently published service.

## Privacy and support

- Authentication is required for personal snippets. Shared starters are read-only to ordinary users.
- Selected code is uploaded only after explicit confirmation. Avoid storing passwords, API keys, or other secrets in snippets.
- Tokens are handled through server-side session storage and VS Code SecretStorage. Never commit environment files or runtime database credentials.
- To request account deletion, use **Request account deletion** in the web library or email [snippo.support@gmail.com](mailto:snippo.support@gmail.com) from your registered address. Do not include tokens, verification codes, passwords, or snippet contents.

For maintainers, see the [archived account-deletion runbook](https://github.com/FunDood155/snippet_manager/blob/7acef08f85819d58cafe541a74bf683413976594/docs/account-deletion.md).

Report issues through [GitHub Issues](https://github.com/FunDood155/snippet_manager/issues), with sensitive information removed.

## Project background

Snippo began as a Python terminal utility, evolved through JSON and SQLite persistence, and grew into a hosted full-stack application with a REST API, PostgreSQL, authentication, and a published editor extension. The project demonstrates incremental software development, secure data access, cloud deployment, and developer-tool integration.

## License

Licensed under the [MIT License](LICENSE).

<div align="center">
  <strong>Snippo</strong> · Your code. Always within reach.
</div>
