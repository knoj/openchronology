# v0.4 test set: .chronstream validation

Fixtures for v0.4 change #12 (stream validation).  Each `.chronstream` file has expected results in `expected.json`.

## Validation stages

A stream validator checks each line in this order and reports the first stage that fails:

1. **framing:** the line is one complete JSON object.
2. **schema:** the raw record matches its schema (line 1 against `stream.schema.json`; later lines against the stream event-record schema), before header defaults are applied.
3. **stream:** stream-level rules, such as "only line 1 may be a header."
4. **reference:** after header defaults (`default_calendar`, `default_universe`) are applied, calendar and universe references resolve.

Errors give a 1-based physical line number and a stage, and are reported as they occur, without waiting for the end of the stream or echoing the record.  An invalid header stops validation, because its defaults can't be trusted.

## Fixtures

| File | Expected |
|---|---|
| `framing-split-event.chronstream` | Framing errors on lines 2 and 3 (one event split across two lines). |
| `second-header.chronstream` | Passes framing; stream error on line 2 (second header). |

Fixtures 1 and 2 were proposed by chcbz in GitHub Discussion #2.

## Open points

- Resolved (2026-12-08, Discussion #2): "header after line 1" is its own `stream` stage.  A second header can be valid JSON and pass the header schema on its own; only its position makes it invalid.
- The fixtures use `schema_version: "0.4"` and will validate against the v0.4 header schema once #8 is fixed.
