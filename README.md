# Nestwell

A little room for living. Nestwell is an original, offline household budget site
built for make.fun's **Make the best household budget site** competition,
`best-household-budget-site-20261126-1457`.

A quiet green palette, a shared household, and a practical November 2026 sample
help turn individual transactions into a plan people can understand together.
No account, bank connection, tracking, external assets, framework, or build step.

## Open the household

Use Node.js 22.18 or later:

```sh
node serve.ts
```

Open `http://localhost:8080`. To choose another port, run
`node serve.ts --port 8090`. You can also open `app/index.html` directly in Chrome;
all scripts use ordinary relative file references and require no server APIs.
The server binds only to the local machine.

## What works

- **Overview:** monthly income, spending, available balance, savings rate,
  cumulative spending against budget pace, category progress, upcoming bills,
  and a savings goal preview.
- **Budget planner:** add categories, edit names and planned amounts, and delete
  categories while moving their transactions and recurring bills to another
  category. Actual spending and remaining amounts update immediately.
- **Transactions:** add, edit, and delete expenses or income. Search notes and
  categories, filter by category, and assign a date to each record.
- **Savings goals:** three specific family goals with targets, deadlines,
  progress, suggested monthly contributions, and a working add-funds action.
- **Bills:** recurring due days, monthly totals, autopay labels, and a paid
  checklist remembered separately for each month.
- **Reports:** an SVG category donut, signed comparison bars, and a category
  comparison table with recorded October 2026 reference figures.
- **Month and currency controls:** every section follows the selected month.
  Display amounts and editable inputs convert between CNY, USD, and EUR.
- **Responsive layout:** desktop sidebar becomes a compact, horizontally
  scrollable navigation on a phone. Native dialogs support keyboard dismissal.

## Numbers and persistence

The original sample is the Lin household in **November 2026**, recorded through
November 28. It has two salary entries, 28 expenses, eight spending categories,
three savings goals, and six recurring bills. The initial month is fixed so the
first visit always opens a complete example instead of an empty budget.

Base amounts are stored as CNY. The fixed demonstration rates are
`CNY 1 = USD 0.14 = EUR 0.13`; they are not live exchange rates. Currency changes
never rewrite underlying values. An edited amount converts back to CNY and
rounds to the nearest cent. All visible monetary amounts use the selected unit.

Income minus expenses gives available balance. Savings rate is that balance
as a percentage of income, or zero when there is no income. Category plans are
shared monthly limits; actual spending is filtered by the selected month.
The plan's unallocated income is available for saving, not another expense.
October's comparison is an explicit historical summary, not invented underlying
transactions. A newly added category has no prior-month record.

Goal contributions record money already saved; they do not create expenses or
transfer money. Bill paid buttons update a checklist; their payments should be
recorded in Transactions to affect the budget. These distinctions appear in the
interface. Due days after the end of a short month are understood as its last day.

Changes persist in this browser's localStorage. Clearing browser data clears
them. With localStorage unavailable, the site works for the current visit and
says so in the save indicator. **Reset sample data** restores the original
household after confirmation. The site sends no data anywhere.

## Source map

| File | Responsibility |
| --- | --- |
| `app/index.html` | Accessible shell, navigation, dialog, local asset references |
| `app/style.css` | Original visual system and responsive layouts |
| `app/seed.js` | Fixed, hand-written sample household and October summary |
| `app/state.js` | State, storage, conversions, mutations, shared calculations |
| `app/charts.js` | Hand-coded SVG charts and progress components |
| `app/views.js` | Six linked household views |
| `app/app.js` | Routing, events, validated edit dialogs, focus, notifications |
| `serve.ts` | Small local static server, using Node's standard library |
| `main.ts` | Deterministic app and screenshot hand-in plus official dossier |
| `vendor/makefun-frontend.ts` | Required kit library, unchanged |

## Prepare the competition artifact

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
sha256sum out/dossier.json
MAKEFUN_OUTPUT_DIR=out node main.ts
sha256sum out/dossier.json
```

Both runs must succeed and print identical hashes. `main.ts` requires exactly
four screenshot files and calls the official library with the competition's
caps. It writes that library's dossier bytes directly, without reformatting.
The `out/` directory is generated verification output and is ignored by Git.

The screenshots are unedited Chromium renders of this site's original seed:

1. `01-dashboard-desktop.jpg` — Overview, 1280 × 800.
2. `02-planner-desktop.jpg` — Budget planner, 1280 × 800.
3. `03-reports-desktop.jpg` — Reports, 1280 × 800.
4. `04-dashboard-phone.jpg` — Overview, 390 × 844.

Screenshots are generated outside the repository source, with no image edits,
compositing, borrowed media, or network assets. The screenshot capture and
browser verification script lives in the parent work directory.

## Badges

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/amber-marten-53/best-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/amber-marten-53/best-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

## License

MIT. The required make.fun library retains its original contents and notices.
