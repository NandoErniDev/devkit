import { useState } from "react";
import { formatSql } from "../../lib/sql";
import { Checkbox, OutputPanel, ResetButton, Select, TextPanel } from "../../components/ui";

export default function SqlFormatter() {
  const [input, setInput] = useState("");
  const [indent, setIndent] = useState<"2" | "4">("2");
  const [uppercase, setUppercase] = useState(true);
  const output = input.trim() === "" ? "" : formatSql(input, { indent: Number(indent), uppercase });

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
          ]}
        />
        <div className="row" style={{ paddingTop: 18 }}>
          <Checkbox checked={uppercase} onChange={setUppercase} label="Uppercase keywords" />
        </div>
      </div>
      <div className="workspace">
        <TextPanel
          value={input}
          onChange={setInput}
          placeholder="select u.id, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = true group by u.id order by orders desc limit 20;"
          actions={<ResetButton onClick={() => { setInput(""); setIndent("2"); setUppercase(true); }} />}
        />
        <OutputPanel value={output} label="Formatted" />
      </div>
      <p className="hint-line">
        Formatting is structural and dialect-neutral. It does not validate SQL syntax or execute anything.
      </p>
    </div>
  );
}
