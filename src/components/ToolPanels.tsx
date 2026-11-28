"use client";

import { useMemo, useState } from "react";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";
import {
  ArrowDownUp,
  Check,
  Copy,
  Eraser,
  Minimize2,
  WandSparkles,
} from "lucide-react";

export type ToolId = "shortener" | "json" | "diff" | "password" | "base64" | "jwt" | "case" | "yaml";

type ValueKind = "json" | "yaml" | "plain";

function copyText(value: string) {
  return navigator.clipboard.writeText(value);
}

function lineColumnError(error: unknown, input: string): string {
  const message = error instanceof Error ? error.message : "Invalid input";
  const position = message.match(/position\s+(\d+)/i);
  if (position) {
    const offset = Number(position[1]);
    const before = input.slice(0, offset);
    return `${message} (line ${before.split("\n").length}, column ${offset - before.lastIndexOf("\n")})`;
  }
  return message;
}

function highlight(value: string, kind: ValueKind) {
  if (kind === "plain") return value;
  const jsonToken = /("(?:\\.|[^"\\])*"|true\b|false\b|null\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;
  const yamlToken = /(#.*$|"(?:\\.|[^"\\])*"|'[^']*'|(?:^|\s)[\w.-]+(?=\s*:)|\b(?:true|false|null|yes|no)\b|-?\d+(?:\.\d+)?)/gm;
  const pattern = kind === "json" ? jsonToken : yamlToken;
  const nodes: React.ReactNode[] = [];
  let last = 0;
  for (const match of value.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(value.slice(last, start));
    const token = match[0];
    let tokenClass = "toolbox-token-value";
    if (token.startsWith("#")) tokenClass = "toolbox-token-comment";
    else if (/^(true|false|null|yes|no)$/.test(token.trim())) tokenClass = "toolbox-token-literal";
    else if (/^-?\d/.test(token.trim())) tokenClass = "toolbox-token-number";
    else if (token.startsWith('"') || token.startsWith("'")) tokenClass = "toolbox-token-string";
    else if (kind === "yaml" && token.includes(":")) tokenClass = "toolbox-token-key";
    nodes.push(<span className={tokenClass} key={`${start}-${token}`}>{token}</span>);
    last = start + token.length;
  }
  if (last < value.length) nodes.push(value.slice(last));
  return nodes;
}

function Editor({
  label,
  value,
  onChange,
  placeholder,
  kind = "plain",
  readOnly = false,
  outputAction,
  minHeight = 300,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  kind?: ValueKind;
  readOnly?: boolean;
  outputAction?: React.ReactNode;
  minHeight?: number;
}) {
  return (
    <div className="toolbox-editor">
      <div className="toolbox-editor-header"><span>{label}</span>{outputAction}</div>
      <div className="toolbox-editor-body" style={{ minHeight }}>
        <pre className="toolbox-highlight" aria-hidden="true">{value ? highlight(value, kind) : <span className="toolbox-placeholder">{placeholder}</span>}</pre>
        <textarea
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder={placeholder}
          readOnly={readOnly}
          spellCheck={false}
          aria-label={label}
          className="toolbox-textarea"
        />
      </div>
    </div>
  );
}

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const handleCopy = async () => {
    try {
      await copyText(value);
      setCopied(true);
      setFailed(false);
      window.setTimeout(() => { setCopied(false); setFailed(false); }, 1500);
    } catch {
      setFailed(true);
      window.setTimeout(() => setFailed(false), 2000);
    }
  };
  return <button type="button" className={`toolbox-small-button ${failed ? "is-copy-failed" : ""}`} data-copy-output onClick={handleCopy} disabled={!value} title={failed ? "Clipboard access failed" : label} aria-live="polite">{failed ? <Copy size={14} /> : copied ? <Check size={14} /> : <Copy size={14} />}<span>{failed ? "Copy failed" : copied ? "Copied" : label}</span></button>;
}

