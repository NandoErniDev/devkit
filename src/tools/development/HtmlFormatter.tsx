import { useState } from "react";
import { formatHtml } from "../../lib/html";
import { OutputPanel, ResetButton, Select, TextPanel } from "../../components/ui";

export default function HtmlFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4">("2");
  const output = input.trim() === "" ? "" : formatHtml(input, { indent: Number(indent) });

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
          placeholder={'<section class="card"><h2>Title</h2><p>Hello <strong>world</strong></p></section>'}
          actions={<ResetButton onClick={() => { setInput(""); setIndent("2"); }} />}
        />
        <OutputPanel value={output} label="Formatted" />
      </div>
      <p className="hint-line">
        Content inside <span className="code">script</span>, <span className="code">style</span>,{" "}
        <span className="code">pre</span> and <span className="code">textarea</span> is left untouched.
      </p>
    </div>
  );
}
