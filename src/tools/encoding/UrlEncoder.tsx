import { useState } from "react";
import { decodeUrl, encodeUrl, type UrlEncodeMode } from "../../lib/encoding";
import { OutputPanel, ResetButton, Segmented, TextPanel } from "../../components/ui";

type Mode = "encode" | "decode";

export default function UrlEncoder() {
  const [mode, setMode] = useState<Mode>("encode");
  const [scope, setScope] = useState<UrlEncodeMode>("component");
  const [input, setInput] = useState("");

  const result = mode === "encode" ? encodeUrl(input, scope) : decodeUrl(input, scope);
  const output = result.ok ? result.value : "";
  const error = result.ok ? null : result.error;

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Encode" },
            { value: "decode", label: "Decode" },
          ]}
        />
        <Segmented
          label="Scope"
          value={scope}
          onChange={setScope}
          options={[
            { value: "component", label: "Component" },
            { value: "uri", label: "Full URI" },
          ]}
        />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={mode === "encode" ? "hello world & more" : "hello%20world%20%26%20more"}
          actions={<ResetButton onClick={() => { setInput(""); setMode("encode"); setScope("component"); }} />}
          footer={
            scope === "component"
              ? "Component mode encodes everything reserved, ideal for a single query value."
              : "Full URI mode keeps reserved characters such as / ? & = intact."
          }
        />
        <OutputPanel value={output} error={error} />
      </div>
    </div>
  );
}
