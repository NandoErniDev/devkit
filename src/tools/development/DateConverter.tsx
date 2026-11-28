import { Fragment, useMemo, useState } from "react";
import { dateParts, dateTimeRows, getTimeZones, isoForInput, parseTimestamp } from "../../lib/datetime";
import {
  Button,
  Callout,
  DataTable,
  Field,
  Input,
  Panel,
  ResetButton,
  Select,
} from "../../components/ui";

export default function DateConverter() {
  const [input, setInput] = useState(() => isoForInput(new Date()));
  const [timeZone, setTimeZone] = useState("local");
  const zones = useMemo(() => getTimeZones(), []);
  const parsed = parseTimestamp(input);
  const rows = parsed.ok ? dateTimeRows(parsed.value.date, timeZone) : [];
  const parts = parsed.ok ? dateParts(parsed.value.date, timeZone) : [];

  return (
    <div className="tool__body">
      <div className="opts">
        <Field label="Date or time" htmlFor="date-input" className="field--grow">
          <Input
            id="date-input"
            className="input--mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="2026-11-28T12:00:00Z"
            spellCheck={false}
          />
        </Field>
        <Select
          label="Time zone"
          value={timeZone}
          onChange={setTimeZone}
          options={[{ value: "local", label: "Local time" }, ...zones.map((zone) => ({ value: zone, label: zone }))]}
          className="select--zone"
        />
        <div className="inline-actions" style={{ paddingBottom: 1 }}>
          <Button variant="primary" onClick={() => setInput(isoForInput(new Date()))}>
            Now
          </Button>
          <ResetButton onClick={() => { setInput(""); setTimeZone("local"); }} />
        </div>
      </div>
      {parsed.ok ? (
        <div className="workspace">
          <Panel title="Formats" bodyClassName="panel__body--flush">
            <DataTable
              columns={["Format", "Value"]}
              rows={rows.map((row) => [
                <span className="muted">
                  {row.label}
                  {row.hint ? <span className="faint"> · {row.hint}</span> : null}
                </span>,
                <span className="mono">{row.value}</span>,
              ])}
            />
          </Panel>
          <Panel title="Components">
            <dl className="kv">
              {parts.map((part) => (
                <Fragment key={part.label}>
                  <dt>{part.label}</dt>
                  <dd>{part.value}</dd>
                </Fragment>
              ))}
            </dl>
          </Panel>
        </div>
      ) : (
        <Callout tone="error">{parsed.error}</Callout>
      )}
    </div>
  );
}
