import { useState } from "react";
import { findReplace } from "../../lib/text";
import {
  Callout,
  Checkbox,
  Field,
  Input,
  OutputPanel,
  Panel,
  ResetButton,
  TextPanel,
} from "../../components/ui";

export default function FindReplace() {
  const [input, setInput] = useState("");
  const [find, setFind] = useState("");
  const [replacement, setReplacement] = useState("");
  const [regex, setRegex] = useState(false);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);

  const result = find === "" ? null : findReplace(input, find, replacement, { regex, caseSensitive, wholeWord });
  const error = result && !result.ok ? result.error : null;
  const output = result && result.ok ? result.value.output : find === "" ? input : "";
  const count = result && result.ok ? result.value.count : 0;

  const reset = () => {
    setInput("");
    setFind("");
    setReplacement("");
    setRegex(false);
    setCaseSensitive(false);
    setWholeWord(false);
  };

  return (
    <div className="tool__body">
      <Panel
        title="Find and replace"
        actions={<ResetButton onClick={reset} />}
      >
        <div className="field-row">
          <Field label="Find" htmlFor="find-text">
            <Input
              id="find-text"
              value={find}
              onChange={(event) => setFind(event.target.value)}
              placeholder={regex ? "\\bword\\b" : "text to find"}
              className="input--mono"
            />
          </Field>
          <Field label="Replace with" htmlFor="replace-text" hint="Use $1 for capture groups">
            <Input
              id="replace-text"
              value={replacement}
              onChange={(event) => setReplacement(event.target.value)}
              placeholder="replacement"
              className="input--mono"
            />
          </Field>
        </div>
        <div className="row">
          <Checkbox checked={regex} onChange={setRegex} label="Regular expression" />
          <Checkbox checked={caseSensitive} onChange={setCaseSensitive} label="Case sensitive" />
          <Checkbox checked={wholeWord} onChange={setWholeWord} label="Whole word" />
        </div>
        {error && <Callout tone="error">{error}</Callout>}
      </Panel>
      <div className="workspace">
        <TextPanel value={input} onChange={setInput} placeholder="The quick brown fox jumps over the lazy dog." />
        <OutputPanel value={output} error={error} meta={`${count} ${count === 1 ? "match" : "matches"}`} />
      </div>
    </div>
  );
}
