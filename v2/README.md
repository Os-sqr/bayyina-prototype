# Bayyina prototype, version 2

Open it: https://os-sqr.github.io/bayyina-prototype/v2/

A later, redesigned version of the clickable prototype. The version described in the IS 498 report (Figures 21 and 27, Section 9.4) stays at the repository root and is unchanged.

All data is synthetic: occupations, skills, organizations, job ads and salary ranges are invented for illustration. Salary ranges are outside the IS 498 requirements. The assistant is simulated: it answers with rules over the synthetic data, and no language model or live source is connected.

## What it covers

| View | Use cases in the report |
|---|---|
| Career assistant | UC-01a |
| Occupations (major suggestions, declared-skill and two-occupation comparison) | UC-01b, UC-01c |
| Market analytics (five sectors, 21 occupations, filters, regional comparison with group sizes) | UC-02 |
| Career connections | UC-03 |
| Updates (follows, e-mail sign-up and opt-in, account deletion) | UC-04, UC-06 |
| Data review (load, checks, approve or reject, publish version 2) | UC-05 |

Arabic and English, light and dark mode, desktop and phone.

## Files

| File | Contents |
|---|---|
| `index.html` | Page shell |
| `styles.css`, `fonts.css` | Design tokens, layout, components; embedded IBM Plex Sans Arabic |
| `data.js` | The single synthetic dataset and the query layer every view reads |
| `assistant.js` | Simulated assistant; the same three read-only tools as the report (reviewedFacts, sampleMetrics, connections) |
| `charts.js` | Bar, paired bar, stack and range charts, each with a table view |
| `i18n.js` | Interface text in Arabic and English |
| `app.js` | State, routing and the six views |

To replace the data, keep the shapes in `data.js` (sectors, roles, skills, ads) and the views follow. A real model can replace the simulated assistant if it returns the same answer shape.
