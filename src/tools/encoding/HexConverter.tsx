import { useState } from "react";
import { decodeHex, encodeHex, HEX_SEPARATORS, type HexSeparator } from "../../lib/encoding";
import { OutputPanel, ResetButton, Segmented, Select, TextPanel } from "../../components/ui";

type Mode = "encode" | "decode";

export default function HexConverter() {
  const [mode, setMode] = useState<Mode>("encode");
  const [separator, setSeparator] = useState<HexSeparator>("space");
  const [input, setInput] = useState("");

  let output = "";
  let error: string | null = null;
  if (mode === "encode") {
    output = encodeHex(input, separator);
  } else {
    const result = decodeHex(input);
    if (result.ok) output = result.value;
    else error = result.error;
  }

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Mode"
          value={mode}
          onChange={setMode}
          options={[
            { value: "encode", label: "Text → hex" },
            { value: "decode", label: "Hex → text" },
          ]}
        />
        {mode === "encode" ? (
          <Select
            label="Separator"
            value={separator}
            onChange={setSeparator}
            options={HEX_SEPARATORS}
          />
        ) : (
          <p className="hint-line" style={{ paddingBottom: 4 }}>
            Accepts spaces, colons, 0x prefixes and \x escapes.
          </p>
        )}
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={mode === "encode" ? "Hello" : "48 65 6C 6C 6F"}
          actions={<ResetButton onClick={() => { setInput(""); setMode("encode"); setSeparator("space"); }} />}
          footer="The input is encoded as UTF-8 before conversion."
        />
        <OutputPanel value={output} error={error} />
      </div>
    </div>
  );
}
