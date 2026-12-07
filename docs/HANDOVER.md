# Repository handover

> Historical handover: the review below describes the supplied snapshot before publication. For current release information, see [VERSION](../VERSION) and the [changelog](../CHANGELOG.md). For the subsequent licensing decision and academic credits, see [rights](RIGHTS.md) and [citation](../CITATION.cff).

## Scope and decisions

This review covers the **motion-control** application, not neighbouring predecessor projects or the standalone source attachment. The input contained **172 files**: a flat browser/Node/Python application plus `vendor/` and `reports/`. Git status, tags and remotes could not be read because the supplied folder was not in a Git worktree. No package manifest, lockfile, VERSION, ownership statement or project-wide license was found. The review copy was initialized locally on an empty main branch. No commit, tag, release, Git history rewrite, deployment or remote repository was created.

**Implementation plan followed:** inventory and run entry/logic baselines → prepare a separate review copy → keep the runtime’s relative layout → move developer materials and document contracts → verify the isolated copy and compare the source hashes. The working project and its previous ZIP are not inputs to network publishing.

## Before → after

| Before | Now | Why |
|---|---|---|
| HTML, JS and CSS in one flat application | Same browser entry paths and script load order | Supports double-click launch and the integrity checks used for historical entry rollback. A bundler or forced src/ migration would add risk without changing the product. |
| 25 tests and three entry/compatibility checks alongside deployed scripts | [tests/](../tests/) | Resolves production modules from the parent; shares an output-path helper. A stale Arabic heading expectation in the volume browser test now matches the existing station branding. |
| benchmark.js and report.js wrote into reports/ | [scripts/](../scripts/) → ignored artifacts/ | New benchmarks and screenshots no longer overwrite supplied evidence. |
| Legacy Arabic README described the classic lab as the current landing page | [Classic manual](guides/CLASSIC-AR.md), reciprocal [English](../README.md) and [Arabic](../README-AR.md) landing pages | Helps operators choose the right field, camera and evaluation method. |
| Operator manuals and sensor reference at root | [Guides](guides/) and [data reference](../data/sensor-reference.md) | README-3D.md stays at the original path because a historical HTML viewer links to it. geo-samples.js stays at root because both geographic entry generations load it. |
| Previous delivery patch and verification text | Not included in shareable tree | Superseded local delivery evidence; verification included a personal absolute path. Both remain unmodified in the private input. |

The [per-file migration inventory](MIGRATION.md) accounts for every supplied file. The [changelog](../CHANGELOG.md) records the new repository materials; [validation](VALIDATION.md) distinguishes execution from historical evidence. Supplied snapshots such as geo-v1.html and tower-v*.html are not independent releases. Two pairs of byte-identical historical text reports were retained because their filenames record separate checks: brand-browser / geo-brand-regression and geo-google-contract / geo-watch-google-regression.

## Dependencies and reproducibility

Browser runtime: plain JavaScript plus a local MIT-licensed Three.js revision 160. No database, third-party Python packages, downloaded model, ML framework, npm packages or compilation step. Tests use Node built-ins and an independently installed Chromium browser. The only Python runtime imports are from the standard library. No requirements.txt, package lock, container, .env template or dependency installation was invented. The CI workflow pins actions to commits and Node to the locally checked version. The optional online Google SDK uses its weekly channel, and live OSM changes over time: neither is an offline reproducibility dependency. Use the two bundled areas and a seed for replay.

## Pre-publication decisions

1. Confirm rights holder(s), original authors and redistribution approval for the sensor reference and screenshots. Choose project terms separately from [vendor/data rights](RIGHTS.md). No public license or CITATION.cff was fabricated.
2. No current official version could be verified. If the owner wants to start an experimental SemVer series, **0.1.0 is a proposal only**. A client User-Agent ending in “1.0”, Three.js “r160”, OSM API “0.6” and historical tower filenames are not release metadata. Once approved, pick one authoritative version source and tag only on explicit release authorization.
3. Choose a repository owner/URL and private security contact before publication; only then add hosted CI badges, clone commands or release links. A local run does not establish GitHub Actions status.
4. Review map-provider permissions, local server exposure and secret-scan limitations in [SECURITY.md](../SECURITY.md). Use a restricted key only when the maintainer elects to validate an actual Google account.

Proposed next tests: validate a supported browser/OS matrix and extend close-crossing association coverage. No minimum GPU, physical robot accuracy or production service-level guarantee is asserted.
