import { useMemo, useState } from "react";
import { generateUuids, type UuidVersion } from "../../lib/uuid";
import {
  Button,
  Checkbox,
  Field,
  Input,
  OutputPanel,
  ResetButton,
  Segmented,
} from "../../components/ui";

export default function UuidGenerator() {
  const [version, setVersion] = useState<UuidVersion>("v4");
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [braces, setBraces] = useState(false);
  const [nonce, setNonce] = useState(0);

  const ids = useMemo(
    () => generateUuids({ version, count, uppercase, hyphens, braces }),
    [version, count, uppercase, hyphens, braces, nonce],
  );

  const reset = () => {
    setVersion("v4");
    setCount(5);
    setUppercase(false);
    setHyphens(true);
    setBraces(false);
    setNonce((value) => value + 1);
  };

  return (
    <div className="tool__body">
      <div className="opts">
        <Segmented
          label="Version"
          value={version}
          onChange={setVersion}
          options={[
            { value: "v4", label: "v4 random" },
            { value: "v7", label: "v7 time-ordered" },
          ]}
        />
        <Field label="Count" htmlFor="uuid-count">
          <Input
            id="uuid-count"
            type="number"
            min={1}
            max={500}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
            style={{ width: 84 }}
            className="input--sm"
          />
        </Field>
        <div className="row" style={{ paddingTop: 18 }}>
          <Checkbox checked={uppercase} onChange={setUppercase} label="Uppercase" />
          <Checkbox checked={hyphens} onChange={setHyphens} label="Hyphens" />
          <Checkbox checked={braces} onChange={setBraces} label="Braces" />
        </div>
        <div className="inline-actions" style={{ marginLeft: "auto" }}>
          <ResetButton onClick={reset} />
          <Button variant="primary" onClick={() => setNonce((value) => value + 1)}>
            Regenerate
          </Button>
        </div>
      </div>
      <OutputPanel
        value={ids.join("\n")}
        meta={`${ids.length} ${ids.length === 1 ? "UUID" : "UUIDs"}`}
        placeholder="UUIDs appear here"
        maxHeight={430}
      />
      <p className="hint-line">
        Generated locally with <span className="code">crypto.getRandomValues</span>. v7 embeds a millisecond
        timestamp and is sortable.
      </p>
    </div>
  );
}