function ClearButton({ onClick }: { onClick: () => void }) {
  return <button type="button" className="toolbox-small-button" onClick={onClick}><Eraser size={14} /><span>Clear</span></button>;
}

function ActionButton({ children, onClick, secondary = false }: { children: React.ReactNode; onClick: () => void; secondary?: boolean }) {
  return <button type="button" data-primary-action={!secondary || undefined} className={`toolbox-button ${secondary ? "toolbox-button-secondary" : ""}`} onClick={onClick}>{children}</button>;
}

function JsonFormatter() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const transform = (minify: boolean) => {
    try {
      if (!input.trim()) throw new Error("Paste JSON to get started.");
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, minify ? undefined : 2));
      setError("");
    } catch (reason) {
      setError(lineColumnError(reason, input));
      setOutput("");
    }
  };
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><div className="toolbox-button-group"><ActionButton onClick={() => transform(false)}><WandSparkles size={15} />Format</ActionButton><ActionButton secondary onClick={() => transform(true)}><Minimize2 size={15} />Minify</ActionButton></div><div className="toolbox-toolbar-right"><CopyButton value={output} /><ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} /></div></div>
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}
      <div className="toolbox-editor-grid"><Editor label="Input JSON" value={input} onChange={(value) => { setInput(value); setError(""); }} kind="json" placeholder={'Paste JSON here...\n{\n  "hello": "world"\n}'} /><Editor label="Formatted output" value={output} kind="json" readOnly outputAction={<CopyButton value={output} label="Copy" />} placeholder="Formatted result appears here." /></div>
    </div>
  );
}

type Difference = { path: string; kind: "added" | "removed" | "changed"; before?: unknown; after?: unknown };

function findDifferences(left: unknown, right: unknown, path = "$", differences: Difference[] = []): Difference[] {
  if (Object.is(left, right)) return differences;
  if (Array.isArray(left) && Array.isArray(right)) {
    const max = Math.max(left.length, right.length);
    for (let index = 0; index < max; index++) {
      const nextPath = `${path}[${index}]`;
      if (index >= left.length) differences.push({ path: nextPath, kind: "added", after: right[index] });
      else if (index >= right.length) differences.push({ path: nextPath, kind: "removed", before: left[index] });
      else findDifferences(left[index], right[index], nextPath, differences);
    }
  } else if (isRecord(left) && isRecord(right)) {
    const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const key of keys) {
      const nextPath = `${path}.${key}`;
      if (!(key in left)) differences.push({ path: nextPath, kind: "added", after: right[key] });
      else if (!(key in right)) differences.push({ path: nextPath, kind: "removed", before: left[key] });
      else findDifferences(left[key], right[key], nextPath, differences);
    }
  } else {
    differences.push({ path, kind: "changed", before: left, after: right });
  }
  return differences;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function JSONDiff() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [diffs, setDiffs] = useState<Difference[] | null>(null);
  const [error, setError] = useState("");
  const compare = () => {
    try {
      if (!left.trim() || !right.trim()) throw new Error("Enter JSON in both panels before comparing.");
      setDiffs(findDifferences(JSON.parse(left), JSON.parse(right)));
      setError("");
    } catch (reason) {
      setDiffs(null);
      setError(reason instanceof Error ? reason.message : "Could not compare JSON.");
    }
  };
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><ActionButton onClick={compare}><ArrowDownUp size={15} />Compare JSON</ActionButton><div className="toolbox-toolbar-right"><ClearButton onClick={() => { setLeft(""); setRight(""); setDiffs(null); setError(""); }} /></div></div>
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}
      <div className="toolbox-editor-grid"><Editor label="Original" value={left} onChange={(value) => { setLeft(value); setDiffs(null); }} kind="json" placeholder="First JSON document" minHeight={230} /><Editor label="Modified" value={right} onChange={(value) => { setRight(value); setDiffs(null); }} kind="json" placeholder="Second JSON document" minHeight={230} /></div>
      {diffs && <div className="toolbox-diff-results"><div className="toolbox-diff-heading"><strong>Comparison results</strong><span>{diffs.length} {diffs.length === 1 ? "change" : "changes"}</span></div>{diffs.length === 0 ? <p className="toolbox-diff-empty">The documents are identical.</p> : <div className="toolbox-diff-list">{diffs.map((diff) => <div className={`toolbox-diff-row is-${diff.kind}`} key={`${diff.path}-${diff.kind}`}><span className="toolbox-diff-kind">{diff.kind === "added" ? "+" : diff.kind === "removed" ? "−" : "~"}</span><code>{diff.path}</code><span className="toolbox-diff-values">{diff.kind !== "added" && <del>{JSON.stringify(diff.before)}</del>}{diff.kind === "changed" && <span aria-hidden="true"> → </span>}{diff.kind !== "removed" && <ins>{JSON.stringify(diff.after)}</ins>}</span></div>)}</div>}</div>}
    </div>
  );
}

