# Security policy

CAPAS reads untrusted files, so parser bugs matter. If you find a file that makes
CAPAS crash, hang, write outside its output folder, or **execute anything**, please
report it privately.

## Reporting

Use GitHub's private form: **[Report a vulnerability](https://github.com/AngelazoGit/capas/security/advisories/new)**.
Please do not open a public issue for security problems.

Include the CAPAS version (`capas --version`), your OS, what you did and, if you can,
a sample file that triggers it.

## Scope

- In scope: the CAPAS app and CLI (this repository) and the site capas.dev.
- The latest release is the supported version.

## What to expect

A first reply within a few days. Confirmed issues are fixed in the next release and
credited in the changelog unless you prefer otherwise.
