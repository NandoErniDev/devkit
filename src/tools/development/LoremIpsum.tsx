import { useMemo, useState } from "react";
import { generateLorem, type LoremUnit } from "../../lib/lorem";
import { countText } from "../../lib/text";
import {
  Button,
  Checkbox,
  Field,
  Input,
  OutputPanel,
  ResetButton,
  Segmented,
  Stats,
} from "../../components/ui";

export default function LoremIpsum() {
  const [unit, setUnit] = useState<LoremUnit>("paragraphs");
  const [count, setCount] = useState(3);
  const [startWithLorem, setStartWithLorem] = useState(true);
  const [nonce, setNonce] = useState(0);

  const output = useMemo(
    () => generateLorem({ unit, count, startWithLorem }),
    [unit, count, startWithLorem, nonce],
  );
  const stats = countText(output);

  const reset = () => {
    setUnit("paragraphs");
    setCount(3);
    setStartWithLorem(true);
    setNonce((value) => value + 1);
  };

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: "paragraphs", label: "Paragraphs" },
            { value: "sentences", label: "Sentences" },
            { value: "words", label: "Words" },
          ]}
        />
        <Field label="Amount" htmlFor="lorem-count">
          <Input
            id="lorem-count"
            type="number"
            min={1}
            max={200}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            style={{ width: 84 }}
            className="input--sm"
          />
        </Field>
        <div className="row" style={{ paddingTop: 18 }}>
          <Checkbox checked={startWithLorem} onChange={setStartWithLorem} label="Start with “Lorem ipsum”" />
        </div>
        <div className="inline-actions" style={{ marginLeft: "auto" }}>
          <ResetButton onClick={reset} />
          <Button variant="primary" onClick={() => setNonce((value) => value + 1)}>
            Generate
          </Button>
        </div>
      </div>
      <OutputPanel value={output} meta={`${stats.words.toLocaleString("en-US")} words`} maxHeight={460} />
      <Stats
        items={[
          { label: "Words", value: stats.words.toLocaleString("en-US") },
          { label: "Characters", value: stats.characters.toLocaleString("en-US") },
          { label: "Sentences", value: stats.sentences.toLocaleString("en-US") },
          { label: "Paragraphs", value: stats.paragraphs.toLocaleString("en-US") },
        ]}
      />
    </div>
  );
}
