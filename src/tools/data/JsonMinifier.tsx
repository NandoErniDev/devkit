import { useState } from "react";
import { minifyJson } from "../../lib/json";
import { OutputPanel, ResetButton, Stats, TextPanel } from "../../components/ui";

export default function JsonMinifier() {
  const [input, setInput] = useState("");
  const result = input.trim() === "" ? null : minifyJson(input);
  const data = result?.ok ? result.value : null;
  const error = result && !result.ok ? result.error : null;
  const saved = data && data.originalBytes > 0
    ? Math.max(0, Math.round((1 - data.minifiedBytes / data.originalBytes) * 100))
    : 0;

  return (
    <div className="tool__body">
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={'{\n  "compact": true,\n  "format": "json"\n}'}
          actions={<ResetButton onClick={() => setInput("")} />}
        />
        <OutputPanel value={data?.output ?? ""} error={error} meta={data ? `${data.minifiedBytes} bytes` : undefined} />
      </div>
      {data && (
        <Stats
          items={[
            { label: "Original", value: data.originalBytes.toLocaleString("en-US"), hint: "bytes" },
            { label: "Minified", value: data.minifiedBytes.toLocaleString("en-US"), hint: "bytes" },
            { label: "Saved", value: `${saved}%` },
          ]}
        />
      )}
    </div>
  );
}
