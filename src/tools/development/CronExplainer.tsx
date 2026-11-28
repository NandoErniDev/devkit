import { useState } from "react";
import { CRON_EXAMPLES, parseCron } from "../../lib/cron";
import { formatInZone, relativeTime, weekdayName } from "../../lib/datetime";
import {
  Button,
  Callout,
  DataTable,
  Field,
  Input,
  Panel,
  ResetButton,
} from "../../components/ui";

export default function CronExplainer() {
  const [input, setInput] = useState("*/15 * * * *");
  const parsed = input.trim() === "" ? null : parseCron(input);
  const runs = parsed?.ok ? parsed.value.next(new Date(), 6) : [];

  return (
    <div className="tool__body">
      <Panel
        title="Cron expression"
        actions={<ResetButton onClick={() => setInput("*/15 * * * *")} />}
      >
        <Field
          label="Expression"
          hint="5 fields (minute hour day month weekday) or 6 with seconds"
          htmlFor="cron-input"
        >
          <Input
            id="cron-input"
            className="input--mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="*/15 * * * *"
            spellCheck={false}
          />
        </Field>
        <div className="row">
          {CRON_EXAMPLES.map((example) => (
            <Button key={example.expression} size="sm" variant="ghost" onClick={() => setInput(example.expression)}>
              <span className="mono">{example.expression}</span>
              <span className="faint">· {example.label}</span>
            </Button>
          ))}
        </div>
      </Panel>
      {!parsed ? (
        <Callout>Enter an expression to see what it does.</Callout>
      ) : parsed.ok ? (
        <>
          <Callout tone="success" title="Runs" children={<span className="mono">{parsed.value.description}</span>} />
          <div className="workspace">
            <Panel title="Fields" bodyClassName="panel__body--flush">
              <div className="cron-fields">
                {parsed.value.fields.map((field) => (
                  <div className="cron-field" key={field.key}>
                    <span className="cron-field__name">{field.label}</span>
                    <span className="cron-field__raw">{field.raw}</span>
                    <span className="cron-field__meaning">{field.description}</span>
                  </div>
                ))}
              </div>
            </Panel>
            <Panel title="Next runs" bodyClassName="panel__body--flush">
              {runs.length === 0 ? (
                <p className="hint-line" style={{ padding: 12 }}>
                  No matching time found in the next nine years.
                </p>
              ) : (
                <DataTable
                  columns={["#", "Local time", "Relative"]}
                  rows={runs.map((date, index) => [
                    <span className="num">{index + 1}</span>,
                    <span className="mono">{`${formatInZone(date)} · ${weekdayName(date).slice(0, 3)}`}</span>,
                    <span className="muted">{relativeTime(date)}</span>,
                  ])}
                />
              )}
            </Panel>
          </div>
          <p className="hint-line">
            Evaluated in your local time zone. When both day-of-month and weekday are restricted, cron matches
            either field.
          </p>
        </>
      ) : (
        <Callout tone="error">{parsed.error}</Callout>
      )}
    </div>
  );
}
