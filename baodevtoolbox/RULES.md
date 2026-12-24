# Rules: gamejam11

Read this file at the start of every shift, before touching project files. These rules belong to
this project and apply to every AI working here.

## Where work lives
- Project documentation, artifacts and generated output belong to this project, not to the studio.
- Project-specific tools and scripts live in this project.
- Handoffs (`handoffs/`) may travel with the project Git; never keep something there that cannot be
  committed.

## Data
- Machine names and technical configuration are allowed in this project.
- API keys, tokens, passwords, account information, cookies and credentials are forbidden. Never write
  them into project files, handoffs or reports.

## Ownership
- Bao controls commits under studio Ownership 3. Invoking `codex-summary-commit` authorizes Codex
  to stage the session's finished work and make one local commit without further confirmation.
- Codex checks the changes, writes the commit message, respects Git hooks and reports the commit hash.
  Only Bao may push, merge or switch branches.
- All other AI staging and commits require a separate explicit project grant allowed by studio Ownership 3.
- Bao exclusively owns `.gitignore` management: never create, edit or delete one.
