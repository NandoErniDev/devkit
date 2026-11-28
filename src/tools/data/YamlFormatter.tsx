import { useState } from "react";
import { formatYaml, validateYaml } from "../../lib/yaml";
import {
  Callout,
  OutputPanel,
  ResetButton,
  Select,
  TextPanel,
} from "../../components/ui";

export default function YamlFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4">("2");
  const hasInput = input.trim() !== "";
  const formatted = hasInput ? formatYaml(input, Number(indent) as 2 | 4) : null;
  const validation = hasInput ? validateYaml(input) : null;

  return (
    <div className="tool__body">
      {validation && (
        validation.ok ? (
          <Callout tone="success" title="Valid YAML.">
            {validation.value.documents} {validation.value.documents === 1 ? "document" : "documents"}
            {validation.value.warnings.length > 0 ? ` · ${validation.value.warnings.length} warning(s)` : ""}
          </Callout>
        ) : (
          <Callout tone="error" title="Invalid YAML">
            {validation.error}
          </Callout>
        )
      )}
      <div className="opts">
        <Select
          label="Indent"
          value={indent}
          onChange={setIndent}
          options={[
            { value: "2", label: "2 spaces" },
            { value: "4", label: "4 spaces" },
          ]}
        />
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder={"name: devkit\ntools:\n  - json\n  - yaml"}
          actions={<ResetButton onClick={() => { setInput(""); setIndent("2"); }} />}
        />
        <OutputPanel
          value={formatted && formatted.ok ? formatted.value.output : ""}
          error={formatted && !formatted.ok ? formatted.error : null}
          label="Formatted"
        />
      </div>
    </div>
  );
}
