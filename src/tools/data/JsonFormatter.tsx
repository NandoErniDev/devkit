import { useState } from "react";
import { formatJson } from "../../lib/json";
import {
  Checkbox,
  OutputPanel,
  ResetButton,
  Select,
  TextPanel,
} from "../../components/ui";

export default function JsonFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4" | "tab">("2");
  const [sortKeys, setSortKeys] = useState(false);

  const result =
    input.trim() === ""
      ? null
      : formatJson(input, indent === "tab" ? "tab" : (Number(indent) as 2 | 4), sortKeys);
  const output = result && result.ok ? result.value : "";
  const error = result && !result.ok ? result.error : null;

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
            { value: "tab", label: "Tab" },
          ]}
        />
        <div className="row" style={{ paddingTop: 18 }}>
          <Checkbox checked={sortKeys} onChange={setSortKeys} label="Sort keys alphabetically" />
        </div>
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={'{"name":"DEVKIT","tools":32,"local":true}'}
          actions={<ResetButton onClick={() => { setInput(""); setIndent("2"); setSortKeys(false); }} />}
        />
        <OutputPanel
          value={output}
          error={error}
          meta={result?.ok ? `${new TextEncoder().encode(output).length.toLocaleString("en-US")} bytes` : undefined}
        />
      </div>
    </div>
  );
}
