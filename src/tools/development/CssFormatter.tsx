import { useState } from "react";
import { formatCss } from "../../lib/css";
import { OutputPanel, ResetButton, Select, TextPanel } from "../../components/ui";

export default function CssFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4">("2");
  const output = input.trim() === "" ? "" : formatCss(input, { indent: Number(indent) });

  return (
    <div className="tool__body">
      <div className="opts">
        <Select
          label="Indent"
          value={indent}
          onChange={setIndent}
          options={[
            { value: "2", label: "2 spaces" },
            { value: "4", label: "4 spaces" },
          ]}
        />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={'.card{display:flex;gap:12px}.card:hover{border-color:#141414}@media (max-width:600px){.card{flex-direction:column}}'}
          actions={<ResetButton onClick={() => { setInput(""); setIndent("2"); }} />}
        />
        <OutputPanel value={output} label="Formatted" />
      </div>
      <p className="hint-line">
        Handles nested at-rules such as <span className="code">@media</span> and{" "}
        <span className="code">@keyframes</span>, plus comments and pseudo-selectors.
      </p>
    </div>
  );
}
