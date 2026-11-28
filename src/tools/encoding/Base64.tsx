import { useState } from "react";
import { decodeBase64, encodeBase64 } from "../../lib/encoding";
import {
  Checkbox,
  OutputPanel,
  ResetButton,
  Segmented,
  Stats,
  TextPanel,
} from "../../components/ui";

type Mode = "encode" | "decode";

export default function Base64() {
  const [mode, setMode] = useState<Mode>("encode");
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState("");

  let output = "";
  let error: string | null = null;
  if (mode === "encode") {
    output = encodeBase64(input, urlSafe);
  } else {
    const result = decodeBase64(input);
    if (result.ok) output = result.value;
    else error = result.error;
  }

  const reset = () => {
    setInput("");
    setMode("encode");
    setUrlSafe(false);
  };

  const inputBytes = new TextEncoder().encode(input).length;
  const outputBytes = new TextEncoder().encode(output).length;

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
        <Checkbox checked={urlSafe} onChange={setUrlSafe} label="URL-safe alphabet (- and _)" />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={mode === "encode" ? "Hello, world!" : "SGVsbG8sIHdvcmxkIQ=="}
          actions={<ResetButton onClick={reset} />}
          footer="UTF-8 is used for encoding. Decoding rejects bytes that are not valid UTF-8."
        />
        <OutputPanel value={output} error={error} meta={`${output.length.toLocaleString("en-US")} chars`} />
      </div>
      <Stats
        items={[
          { label: "Input bytes", value: inputBytes.toLocaleString("en-US") },
          { label: "Output bytes", value: error ? "—" : outputBytes.toLocaleString("en-US") },
          { label: "Mode", value: mode === "encode" ? "Encode" : "Decode" },
        ]}
      />
    </div>
  );
}
