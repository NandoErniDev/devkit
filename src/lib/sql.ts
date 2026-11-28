export interface SqlFormatOptions {
  indent?: number;
  uppercase?: boolean;
}

const KEYWORDS = new Set(
  `ADD ALL ALTER AND ANY AS ASC AVG BETWEEN BY CASE CAST CHECK COALESCE COLUMN CONSTRAINT COUNT CREATE CROSS CURRENT_DATE CURRENT_TIME CURRENT_TIMESTAMP DATABASE DEFAULT DELETE DESC DISTINCT DROP ELSE END EXCEPT EXISTS FALSE FETCH FOREIGN FROM FULL GROUP HAVING IF IN INDEX INNER INSERT INTERSECT INTO IS JOIN KEY LEFT LIKE LIMIT MAX MIN NOT NULL OFFSET ON OR ORDER OUTER OVER PARTITION PRIMARY REFERENCES RETURNING RIGHT ROW ROWS SELECT SET SUM TABLE THEN TO TRANSACTION TRUE TRUNCATE UNION UNIQUE UPDATE USING VALUES VIEW WHEN WHERE WITH`.split(
    " ",
  ),
);

const FUNCTION_KEYWORDS = new Set([
  "COUNT",
  "SUM",
  "AVG",
  "MIN",
  "MAX",
  "COALESCE",
  "NULLIF",
  "LOWER",
  "UPPER",
  "LENGTH",
  "ROW_NUMBER",
  "RANK",
  "DENSE_RANK",
]);

type TokenType = "word" | "number" | "string" | "comment" | "punct" | "operator";

interface Token {
  type: TokenType;
  value: string;
}

