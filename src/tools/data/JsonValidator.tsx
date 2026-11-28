import { useState } from "react";
import { validateJson } from "../../lib/json";
import {
  Callout,
  OutputPanel,
  ResetButton,
  Stats,
  TextPanel,
} from "../../components/ui";

export default function JsonValidator() {
  const [input, setInput] = useState("");
  const result = input.trim() === "" ? null : validateJson(input);
  const valid = result?.ok === true;
  const summary = result?.ok ? result.value.summary : null;

  return (
    <div className="tool__body">
      {result && (
        valid ? (
          <Callout tone="success" title="Valid JSON.">
            Parsed without errors.
          </Callout>
        ) : (
          <Callout tone="error" title="Invalid JSON">
            {!result.ok ? result.error : ""}
          </Callout>
        )
      )}
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={'{"valid":true}'}
          actions={<ResetButton onClick={() => setInput("")} />}
        />
        <OutputPanel
          value={result?.ok ? result.value.formatted : ""}
          placeholder="Valid JSON is shown here, formatted."
          label="Parsed"
        />
      </div>
      {summary && (
        <Stats
          items={[
            { label: "Root type", value: summary.rootType },
            { label: "Top-level keys", value: summary.keys.toLocaleString("en-US") },
            { label: "Max depth", value: summary.depth.toLocaleString("en-US") },
            { label: "Values", value: summary.nodes.toLocaleString("en-US") },
            { label: "Input bytes", value: summary.bytes.toLocaleString("en-US") },
            { label: "Minified", value: summary.minifiedBytes.toLocaleString("en-US"), hint: "bytes" },
          ]}
        />
      )}
    </div>
  );
}
