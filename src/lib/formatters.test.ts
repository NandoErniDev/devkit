import { describe, expect, it } from "vitest";
import { formatCss } from "./css";
import { formatHtml } from "./html";
import { formatSql } from "./sql";

describe("SQL formatter", () => {
  it("indents clauses and select lists", () => {
    const output = formatSql("select id, name from users where id = 1 and active = true;");
    expect(output).toBe(
      ["SELECT", "  id,", "  name", "FROM users", "WHERE id = 1", "  AND active = TRUE;"].join("\n"),
    );
  });

  it("joins tables on one line", () => {
    const output = formatSql(
      "select u.id from users u left join orders o on o.user_id = u.id order by u.id desc limit 10;",
    );
    expect(output).toContain("FROM users u");
    expect(output).toContain("LEFT JOIN orders o ON o.user_id = u.id");
    expect(output).toContain("ORDER BY");
    expect(output).toContain("LIMIT 10;");
  });

  it("keeps function calls compact and strings intact", () => {
    const output = formatSql("select count(*), 'a, b' from t;");
    expect(output).toContain("COUNT(*)");
    expect(output).toContain("'a, b'");
  });

  it("can keep keyword casing", () => {
    const output = formatSql("select id from t", { uppercase: false });
    expect(output.startsWith("select")).toBe(true);
  });

  it("formats subqueries with indentation", () => {
    const output = formatSql("select * from (select id from t) as x;");
    expect(output).toContain("FROM (");
    expect(output).toContain("SELECT");
    expect(output).toContain(") AS x;");
  });
});

describe("HTML formatter", () => {
  it("indents nested elements", () => {
    expect(formatHtml("<section><h1>Title</h1><img src='x.png'></section>")).toBe(
      ["<section>", "  <h1>Title</h1>", "  <img src='x.png'>", "</section>"].join("\n"),
    );
  });

  it("keeps short text inline and voids void elements", () => {
    expect(formatHtml("<p>Hello <strong>world</strong></p>")).toBe(
      ["<p>", "  Hello", "  <strong>world</strong>", "</p>"].join("\n"),
    );
    expect(formatHtml("<div><br><hr></div>")).toBe(["<div>", "  <br>", "  <hr>", "</div>"].join("\n"));
  });

  it("preserves script content", () => {
    const output = formatHtml("<div><script>if (a < b) { run(); }</script></div>");
    expect(output).toContain("<script>");
    expect(output).toContain("if (a < b) { run(); }");
    expect(output).toContain("</script>");
  });

  it("keeps comments and doctypes", () => {
    const output = formatHtml("<!DOCTYPE html><!-- note --><html><body></body></html>");
    expect(output).toBe("<!DOCTYPE html>\n<!-- note -->\n<html>\n  <body></body>\n</html>");
  });
});

describe("CSS formatter", () => {
  it("formats declarations", () => {
    expect(formatCss(".card{display:flex;gap:12px}")).toBe(".card {\n  display: flex;\n  gap: 12px;\n}");
  });

  it("formats nested at-rules", () => {
    const output = formatCss("@media (max-width:600px){.card{flex-direction:column}}");
    expect(output).toContain("@media (max-width:600px) {");
    expect(output).toContain("  .card {");
    expect(output).toContain("    flex-direction: column;");
  });

  it("keeps pseudo selectors and comments", () => {
    const output = formatCss(".a:hover{color:red}/* note */.b{margin:0}");
    expect(output).toContain(".a:hover {");
    expect(output).toContain("/* note */");
    expect(output).toContain(".b {");
  });

  it("tolerates missing semicolons", () => {
    expect(formatCss(".a{color:red}")).toContain("color: red;");
  });

  it("does not split url data", () => {
    const output = formatCss('.a{background:url("data:image/png;base64,AA==")}');
    expect(output).toContain('url("data:image/png;base64,AA==")');
  });
});
