import { useState } from "react";
import { splitLines } from "../../lib/text";
import { CopyButton, Panel, ResetButton, Stats, TextPanel } from "../../components/ui";

export default function LineCounter() {
  const [input, setInput] = useState("");
  const lines = splitLines(input);
  const nonEmpty = lines.filter((line) => line.trim() !== "");
  const unique = new Set(lines).size;
  const longest = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const average = lines.length
    ? Math.round((lines.reduce((sum, line) => sum + line.length, 0) / lines.length) * 10) / 10
    : 0;
  const visible = lines.slice(0, 2000);

  return (
    <div className="tool__body">
      <div className="workspace workspace--aside">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="Paste lines of text…"
          actions={
            <>
              <span className="panel__sub">{lines.length} lines</span>
              <ResetButton onClick={() => setInput("")} />
            </>
          }
          footer="Handles LF, CRLF and CR line endings."
        />
        <Stats
          items={[
            { label: "Lines", value: lines.length.toLocaleString("en-US") },
            { label: "Non-empty", value: nonEmpty.length.toLocaleString("en-US") },
            { label: "Empty", value: (lines.length - nonEmpty.length).toLocaleString("en-US") },
            { label: "Unique", value: unique.toLocaleString("en-US") },
            { label: "Longest", value: longest.toLocaleString("en-US"), hint: "characters" },
            { label: "Average", value: String(average), hint: "characters" },
          ]}
        />
      </div>
      <Panel
        title="Numbered lines"
        actions={
          <>
            <span className="panel__sub">{visible.length} shown</span>
            <CopyButton value={lines.join("\n")} label="Copy text" />
          </>
        }
        bodyClassName="panel__body--flush"
      >
        {lines.length === 0 ? (
          <p className="hint-line" style={{ padding: "14px" }}>
            Nothing to number yet.
          </p>
        ) : (
          <div className="line-list">
            {visible.map((line, index) => (
              <div className="line-list__row" key={index}>
                <span className="line-list__n">{index + 1}</span>
                <span>{line === "" ? " " : line}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
      {lines.length > 2000 && <p className="hint-line">Showing the first 2,000 of {lines.length.toLocaleString("en-US")} lines.</p>}
    </div>
  );
}
