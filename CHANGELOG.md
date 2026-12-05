# Changelog

## 5 Dec. 2026

Returns to the in-site updates described in the IS 498 report (Sections 1.4 and 9.4), and brings the prototype in line with the report.

- **In-site updates only**: e-mail sign-up, the e-mail updates setting and the e-mail preview are removed, and the view is named In-site updates again.
- **Account**: a simulated sign-in turns on answer history in the assistant, and the account can be deleted (UC-06).
- **Version 2 withdrawn**: `v2/` is no longer published, so the repository holds only the prototype described in the report. It stays in the Git history.

## 4 Dec. 2026

- Adds a redesigned version 2 in `v2/`, with five sectors, a simulated assistant and dark mode.

## 3 Dec. 2026

- First published version, covering UC-01 to UC-06 in Arabic and English.
- Adds e-mail sign-up and the e-mail updates setting, removed again on 5 Dec. 2026.

Known limits of the prototype, by design:

- All data is illustrative; there is no real model, retrieval or backend, and nothing is saved or sent.
- The data steward role is simulated, with no real access control.
- Answer history lasts for the session only (FR-18 is a Could requirement).
- Refreshing the page resets it.