const passwordSets = {
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?",
};
const ambiguous = new Set("0O1lI|".split(""));

function secureIndex(max: number) {
  const limit = Math.floor(256 / max) * max;
  const byte = new Uint8Array(1);
  do { crypto.getRandomValues(byte); } while (byte[0] >= limit);
  return byte[0] % max;
}

function shuffle(values: string[]) {
  for (let index = values.length - 1; index > 0; index--) {
    const other = secureIndex(index + 1);
    [values[index], values[other]] = [values[other], values[index]];
  }
  return values;
}

function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [count, setCount] = useState(1);
  const [options, setOptions] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: false });
  const [passwords, setPasswords] = useState<string[]>([]);
  const [error, setError] = useState("");
  const groups = useMemo(() => (Object.keys(passwordSets) as (keyof typeof passwordSets)[]).filter((key) => options[key]).map((key) => {
    const chars = passwordSets[key].split("");
    return options.excludeAmbiguous ? chars.filter((char) => !ambiguous.has(char)) : chars;
  }).filter((chars) => chars.length), [options]);
  const pool = groups.flat();
  const generate = () => {
    if (!groups.length) { setError("Select at least one character type."); setPasswords([]); return; }
    if (length < groups.length) { setError(`Choose a length of at least ${groups.length} for the selected character types.`); setPasswords([]); return; }
    setError("");
    setPasswords(Array.from({ length: count }, () => {
      const chars = groups.map((group) => group[secureIndex(group.length)]);
      while (chars.length < length) chars.push(pool[secureIndex(pool.length)]);
      return shuffle(chars).join("");
    }));
  };
  const strength = length >= 20 && groups.length >= 3 ? "Strong" : length >= 12 && groups.length >= 2 ? "Good" : "Basic";
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-password-output">{passwords.length ? passwords.map((password, index) => <div className="toolbox-password-row" key={`${index}-${password}`}><code>{password}</code><CopyButton value={password} label="Copy" /></div>) : <p>Generate a password to see it here.</p>}</div>
      {passwords.length > 0 && <div className="toolbox-strength"><span className={`toolbox-strength-indicator is-${strength.toLowerCase()}`} /><span>{strength} · informational estimate</span></div>}
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}
      <div className="toolbox-settings">
        <label className="toolbox-range-label">Length <strong>{length}</strong><input type="range" min="4" max="128" value={length} onChange={(event) => setLength(Number(event.target.value))} /></label>
        <label className="toolbox-field-label">How many?<select value={count} onChange={(event) => setCount(Number(event.target.value))}>{[1, 2, 3, 5, 10].map((number) => <option key={number} value={number}>{number}</option>)}</select></label>
      </div>
      <div className="toolbox-checkboxes">{([
        ["uppercase", "Uppercase (A-Z)"], ["lowercase", "Lowercase (a-z)"], ["numbers", "Numbers (0-9)"], ["symbols", "Symbols"],
      ] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={options[key]} onChange={(event) => setOptions((current) => ({ ...current, [key]: event.target.checked }))} />{label}</label>)}
        <label><input type="checkbox" checked={options.excludeAmbiguous} onChange={(event) => setOptions((current) => ({ ...current, excludeAmbiguous: event.target.checked }))} />Exclude ambiguous characters</label>
      </div>
      <ActionButton onClick={generate}><WandSparkles size={15} />Generate {count > 1 ? "passwords" : "password"}</ActionButton>
      <p className="toolbox-privacy-note">Generated locally with the Web Crypto API. Passwords are not sent or saved.</p>
    </div>
  );
}

