## Summary

When using the time picker move buttons on a full-day relative range, Grafana currently shifts by half of the selected time span and scene dashboards lose the relative day label after panning.

For day-based dashboards this makes navigation surprising:

- `Today` + previous moves only 12h in older paths, or becomes an absolute 24h timestamp range in scene dashboards.
- `Yesterday` + next can return an absolute timestamp range instead of `Today`.
- The user loses the compact `Today` / `Yesterday` labels and the URL loses the relative raw range.

## Old behaviour

![Old behaviour](https://raw.githubusercontent.com/torrescd/grafana/issue-assets-full-span-time-range-panning/issue-assets/full-span-time-range-panning/old-behaviour.gif)

## Proposed behaviour

![New behaviour](https://raw.githubusercontent.com/torrescd/grafana/issue-assets-full-span-time-range-panning/issue-assets/full-span-time-range-panning/new-behaviour.gif)

## Steps to reproduce

1. Open a dashboard using the scene time picker.
2. Select `Today`, so the URL has `from=now/d&to=now/d`.
3. Click the move backward button.
4. Click the move forward button.

## Actual result

The range becomes an absolute timestamp range, for example:

- `2026-06-02 00:00:00 to 2026-06-03 00:00:00`
- `2026-06-03 00:00:00 to 2026-06-03 23:59:59`

In the legacy time picker utility, panning is also based on half the current span.

## Expected result

For full-day relative ranges, panning should preserve full-day semantics and relative raw values:

- `now/d` + backward -> `now-1d/d`, displayed as `Yesterday`
- `now-1d/d` + forward -> `now/d`, displayed as `Today`
- More generally, the move buttons should shift by the full selected time span rather than half of it.

## Candidate fix

I prepared a branch with a candidate implementation:

https://github.com/torrescd/grafana/compare/main...feature/full-span-time-range-panning

The branch:

- Changes the first-party time picker helper to move by the full selected span.
- Removes the forward clamp that turns full-day navigation into a partial range ending at `now`.
- Patches `@grafana/scenes` to use full-span movement in scene dashboards.
- Preserves raw relative full-day ranges like `now/d`, `now-1d/d`, and `now+1d/d` in the scene time picker.

Validation run:

```text
node .yarn/releases/yarn-4.15.0.cjs jest public/app/core/utils/timePicker.test.ts --runInBand
PASS public/app/core/utils/timePicker.test.ts
```
