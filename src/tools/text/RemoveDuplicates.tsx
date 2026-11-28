import { useState } from "react";
import { removeDuplicateLines } from "../../lib/text";
import { Checkbox, OutputPanel, ResetButton, Stats, TextPanel } from "../../components/ui";

export default function RemoveDuplicates() {
  const [input, setInput] = useState("");
  const [trim, setTrim] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const result = removeDuplicateLines(input, { trim, ignoreCase, removeEmpty });

  const reset = () => {
    setInput("");
    setTrim(false);
    setIgnoreCase(false);
    setRemoveEmpty(false);
  };

  return (
    <div className="tool__body">
      <div className="opts">
        <Checkbox checked={trim} onChange={setTrim} label="Trim whitespace before comparing" />
        <Checkbox checked={ignoreCase} onChange={setIgnoreCase} label="Ignore case" />
        <Checkbox checked={removeEmpty} onChange={setRemoveEmpty} label="Remove empty lines" />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={"one\none\ntwo\nthree\nthree"}
          actions={<ResetButton onClick={reset} />}
        />
        <OutputPanel value={result.output} meta={`${result.kept} kept`} />
      </div>
      <Stats
        items={[
          { label: "Input lines", value: result.total.toLocaleString("en-US") },
          { label: "Kept", value: result.kept.toLocaleString("en-US") },
          { label: "Removed", value: result.removed.toLocaleString("en-US") },
        ]}
      />
    </div>
  );
}