function Base64Tool() {
  const [mode, setMode] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const run = () => {
    try {
      if (mode === "encode") {
        const bytes = new TextEncoder().encode(input);
        let binary = "";
        for (const byte of bytes) binary += String.fromCharCode(byte);
        setOutput(btoa(binary));
      } else {
        const compact = input.replace(/\s/g, "");
        if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(compact)) throw new Error("Enter valid Base64 text.");
        const binary = atob(compact);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        setOutput(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      }
      setError("");
    } catch (reason) {
      setOutput("");
      setError(reason instanceof Error ? reason.message : "Could not process this input.");
    }
  };
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><div className="toolbox-mode-switch"><button type="button" className={mode === "encode" ? "is-selected" : ""} onClick={() => { setMode("encode"); setError(""); }}>Encode</button><button type="button" className={mode === "decode" ? "is-selected" : ""} onClick={() => { setMode("decode"); setError(""); }}>Decode</button></div><div className="toolbox-toolbar-right"><button type="button" className="toolbox-small-button" onClick={() => { setInput(output); setOutput(input); setError(""); }}><ArrowDownUp size={14} /><span>Swap</span></button><ClearButton onClick={() => { setInput(""); setOutput(""); setError(""); }} /></div></div>
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}
      <div className="toolbox-editor-grid"><Editor label="Input" value={input} onChange={(value) => { setInput(value); setError(""); }} placeholder={mode === "encode" ? "Text to encode (UTF-8)" : "Base64 to decode"} /><Editor label="Output" value={output} readOnly outputAction={<CopyButton value={output} />} placeholder="Result appears here." /></div>
      <div className="toolbox-action-row"><ActionButton onClick={run}>{mode === "encode" ? "Encode to Base64" : "Decode Base64"}</ActionButton><span>UTF-8 and Unicode supported</span></div>
    </div>
  );
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

const claimLabels: Record<string, string> = {
  iss: "Issuer", sub: "Subject", aud: "Audience", exp: "Expires", nbf: "Not before", iat: "Issued at", jti: "JWT ID",
};

function formatClaim(value: unknown) {
  if (typeof value !== "number") return typeof value === "string" ? value : JSON.stringify(value);
  return `${new Date(value * 1000).toLocaleString()} (${value})`;
}

