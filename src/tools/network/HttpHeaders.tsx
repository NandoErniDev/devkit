import { useState } from "react";
import { httpHeaders, searchReference } from "../../lib/network";
import { DataTable, Panel, SearchField, Segmented, Tag } from "../../components/ui";

type Direction = "all" | "Request" | "Response";

export default function HttpHeaders() {
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState<Direction>("all");
  const all = httpHeaders();
  const byDirection =
    direction === "all"
      ? all
      : all.filter((header) => header.direction === direction || header.direction === "Both");
  const filtered = searchReference(byDirection, query, ["name", "direction", "description"]);

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "all", label: "All" },
            { value: "Request", label: "Request" },
            { value: "Response", label: "Response" },
          ]}
        />
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search header or behavior…"
          className="tool-search"
        />
        <span className="hint-line">{filtered.length} headers</span>
      </div>
      <Panel title="HTTP headers" bodyClassName="panel__body--flush">
        {filtered.length === 0 ? (
          <p className="hint-line" style={{ padding: 14 }}>
            No headers match “{query}”.
          </p>
        ) : (
          <DataTable
            columns={["Header", "Direction", "Purpose"]}
            rows={filtered.map((header) => [
              <span className="mono">{header.name}</span>,
              <Tag>{header.direction}</Tag>,
              <span className="muted">{header.description}</span>,
            ])}
          />
        )}
      </Panel>
      <p className="hint-line">Common headers from RFC 9110 and related specifications.</p>
    </div>
  );
}
