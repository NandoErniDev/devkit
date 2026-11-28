import { useState } from "react";
import { decodeHtmlEntities, encodeHtmlEntities } from "../../lib/encoding";
import {
  Checkbox,
  OutputPanel,
  ResetButton,
  Segmented,
  TextPanel,
} from "../../components/ui";

type Mode = "encode" | "decode";

export default function HtmlEntities() {
  const [mode, setMode] = useState<Mode>("encode");
  const [nonAscii, setNonAscii] = useState(false);
  const [numeric, setNumeric] = useState(false);
  const [input, setInput] = useState("");

  const output =
    mode === "encode" ? encodeHtmlEntities(input, { nonAscii, numeric }) : decodeHtmlEntities(input);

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
        {mode === "encode" && (
          <>
            <Checkbox checked={nonAscii} onChange={setNonAscii} label="Encode non-ASCII as hex" />
            <Checkbox checked={numeric} onChange={setNumeric} label="Numeric references" />
          </>
        )}
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={mode === "encode" ? '<a href="/">Tom & Jerry’s</a>' : "&lt;a href=&quot;/&quot;&gt;Tom &amp; Jerry&lt;/a&gt;"}
          actions={<ResetButton onClick={() => { setInput(""); setMode("encode"); setNonAscii(false); setNumeric(false); }} />}
          footer="Decoding understands named HTML entities, decimal references and hex references."
        />
        <OutputPanel value={output} />
      </div>
    </div>
  );
}