function JwtDecoder() {
  const [token, setToken] = useState("");
  const [header, setHeader] = useState<Record<string, unknown> | null>(null);
  const [payload, setPayload] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState("");
  const decode = () => {
    try {
      const parts = token.trim().split(".");
      if (parts.length !== 3 || parts.some((part) => !part)) throw new Error("A JWT must contain three non-empty Base64URL sections.");
      const parsedHeader: unknown = JSON.parse(decodeBase64Url(parts[0]));
      const parsedPayload: unknown = JSON.parse(decodeBase64Url(parts[1]));
      if (!isRecord(parsedHeader) || !isRecord(parsedPayload)) throw new Error("JWT header and payload must be JSON objects.");
      setHeader(parsedHeader);
      setPayload(parsedPayload);
      setError("");
    } catch (reason) {
      setHeader(null);
      setPayload(null);
      setError(reason instanceof Error ? reason.message : "Could not decode this token.");
    }
  };
  const now = Date.now() / 1000;
  const timeState = payload?.nbf !== undefined && typeof payload.nbf === "number" && payload.nbf > now
    ? "Not yet valid"
    : payload?.exp !== undefined && typeof payload.exp === "number" && payload.exp <= now
      ? "Expired"
      : payload ? "Valid by time claims" : "";
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><span className="toolbox-safety-label">Decoding only · signatures are not verified</span><ClearButton onClick={() => { setToken(""); setHeader(null); setPayload(null); setError(""); }} /></div>
      <label className="toolbox-input-label">JWT token<textarea className="toolbox-token-input" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Paste a JWT (header.payload.signature)" spellCheck={false} /></label>
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}
      <div className="toolbox-action-row"><ActionButton onClick={decode}>Decode token</ActionButton>{timeState && <strong className={`toolbox-time-status ${timeState === "Expired" ? "is-expired" : timeState === "Not yet valid" ? "is-pending" : "is-current"}`}>{timeState}</strong>}</div>
      {header && payload && <div className="toolbox-jwt-grid"><Editor label="Header" value={JSON.stringify(header, null, 2)} kind="json" readOnly outputAction={<CopyButton value={JSON.stringify(header, null, 2)} />} minHeight={190} /><div className="toolbox-jwt-claims"><Editor label="Payload" value={JSON.stringify(payload, null, 2)} kind="json" readOnly outputAction={<CopyButton value={JSON.stringify(payload, null, 2)} />} minHeight={190} /><div className="toolbox-claim-list">{Object.entries(payload).filter(([key]) => key in claimLabels).map(([key, value]) => <div className="toolbox-claim-row" key={key}><span>{claimLabels[key]} <code>{key}</code></span><strong>{formatClaim(value)}</strong></div>)}</div></div></div>}
      <p className="toolbox-privacy-note">The token is decoded in your browser and never sent to a server. Decoding does not establish token authenticity.</p>
    </div>
  );
}

type CaseStyle = "camel" | "pascal" | "snake" | "screaming_snake" | "kebab" | "screaming_kebab" | "lower" | "upper" | "title" | "sentence";
const caseOptions: { value: CaseStyle; label: string }[] = [
  { value: "camel", label: "camelCase" }, { value: "pascal", label: "PascalCase" }, { value: "snake", label: "snake_case" },
  { value: "screaming_snake", label: "SCREAMING_SNAKE_CASE" }, { value: "kebab", label: "kebab-case" }, { value: "screaming_kebab", label: "SCREAMING-KEBAB-CASE" },
  { value: "lower", label: "lowercase" }, { value: "upper", label: "UPPERCASE" }, { value: "title", label: "Title Case" }, { value: "sentence", label: "Sentence case" },
];

function wordsFrom(value: string) {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
}

function convertCase(value: string, style: CaseStyle) {
  return value.split("\n").map((line) => {
    const words = wordsFrom(line);
    if (style === "lower") return words.join(" ");
    if (style === "upper") return words.join(" ").toUpperCase();
    if (style === "title") return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
    if (style === "sentence") {
      const sentence = words.join(" ");
      return sentence ? sentence.charAt(0).toUpperCase() + sentence.slice(1) : "";
    }
    if (style === "camel") return words.map((word, index) => index ? word.charAt(0).toUpperCase() + word.slice(1) : word).join("");
    if (style === "pascal") return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("");
    const separator = style.endsWith("kebab") ? "-" : "_";
    const joined = words.join(separator);
    return style.startsWith("screaming") ? joined.toUpperCase() : joined;
  }).join("\n");
}

function CaseConverter() {
  const [input, setInput] = useState("");
  const [style, setStyle] = useState<CaseStyle>("camel");
  const output = useMemo(() => convertCase(input, style), [input, style]);
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><label className="toolbox-field-label">Convert to<select value={style} onChange={(event) => setStyle(event.target.value as CaseStyle)}>{caseOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label><div className="toolbox-toolbar-right"><CopyButton value={output} /><ClearButton onClick={() => setInput("")} /></div></div>
      <div className="toolbox-editor-grid"><Editor label="Text" value={input} onChange={setInput} placeholder="Type or paste text. Multiline input is supported." minHeight={260} /><Editor label="Converted result" value={output} readOnly outputAction={<CopyButton value={output} />} placeholder="Converted text appears as you type." minHeight={260} /></div>
    </div>
  );
}

