import { useState } from "react";
import { reverseText, type ReverseMode } from "../../lib/text";
import { OutputPanel, ResetButton, Segmented, TextPanel } from "../../components/ui";

export default function ReverseText() {
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<ReverseMode>("characters");
  const output = reverseText(input, mode);

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Reverse by"
          value={mode}
          onChange={setMode}
          options={[
            { value: "characters", label: "Characters" },
            { value: "words", label: "Words" },
            { value: "lines", label: "Lines" },
          ]}
        />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="Hello world"
          actions={<ResetButton onClick={() => { setInput(""); setMode("characters"); }} />}
          footer="Character mode reverses whole characters, including emoji."
        />
        <OutputPanel value={output} meta={`${Array.from(output).length.toLocaleString("en-US")} chars`} />
      </div>
    </div>
  );
}
