import { useState } from "react";
import { duplicateKeys, parseQuery } from "../../lib/network";
import {
  Callout,
  DataTable,
  Field,
  Input,
  Panel,
  ResetButton,
  Stats,
  Tag,
} from "../../components/ui";

export default function QueryParams() {
  const [input, setInput] = useState("");
  const params = parseQuery(input);
  const duplicates = duplicateKeys(params);
  const uniqueKeys = new Set(params.map((param) => param.key)).size;
  const normalized = params
    .map((param) => `${encodeURIComponent(param.key)}=${encodeURIComponent(param.value)}`)
    .join("&");

  return (
    <div className="tool__body">
      <Panel title="Query string" actions={<ResetButton onClick={() => setInput("")} />}>
        <Field label="URL or query string" htmlFor="query-input">
          <Input
            id="query-input"
            className="input--mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="?utm_source=devkit&tag=a&tag=b"
            spellCheck={false}
          />
        </Field>
        <p className="hint-line">A leading ? is optional. Values are decoded, and + is treated as a space.</p>
      </Panel>
      {duplicates.length > 0 && (
        <Callout>Duplicate keys found: {duplicates.map((key) => `“${key}”`).join(", ")}.</Callout>
      )}
      <Stats
        items={[
          { label: "Parameters", value: params.length.toLocaleString("en-US") },
          { label: "Unique keys", value: uniqueKeys.toLocaleString("en-US") },
          { label: "Duplicates", value: duplicates.length.toLocaleString("en-US") },
        ]}
      />
      <Panel
        title="Decoded parameters"
        actions={<span className="panel__sub">{params.length}</span>}
        bodyClassName="panel__body--flush"
      >
        {params.length === 0 ? (
          <p className="hint-line" style={{ padding: 12 }}>
            No parameters parsed yet.
          </p>
        ) : (
          <DataTable
            columns={["#", "Key", "Value", "Notes"]}
            rows={params.map((param, index) => [
              <span className="num">{index + 1}</span>,
              <span className="mono">{param.key}</span>,
              <span className="mono">{param.value || <span className="faint">empty</span>}</span>,
              duplicates.includes(param.key) ? <Tag mono>duplicate</Tag> : <span className="faint">—</span>,
            ])}
          />
        )}
      </Panel>
      <Panel
        title="Normalized encoding"
        actions={<span className="panel__sub">encodeURIComponent</span>}
        bodyClassName="panel__body--pad-sm"
      >
        <pre className="output output--bare" style={{ minHeight: 60 }} data-primary-output>
          {normalized}
        </pre>
      </Panel>
    </div>
  );
}