function YamlTool() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [mode, setMode] = useState<"yaml-to-json" | "json-to-yaml">("yaml-to-json");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const parseInput = () => {
    if (!input.trim()) throw new Error("Paste YAML or JSON to get started.");
    if (mode === "json-to-yaml") return JSON.parse(input);
    return parseYaml(input);
  };
  const validate = () => {
    try {
      parseInput();
      setError("");
      setMessage("Valid syntax");
    } catch (reason) {
      setError(lineColumnError(reason, input));
      setMessage("");
    }
  };
  const convert = () => {
    try {
      const parsed = parseInput();
      setOutput(mode === "yaml-to-json" ? JSON.stringify(parsed, null, 2) : stringifyYaml(parsed));
      setError("");
      setMessage("Conversion complete");
    } catch (reason) {
      setOutput("");
      setMessage("");
      setError(lineColumnError(reason, input));
    }
  };
  const formatYaml = () => {
    try {
      if (!input.trim()) throw new Error("Paste YAML to get started.");
      setOutput(stringifyYaml(parseYaml(input)));
      setError("");
      setMessage("YAML formatted");
    } catch (reason) {
      setOutput("");
      setMessage("");
      setError(lineColumnError(reason, input));
    }
  };
  return (
    <div className="toolbox-tool-content">
      <div className="toolbox-toolbar"><div className="toolbox-mode-switch"><button type="button" className={mode === "yaml-to-json" ? "is-selected" : ""} onClick={() => { setMode("yaml-to-json"); setMessage(""); setError(""); }}>YAML → JSON</button><button type="button" className={mode === "json-to-yaml" ? "is-selected" : ""} onClick={() => { setMode("json-to-yaml"); setMessage(""); setError(""); }}>JSON → YAML</button></div><div className="toolbox-toolbar-right"><CopyButton value={output} /><ClearButton onClick={() => { setInput(""); setOutput(""); setMessage(""); setError(""); }} /></div></div>
      {error && <p className="toolbox-message is-error" role="alert">{error}</p>}{message && <p className="toolbox-message is-success" role="status">{message}</p>}
      <div className="toolbox-editor-grid"><Editor label={mode === "yaml-to-json" ? "Input YAML" : "Input JSON"} value={input} onChange={(value) => { setInput(value); setError(""); setMessage(""); }} kind={mode === "yaml-to-json" ? "yaml" : "json"} placeholder={mode === "yaml-to-json" ? "name: DevKit\nfeatures:\n  - format\n  - validate" : '{\n  "name": "DevKit"\n}'} /><Editor label="Output" value={output} kind={mode === "yaml-to-json" ? "json" : "yaml"} readOnly outputAction={<CopyButton value={output} />} placeholder="Converted or formatted result appears here." /></div>
      <div className="toolbox-action-row"><ActionButton onClick={validate} secondary>Validate</ActionButton><ActionButton onClick={convert}>{mode === "yaml-to-json" ? "Convert to JSON" : "Convert to YAML"}</ActionButton>{mode === "yaml-to-json" && <ActionButton onClick={formatYaml} secondary>Format YAML</ActionButton>}</div>
    </div>
  );
}

export default function ToolPanels({ id }: { id: Exclude<ToolId, "shortener"> }) {
  switch (id) {
    case "json": return <JsonFormatter />;
    case "diff": return <JSONDiff />;
    case "password": return <PasswordGenerator />;
    case "base64": return <Base64Tool />;
    case "jwt": return <JwtDecoder />;
    case "case": return <CaseConverter />;
    case "yaml": return <YamlTool />;
  }
}
