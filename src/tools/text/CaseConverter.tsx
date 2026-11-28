import { useState } from "react";
import { CASE_MODES, convertCase, type CaseMode } from "../../lib/text";
import { cn, OutputPanel, ResetButton, TextPanel } from "../../components/ui";

export default function CaseConverter() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<CaseMode>("upper");
  const active = CASE_MODES.find((entry) => entry.value === mode);
  const output = convertCase(input, mode);

  return (
    <div className="tool__body">
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="Type or paste text…"
          actions={<ResetButton onClick={() => { setInput(""); setMode("upper"); }} />}
          footer={active ? `Example: ${active.example}` : undefined}
        />
        <OutputPanel
          value={output}
          meta={`${output.length.toLocaleString("en-US")} chars`}
        />
      </div>
      <div className="mode-grid">
        {CASE_MODES.map((entry) => (
          <button
            key={entry.value}
            type="button"
            className={cn("btn", entry.value === mode && "btn--primary")}
            onClick={() => setMode(entry.value)}
            aria-pressed={entry.value === mode}
            title={entry.example}
          >
            {entry.label}
          </button>
        ))}
      </div>
    </div>
  );
}
