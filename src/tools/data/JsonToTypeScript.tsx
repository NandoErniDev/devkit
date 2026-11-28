import { useState } from "react";
import { jsonToTypeScript } from "../../lib/json";
import {
  Field,
  Input,
  OutputPanel,
  ResetButton,
  Select,
  TextPanel,
} from "../../components/ui";

export default function JsonToTypeScript() {
  const [input, setInput] = useState("");
  const [rootName, setRootName] = useState("Root");
  const [style, setStyle] = useState<"interface" | "type">("interface");

  const result = input.trim() === "" ? null : jsonToTypeScript(input, { rootName, style });
  const output = result && result.ok ? result.value : "";
  const error = result && !result.ok ? result.error : null;

  return (
    <div className="tool__body">
      <div className="opts">
        <Field label="Root name" htmlFor="ts-root">
          <Input
            id="ts-root"
            value={rootName}
            onChange={(event) => setRootName(event.target.value)}
            className="input--mono input--sm"
            style={{ width: 180 }}
          />
        </Field>
        <Select
          label="Declaration"
          value={style}
          onChange={setStyle}
          options={[
            { value: "interface", label: "interface" },
            { value: "type", label: "type alias" },
          ]}
        />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={'{"id":1,"name":"Ada","roles":["admin"],"active":true}'}
          actions={<ResetButton onClick={() => { setInput(""); setRootName("Root"); setStyle("interface"); }} />}
          footer="Arrays of objects are merged; properties missing from some items become optional."
        />
        <OutputPanel value={output} error={error} label="TypeScript" />
      </div>
    </div>
  );
}
