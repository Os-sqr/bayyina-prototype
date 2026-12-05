# Bayyina prototype

Clickable prototype of **Bayyina**, a proposed career guidance website for Saudi Arabia: it answers occupation questions from reviewed sources, counts skills in permitted job-ad samples, explains career connections and shows approved updates for followed domains inside the site.

Open the prototype: https://os-sqr.github.io/bayyina-prototype/

Bayyina is the IS 498 graduation project of Project 33, Department of Information Systems, King Saud University. All data shown is illustrative; nothing is saved or sent.

## What it shows

Six views, chosen from the tabs at the top of each screen:

1. **Career assistant** (UC-01): ask about an occupation or a skill, see the source of every answer, and compare your skills with an occupation.
2. **Explore occupations** (UC-01): choose your major and see suggested occupations, with the reason for each.
3. **Market analytics** (UC-02): see how often each skill appears in the ad sample, filter by region, and read what the numbers do not show.
4. **Career connections** (UC-03): see fictional organizations that match your major, skills and region, with the reason for each. You apply on the organization's own website.
5. **In-site updates** (UC-04, UC-06): follow a domain, read its approved updates inside the site, sign in and delete the account.
6. **Data review** (UC-05): follow how the data steward checks a batch before anything is published.

Each view also shows its states, such as empty results, a locked publish step and confirmations, in Arabic (right to left) and English.

| Views | Use cases in the report |
|---|---|
| Career assistant, Explore occupations | UC-01 Career exploration and skills |
| Market analytics | UC-02 Market evidence |
| Career connections | UC-03 Career connections |
| In-site updates | UC-04 In-site updates, UC-06 Account management |
| Data review (steward) | UC-05 Evidence publication |

## Demo sign-in

- On In-site updates, **Sign in (simulated)** signs you in at once; no e-mail or password is asked.
- Once signed in, you can keep answer history in the assistant, and **Delete simulated account and session data** removes the account and its data.
- Data review is open to everyone here; the data steward role is simulated, with no real access control.

## Run it locally

The prototype is a single file with no build step and no dependencies. Download `index.html` and open it in a desktop browser (Chrome, Edge, Safari or Firefox). The button at the top switches between Arabic and English, and refreshing the page resets it.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole prototype: views, states and both languages |
| `v2/` | A redesigned version 2 with five sectors, a simulated assistant and dark mode (https://os-sqr.github.io/bayyina-prototype/v2/); the report describes the version in `index.html` |
| `README.md` | This file |
| `CHANGELOG.md` | What changed in each published version |

## Team

Osama Alsaqer, Nasser Abanmy. Supervised by Dr. Bader Alkhamees.
