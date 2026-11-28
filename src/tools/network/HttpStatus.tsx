import { useState } from "react";
import { searchReference, statusCodes } from "../../lib/network";
import { DataTable, Panel, SearchField, Tag } from "../../components/ui";

export default function HttpStatus() {
  const [query, setQuery] = useState("");
  const all = statusCodes();
  const filtered = searchReference(all, query, ["code", "name", "group", "description"]);

  return (
    <div className="tool__body">
      <div className="row">
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search code, name or meaning…"
          className="tool-search"
        />
        <span className="hint-line">{filtered.length} of {all.length} codes</span>
      </div>
      <Panel title="Status codes" bodyClassName="panel__body--flush">
        {filtered.length === 0 ? (
          <p className="hint-line" style={{ padding: 14 }}>
            No status codes match “{query}”.
          </p>
        ) : (
          <DataTable
            columns={["Code", "Name", "Class", "Meaning"]}
            rows={filtered.map((status) => [
              <span className="mono">{status.code}</span>,
              <span>{status.name}</span>,
              <Tag>{status.group}</Tag>,
              <span className="muted">{status.description}</span>,
            ])}
          />
        )}
      </Panel>
      <p className="hint-line">
        Reference data follows RFC 9110 and the IANA HTTP Status Code Registry.
      </p>
    </div>
  );
}
