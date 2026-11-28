import { useState } from "react";
import { parseUrl } from "../../lib/network";
import {
  Callout,
  CopyButton,
  DataTable,
  Field,
  Input,
  Panel,
  ResetButton,
} from "../../components/ui";

export default function UrlParser() {
  const [input, setInput] = useState("");
  const parsed = input.trim() === "" ? null : parseUrl(input);

  return (
    <div className="tool__body">
      <Panel
        title="URL"
        actions={
          <>
            {parsed?.ok && <CopyButton value={parsed.value.href} label="Copy URL" />}
            <ResetButton onClick={() => setInput("")} />
          </>
        }
      >
        <Field label="Absolute URL" htmlFor="url-input">
          <Input
            id="url-input"
            className="input--mono"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="https://example.com:8080/path?q=devkit#tools"
            spellCheck={false}
          />
        </Field>
      </Panel>
      {!parsed ? (
        <Callout>Paste a URL to break it into its components. A missing scheme is assumed to be https.</Callout>
      ) : parsed.ok ? (
        <>
          {parsed.value.inferredScheme && (
            <Callout>No scheme was given, so https:// was assumed for parsing.</Callout>
          )}
          <div className="workspace">
            <Panel title="Components" bodyClassName="panel__body--flush">
              <DataTable
                columns={["Component", "Value"]}
                rows={[
                  ["Protocol", <span className="mono">{parsed.value.protocol || "—"}</span>],
                  ["Origin", <span className="mono">{parsed.value.origin || "—"}</span>],
                  ["Host", <span className="mono">{parsed.value.host || "—"}</span>],
                  ["Hostname", <span className="mono">{parsed.value.hostname || "—"}</span>],
                  ["Port", <span className="mono">{parsed.value.port || "default"}</span>],
                  ["Pathname", <span className="mono">{parsed.value.pathname || "/"}</span>],
                  ["Query", <span className="mono">{parsed.value.search || "—"}</span>],
                  ["Fragment", <span className="mono">{parsed.value.hash || "—"}</span>],
                  ["Username", <span className="mono">{parsed.value.username || "—"}</span>],
                  ["Password", <span className="mono">{parsed.value.password ? "••••" : "—"}</span>],
                ].map(([label, value]) => [<span className="muted">{label}</span>, value])}
              />
            </Panel>
            <Panel
              title="Query parameters"
              actions={<span className="panel__sub">{parsed.value.params.length}</span>}
              bodyClassName="panel__body--flush"
            >
              {parsed.value.params.length === 0 ? (
                <p className="hint-line" style={{ padding: 12 }}>
                  No query parameters.
                </p>
              ) : (
                <DataTable
                  columns={["Key", "Decoded value"]}
                  rows={parsed.value.params.map((param) => [
                    <span className="mono">{param.key}</span>,
                    <span className="mono">{param.value || <span className="faint">empty</span>}</span>,
                  ])}
                />
              )}
            </Panel>
          </div>
        </>
      ) : (
        <Callout tone="error">{parsed.error}</Callout>
      )}
    </div>
  );
}
