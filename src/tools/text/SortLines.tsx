import { useState } from "react";
import { sortLines, type SortMode } from "../../lib/text";
import { Checkbox, OutputPanel, ResetButton, Select, TextPanel } from "../../components/ui";

export default function SortLines() {
  const [input, setInput] = useState("");
  const [direction, setDirection] = useState<"asc" | "desc">("asc");
  const [mode, setMode] = useState<SortMode>("alphabetical");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [unique, setUnique] = useState(false);
  const [removeEmpty, setRemoveEmpty] = useState(false);
  const result = sortLines(input, { direction, mode, caseSensitive, unique, removeEmpty });

  const reset = () => {
    setInput("");
    setDirection("asc");
    setMode("alphabetical");
    setCaseSensitive(false);
    setUnique(false);
    setRemoveEmpty(false);
  };

  return (
    <div className="tool__body">
      <div className="opts">
        <Select
          label="Order"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "asc", label: "Ascending" },
            { value: "desc", label: "Descending" },
          ]}
        />
        <Select
          label="Sort by"
          value={mode}
          onChange={setMode}
          options={[
            { value: "alphabetical", label: "Alphabetical" },
            { value: "natural", label: "Natural (file2 < file10)" },
            { value: "numeric", label: "Numeric value" },
            { value: "length", label: "Line length" },
          ]}
        />
        <div className="row" style={{ paddingTop: 18 }}>
          <Checkbox checked={caseSensitive} onChange={setCaseSensitive} label="Case sensitive" />
          <Checkbox checked={unique} onChange={setUnique} label="Remove duplicates" />
          <Checkbox checked={removeEmpty} onChange={setRemoveEmpty} label="Remove empty" />
        </div>
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={"banana\napple\ncherry"}
          actions={<ResetButton onClick={reset} />}
        />
        <OutputPanel value={result.output} meta={`${result.count} lines`} />
      </div>
    </div>
  );
}
