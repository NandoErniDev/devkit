import { useState } from "react";
import { inspectUnicode } from "../../lib/encoding";
import { graphemes } from "../../lib/text";
import { Callout, Panel, ResetButton, Stats, TextPanel } from "../../components/ui";

function visible(char: string): string {
  if (char === "\n") return "\\n";
  if (char === "\r") return "\\r";
  if (char === "\t") return "\\t";
  if (char === " ") return "␠";
  if (/\p{Cc}|\p{Cf}/u.test(char)) return "·";
  return char;
}

export default function UnicodeInspector() {
  const [input, setInput] = useState("");
  const entries = inspectUnicode(input, 500);
  const totalCodePoints = Array.from(input).length;
  const clusters = graphemes(input).length;
  const bytes = new TextEncoder().encode(input).length;

  return (
    <div className="tool__body">
      <div className="workspace workspace--aside">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="A😀é"
          actions={<ResetButton onClick={() => setInput("")} />}
          footer="Each row is one Unicode code point, not one UTF-16 code unit."
        />
        <Stats
          items={[
            { label: "Code points", value: totalCodePoints.toLocaleString("en-US") },
            { label: "Graphemes", value: clusters.toLocaleString("en-US") },
            { label: "UTF-8 bytes", value: bytes.toLocaleString("en-US") },
            { label: "UTF-16 units", value: input.length.toLocaleString("en-US") },
          ]}
        />
      </div>
      <Panel
        title="Code points"
        actions={<span className="panel__sub">{entries.length} shown</span>}
        bodyClassName="panel__body--flush"
      >
        {entries.length === 0 ? (
          <div style={{ padding: 12 }}>
            <Callout>Type or paste text above to inspect its code points.</Callout>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data">
              <thead>
                <tr>
                  <th>Char</th>
                  <th>Code point</th>
                  <th>Decimal</th>
                  <th>UTF-8</th>
                  <th>UTF-16</th>
                  <th>Category</th>
                  <th>HTML</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={`${entry.index}-${entry.codePoint}`}>
                    <td className="mono" style={{ fontSize: 15 }} title={`Code point ${entry.decimal}`}>
                      {visible(entry.char)}
                    </td>
                    <td className="mono nowrap">{entry.hex}</td>
                    <td className="num">{entry.decimal}</td>
                    <td className="mono">{entry.utf8}</td>
                    <td className="mono">{entry.utf16}</td>
                    <td className="muted">{entry.category}</td>
                    <td className="mono nowrap">{entry.html}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      {totalCodePoints > 500 && (
        <p className="hint-line">Showing the first 500 of {totalCodePoints.toLocaleString("en-US")} code points.</p>
      )}
    </div>
  );
}
