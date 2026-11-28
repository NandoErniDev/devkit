import { parseAllDocuments, stringify, type Document, type YAMLError } from "yaml";
import { err, ok, type Result } from "./result";

function describeYamlError(input: string, error: YAMLError): string {
  const position = error.linePos?.[0];
  let location = "";
  if (position) {
    location = `Line ${position.line}, column ${position.col}: `;
  } else if (Array.isArray(error.pos) && typeof error.pos[0] === "number") {
    const offset = error.pos[0];
    const before = input.slice(0, offset);
    const line = before.split("\n").length;
    const column = offset - before.lastIndexOf("\n");
    location = `Line ${line}, column ${column}: `;
  }
  return `${location}${error.message}`;
}

export interface YamlResult {
  output: string;
  documents: number;
}

export function formatYaml(input: string, indent: 2 | 4 = 2): Result<YamlResult> {
  if (input.trim() === "") return err("Input is empty.");
  let documents: Document[];
  try {
    documents = parseAllDocuments(input, { prettyErrors: false, strict: false });
  } catch (error) {
    return err(error instanceof Error ? error.message : "Could not parse YAML.");
  }
  const errors = documents.flatMap((document) => document.errors);
  if (errors.length > 0) return err(describeYamlError(input, errors[0]));
  const output = documents
    .map((document) => {
      const value = document.toJS();
      if (value === null || value === undefined) return "";
      return stringify(value, { indent, lineWidth: 0 }).trimEnd();
    })
    .filter((part) => part !== "")
    .join("\n---\n");
  return ok({ output, documents: documents.length });
}

export interface YamlValidation {
  documents: number;
  warnings: string[];
}

export function validateYaml(input: string): Result<YamlValidation> {
  if (input.trim() === "") return err("Input is empty.");
  let documents: Document[];
  try {
    documents = parseAllDocuments(input, { prettyErrors: false, strict: false });
  } catch (error) {
    return err(error instanceof Error ? error.message : "Could not parse YAML.");
  }
  const errors = documents.flatMap((document) => document.errors);
  if (errors.length > 0) return err(errors.map((error) => describeYamlError(input, error)).join("\n"));
  const warnings = documents
    .flatMap((document) => document.warnings)
    .map((warning) => describeYamlError(input, warning));
  return ok({ documents: documents.length, warnings });
}
