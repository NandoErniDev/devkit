import { useState } from "react";
import { highlightSegments, runRegex } from "../../lib/regex";
import {
  Callout,
  Checkbox,
  Field,
  Input,
  Panel,
  ResetButton,
  TextPanel,
} from "../../components/ui";

const FLAGS = [
  { flag: "g", label: "global" },
  { flag: "i", label: "ignore case" },
  { flag: "m", label: "multiline" },
  { flag: "s", label: "dotall" },
  { flag: "u", label: "unicode" },
  { flag: "y", label: "sticky" },
];

export default function RegexTester() {
  const [pattern, setPattern] = useState("[a-z]+");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("DEVKIT ships 32 developer tools.");
  const [replacement, setReplacement] = useState("[$&]");

  const run = pattern === "" ? null : runRegex(pattern, flags, text);
  const error = run && !run.ok ? run.error : null;
  const matches = run && run.ok ? run.value.matches : [];
  const segments = highlightSegments(text, matches);
  const replaced = run && run.ok && replacement !== "" ? run.value.output : null;

  const toggleFlag = (flag: string, enabled: boolean) => {
    setFlags((current) => {
      const set = new Set(current.split(""));
      if (enabled) set.add(flag);
      else set.delete(flag);
      return Array.from(set).join("");
    });
  };

  return (
    <div className="tool__body">
      <Panel title="Expression" actions={<ResetButton onClick={() => { setPattern("[a-z]+"); setFlags("gi"); setText("DEVKIT ships 32 developer tools."); setReplacement("[$&]"); }} />}>
        <div className="field-row">
          <Field label="Pattern" htmlFor="regex-pattern">
            <Input
              id="regex-pattern"
              className="input--mono"
              value={pattern}
              onChange={(event) => setPattern(event.target.value)}
              placeholder="[a-z]+"
              spellCheck={false}
            />
          </Field>
          <Field label="Replacement" hint="optional" htmlFor="regex-replacement">
            <Input
              id="regex-replacement"
              className="input--mono"
              value={replacement}
              onChange={(event) => setReplacement(event.target.value)}
              placeholder="$1"
              spellCheck={false}
            />
          </Field>
        </div>
        <div className="row">
          {FLAGS.map((entry) => (
            <Checkbox
              key={entry.flag}
              checked={flags.includes(entry.flag)}
              onChange={(checked) => toggleFlag(entry.flag, checked)}
              label={`${entry.flag} · ${entry.label}`}
            />
          ))}
        </div>
        {error && <Callout tone="error">{error}</Callout>}
      </Panel>
      <div className="workspace">
        <TextPanel value={text} onChange={setText} label="Test string" rows={12} />
        <Panel
          title="Matches"
          actions={<span className="panel__sub">{matches.length} found</span>}
          bodyClassName="panel__body--flush"
        >
          <pre className="output output--bare match-preview">
            {segments.map((segment, index) =>
              segment.match ? <mark key={index}>{segment.text}</mark> : <span key={index}>{segment.text}</span>,
            )}
          </pre>
          {matches.length > 0 && (
            <div className="match-list">
              {matches.slice(0, 100).map((match, index) => (
                <div className="match" key={`${match.index}-${index}`}>
                  <span className="match__idx">@{match.index}</span>
                  <div>
                    <div className="match__val">{match.value || "(empty match)"}</div>
                    {(match.groups.length > 0 || Object.keys(match.named).length > 0) && (
                      <div className="match__groups">
                        {match.groups.map((group, groupIndex) =>
                          group !== undefined ? (
                            <span key={groupIndex}>
                              ${groupIndex + 1} <code>{group}</code>
                            </span>
                          ) : null,
                        )}
                        {Object.entries(match.named).map(([name, value]) => (
                          <span key={name}>
                            {name} <code>{value ?? "undefined"}</code>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Panel>
      </div>
      {replaced !== null && (
        <Panel title="Replacement preview">
          <pre className="output output--bare" style={{ minHeight: 80 }}>
            {replaced}
          </pre>
        </Panel>
      )}
    </div>
  );
}