const TOKEN_RE =
  /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|\\.|[^'\\])*'|"(?:[^"]|"")*"|`(?:[^`]|``)*`|\d+(?:\.\d+)?|[A-Za-z_@][A-Za-z0-9_$@#]*|<>|!=|<=|>=|\|\||::|:=|[(),;.]|[=<>+\-*/%]|\S/g;

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  for (const match of input.matchAll(TOKEN_RE)) {
    const value = match[0];
    if (/^--|^\/\*/.test(value)) tokens.push({ type: "comment", value });
    else if (/^['"`]/.test(value)) tokens.push({ type: "string", value });
    else if (/^\d/.test(value)) tokens.push({ type: "number", value });
    else if (/^[A-Za-z_@]/.test(value)) tokens.push({ type: "word", value });
    else if (/^[(),;.]$/.test(value)) tokens.push({ type: "punct", value });
    else tokens.push({ type: "operator", value });
  }
  return tokens;
}

const CLAUSE_PAIRS: Record<string, string> = {
  GROUP: "GROUP BY",
  ORDER: "ORDER BY",
  UNION: "UNION ALL",
  INSERT: "INSERT INTO",
  DELETE: "DELETE FROM",
  CREATE: "CREATE TABLE",
  ALTER: "ALTER TABLE",
  DROP: "DROP TABLE",
  LEFT: "LEFT JOIN",
  RIGHT: "RIGHT JOIN",
  INNER: "INNER JOIN",
  OUTER: "OUTER JOIN",
  FULL: "FULL JOIN",
  CROSS: "CROSS JOIN",
  PRIMARY: "PRIMARY KEY",
  FOREIGN: "FOREIGN KEY",
  IS: "IS NOT",
  NOT: "NOT NULL",
};

type ClauseKind = "select" | "plain" | "condition" | "list" | "join";

const CLAUSES: Record<string, ClauseKind> = {
  SELECT: "select",
  FROM: "plain",
  WHERE: "condition",
  HAVING: "condition",
  "GROUP BY": "list",
  "ORDER BY": "list",
  LIMIT: "plain",
  OFFSET: "plain",
  VALUES: "list",
  SET: "list",
  UNION: "plain",
  "UNION ALL": "plain",
  JOIN: "join",
  "LEFT JOIN": "join",
  "RIGHT JOIN": "join",
  "INNER JOIN": "join",
  "OUTER JOIN": "join",
  "FULL JOIN": "join",
  "CROSS JOIN": "join",
  "INSERT INTO": "plain",
  UPDATE: "plain",
  "DELETE FROM": "plain",
  WITH: "plain",
  "CREATE TABLE": "plain",
  "ALTER TABLE": "plain",
  "DROP TABLE": "plain",
};

export function formatSql(input: string, options: SqlFormatOptions = {}): string {
  const indentSize = Math.min(Math.max(options.indent ?? 2, 1), 8);
  const uppercase = options.uppercase ?? true;
  const tokens = tokenize(input);
  if (tokens.length === 0) return "";
  let indent = 0;
  let line = "";
  const output: string[] = [];
  let selectIndent = false;
  let listIndent = false;
  let extraIndent = false;
  let suppressSpace = false;
  const parens: Array<{ subquery: boolean; baseIndent: number }> = [];
  const unit = " ".repeat(indentSize);

  const pad = (): string => unit.repeat(Math.max(indent, 0));
  const push = (): void => {
    if (line.trim() !== "") {
      output.push(`${pad()}${extraIndent ? unit : ""}${line.trim()}`);
    }
    line = "";
    extraIndent = false;
  };
  const append = (text: string, space = true): void => {
    if (line !== "" && space && !suppressSpace && !line.endsWith(" ") && !line.endsWith("(")) {
      line += " ";
    }
    line += text;
    suppressSpace = false;
  };
  const resetIndents = (): void => {
    if (selectIndent) {
      indent = Math.max(indent - 1, 0);
      selectIndent = false;
    }
    if (listIndent) {
      indent = Math.max(indent - 1, 0);
      listIndent = false;
    }
  };

  const isKeyword = (token: Token | undefined): boolean =>
    token?.type === "word" && KEYWORDS.has(token.value.toUpperCase());

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    const previous = tokens[index - 1];
    const next = tokens[index + 1];

    if (token.type === "comment") {
      if (token.value.startsWith("--")) {
        push();
        output.push(`${pad()}${token.value}`);
      } else {
        append(token.value, line !== "");
      }
      continue;
    }

    if (token.type === "punct") {
      if (token.value === "(") {
        const startsSubquery =
          next?.type === "word" && ["SELECT", "WITH", "VALUES"].includes(next.value.toUpperCase());
        const previousWord = previous?.type === "word" ? previous.value.toUpperCase() : "";
        const functionLike =
          previous?.type === "word" &&
          (!KEYWORDS.has(previousWord) || FUNCTION_KEYWORDS.has(previousWord));
        append("(", Boolean(previous) && !functionLike);
        if (startsSubquery) {
          push();
          parens.push({ subquery: true, baseIndent: indent });
          indent += 1;
        } else {
          parens.push({ subquery: false, baseIndent: indent });
        }
        continue;
      }
      if (token.value === ")") {
        const context = parens.pop();
        if (context?.subquery) {
          indent = context.baseIndent;
          selectIndent = false;
          listIndent = false;
          push();
          append(")", false);
        } else {
          append(")", false);
        }
        continue;
      }
      if (token.value === ",") {
        append(",", false);
        if (parens.length > 0) {
          /* keep function arguments and tuples on one line */
        } else if (selectIndent || listIndent) {
          push();
        }
        continue;
      }
      if (token.value === ".") {
        append(".", false);
        suppressSpace = true;
        continue;
      }
      if (token.value === ";") {
        append(";", false);
        push();
        resetIndents();
        indent = 0;
        output.push("");
        continue;
      }
    }

    if (token.type === "operator") {
      const tight = ["::"].includes(token.value);
      append(token.value, !tight);
      continue;
    }

    if (token.type === "word") {
      const upper = token.value.toUpperCase();
      const pairKey = CLAUSE_PAIRS[upper];
      const pair = pairKey && next?.type === "word" && pairKey.endsWith(next.value.toUpperCase())
        ? pairKey
        : null;
      const phrase = pair ?? upper;
      if (pair) index += 1;

      if (upper === "AND" || upper === "OR") {
        push();
        extraIndent = true;
        append(uppercase ? upper : token.value);
        continue;
      }

      const clause = CLAUSES[phrase];
      if (clause) {
        push();
        resetIndents();
        if (clause === "select") {
          append(uppercase ? phrase : token.value, false);
          push();
          indent += 1;
          selectIndent = true;
        } else if (clause === "condition") {
          append(uppercase ? phrase : token.value, false);
        } else if (clause === "list") {
          append(uppercase ? phrase : token.value, false);
          indent += 1;
          listIndent = true;
        } else {
          append(uppercase ? phrase : token.value, false);
        }
        continue;
      }

      if (upper === "ON") {
        append(uppercase ? upper : token.value);
        continue;
      }

      append(KEYWORDS.has(upper) && uppercase ? upper : token.value, true);
      continue;
    }

    append(token.value, true);
  }
  push();
  const text = output.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return text;
}
