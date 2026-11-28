import { useState } from "react";
import { parseTimestamp, timestampRows } from "../../lib/datetime";
import {
  Button,
  Callout,
  DataTable,
  Field,
  Input,
  Panel,
  ResetButton,
} from "../../components/ui";

export default function UnixTimestamp() {
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const parsed = parseTimestamp(input);
  const rows = parsed.ok ? timestampRows(parsed.value.date) : [];
  const detected =
    parsed.ok && parsed.value.unit !== "text"
      ? parsed.value.unit === "seconds"
        ? "Detected: seconds"
        : "Detected: milliseconds"
      : "Detected: date string";

  return (
    <div className="tool__body">
      <Panel
        title="Timestamp"
        actions={
          <>
            <Button size="sm" variant="ghost" onClick={() => setInput(String(Math.floor(Date.now() / 1000)))}>
              Now
            </Button>
            <ResetButton onClick={() => setInput("")} />
          </>
        }
      >
        <Field label="Unix timestamp or date" hint={detected} htmlFor="unix-input">
          <Input
            id="unix-input"
            className="input--mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="1764864000 or 2026-11-28T12:00:00Z"
            spellCheck={false}
          />
        </Field>
        <p className="hint-line">
          Numbers below 10<sup>11</sup> are treated as seconds; larger values as milliseconds. ISO 8601 date
          strings are also accepted.
        </p>
      </Panel>
      {parsed.ok ? (
        <Panel title="Conversions" bodyClassName="panel__body--flush">
          <DataTable
            columns={["Format", "Value"]}
            rows={rows.map((row) => [
              <span className="muted">{row.label}</span>,
              <span className="mono">{row.value}</span>,
            ])}
          />
        </Panel>
      ) : (
        <Callout tone="error">{parsed.error}</Callout>
      )}
    </div>
  );
}
