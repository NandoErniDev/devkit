import { useState } from "react";
import { mimeTypes, searchReference } from "../../lib/network";
import { DataTable, Panel, SearchField } from "../../components/ui";

export default function MimeTypes() {
  const [query, setQuery] = useState("");
  const all = mimeTypes();
  const filtered = searchReference(all, query, ["type", "extensions", "description"]);

  return (
    <div className="tool__body">
      <div className="row">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search type, extension or description…"
          className="tool-search"
        />
        <span className="hint-line">
          {filtered.length} of {all.length} types
        </span>
      </div>
      <Panel title="MIME types" bodyClassName="panel__body--flush">
        {filtered.length === 0 ? (
          <p className="hint-line" style={{ padding: 14 }}>
            No MIME types match “{query}”.
          </p>
        ) : (
          <DataTable
            columns={["Type", "Extensions", "Description"]}
            rows={filtered.map((entry) => [
              <span className="mono">{entry.type}</span>,
              <span className="mono faint">{entry.extensions}</span>,
              <span className="muted">{entry.description}</span>,
            ])}
          />
        )}
      </Panel>
      <p className="hint-line">
        Used in <span className="code">Content-Type</span> headers. Charset parameters are omitted here.
      </p>
    </div>
  );
}
