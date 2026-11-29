<div align="center">
  <img src="static/images/snippo.png" alt="Snippo logo" width="120" />

  <h1>Snippo</h1>
  <h3>Cloud-Connected Code Snippet Manager</h3>
  <p><strong>Your code. Always within reach.</strong></p>
  <p>Save, organize, and reuse code across a private web library and VS Code.</p>

  <img alt="Python" src="https://img.shields.io/badge/Python-3.12-3776AB?style=flat-square&amp;logo=python&amp;logoColor=white" />
  <img alt="Flask" src="https://img.shields.io/badge/Flask-Backend-343A40?style=flat-square&amp;logo=flask&amp;logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-Extension-3178C6?style=flat-square&amp;logo=typescript&amp;logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth%20%26%20DB-16865B?style=flat-square&amp;logo=supabase&amp;logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Vercel-Hosting-343A40?style=flat-square&amp;logo=vercel&amp;logoColor=white" />
  <img alt="MIT license" src="https://img.shields.io/badge/License-MIT-007ACC?style=flat-square" />

  <p>
    <a href="https://snippet-manager-tan.vercel.app"><strong>Open Snippo</strong></a>
    &nbsp;·&nbsp;
    <a href="https://marketplace.visualstudio.com/items?itemName=dineshkaarthik.snippo-code-snippets"><strong>Install VS Code Extension</strong></a>
    &nbsp;·&nbsp;
    <a href="vscode_extension/README.md"><strong>Extension Guide</strong></a>
  </p>
</div>

---

## What Snippo offers

<table>
  <tr>
    <td width="50%" valign="top"><h3>☁️ Personal cloud library</h3><p>Save code in an account-specific library and access it across your web browser and editor.</p></td>
    <td width="50%" valign="top"><h3>💻 Native VS Code integration</h3><p>Find, insert, and save selected code directly from the editor, with explicit upload confirmation.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><h3>🗂️ Snippet organization</h3><p>Manage categories, programming languages, favorites, search, and library filters.</p></td>
    <td width="50%" valign="top"><h3>🧩 Reusable templates</h3><p>Insert opt-in templates and shared starter snippets with editable, linked native VS Code placeholders.</p></td>
  </tr>
  <tr>
    <td width="50%" valign="top"><h3>⚡ Developer workflow</h3><p>Use recently accessed snippets, customizable keyboard shortcuts, and paginated web views.</p></td>
    <td width="50%" valign="top"><h3>🔐 Account isolation</h3><p>Verified accounts, OAuth with PKCE, server-side authorization, and PostgreSQL row-level security.</p></td>
  </tr>
</table>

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

## Architecture

```mermaid
flowchart LR
    W["Web browser"] -->|"HTTPS · cookie + CSRF"| F["Flask · Vercel"]
    E["VS Code extension"] -->|"HTTPS · bearer token"| F
    E <-->|"OAuth + PKCE"| A["Supabase Auth"]
    F <-->|"Identity verification"| A
    F <-->|"Dedicated database role"| D["Supabase PostgreSQL"]
```

The Flask backend is the only snippet-data interface. The extension never connects directly to PostgreSQL. Supabase Auth manages identity, and the application enforces account ownership alongside database-level policies. Both the Vercel execution region and the hosted database are in Tokyo to reduce inter-service network latency.

| Layer | Technology |
| --- | --- |
| Backend | Python, Flask, psycopg2 |
| Web interface | Jinja2, HTML, CSS, vanilla JavaScript |
| Data and identity | Supabase PostgreSQL, Supabase Auth |
| Editor integration | TypeScript, VS Code Extension API |
| Hosting and source control | Vercel, GitHub |

## Repository structure

```text
snippet_manager/
├── main.py                  # Flask application and routes
├── auth.py                  # Authentication and sessions
├── store.py                 # Database access
├── snippet_highlighting.py  # Syntax highlighting
├── snippet_metadata.py      # Languages and template validation
├── static/                  # Frontend assets
├── templates/               # Jinja2 views
├── supabase/                # Versioned database migrations
├── vscode_extension/        # TypeScript extension and tests
├── tests/                   # Backend and callback regression tests
├── docs/                    # Setup and operational documentation
├── requirements.txt         # Python runtime dependencies
└── README.md
```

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

Copy [`.env.example`](.env.example) to `.env` and configure your isolated Auth project, session key, OAuth client and dedicated `snippet_app` database login. Review the [authentication setup](docs/authentication.md), [public authentication guide](docs/public-authentication.md), and versioned [migrations](supabase/migrations/) together; older setup checkpoints do not by themselves initialize the latest schema. Do not use the retired SQLite importer for current setup.

After configuring the environment and schema:

```bash
python main.py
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

Backend tests use disposable PostgreSQL and synthetic identities; follow the test fixture configuration in [the test suite](tests/test_authentication.py) before running them.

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

Report issues through [GitHub Issues](https://github.com/FunDood155/snippet_manager/issues), with sensitive information removed.

## Project background

Snippo began as a Python terminal utility, evolved through JSON and SQLite persistence, and grew into a hosted full-stack application with a REST API, PostgreSQL, authentication, and a published editor extension. The project demonstrates incremental software development, secure data access, cloud deployment, and developer-tool integration.

## License

Licensed under the [MIT License](LICENSE).

<div align="center">
  <strong>Snippo</strong> · Your code. Always within reach.
</div>
