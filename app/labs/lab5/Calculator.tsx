"use client";
import { useState } from "react";
const operations = [
  { value: "add", label: "+" },
  { value: "subtract", label: "-" },
  { value: "multiply", label: "×" },
  { value: "divide", label: "÷" },
];
export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const calculate = async (selectedOperation: string) => {
    const response = await fetch(
      `/api/lab5/calculator?a=${a}&b=${b}&operation=${selectedOperation}`,
    );
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      setResult("");
      return;
    }
    const symbol = operations.find((o) => o.value === data.operation)?.label;
    setError("");
    setResult(`${data.a} ${symbol} ${data.b} = ${data.result}`);
  };
  return (
    <div id="wd-calculator-next-web-api">
      <h3>Calculator (Next.js Web API)</h3>
      <label htmlFor="wd-calculator-a" className="me-2">A:</label>
      <input id="wd-calculator-a" type="number" value={a}
        onChange={(e) => setA(e.target.value)}
        className="mb-2 rounded border border-neutral-300 px-3 py-1.5" />
      <br />
      <label htmlFor="wd-calculator-b" className="me-2">B:</label>
      <input id="wd-calculator-b" type="number" value={b}
        onChange={(e) => setB(e.target.value)}
        className="mb-2 rounded border border-neutral-300 px-3 py-1.5" />
      <br />
      <label htmlFor="wd-calculator-operation" className="me-2">Operation:</label>
      <select id="wd-calculator-operation" value={operation}
        onChange={(e) => {
          setOperation(e.target.value);
          calculate(e.target.value);
        }}
        className="mb-2 rounded border border-neutral-300 px-3 py-1.5">
        {operations.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <br />
      <button type="button" id="wd-calculator-calculate"
        onClick={() => calculate(operation)}
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white">
        Calculate
      </button>
      <br />
      <input id="wd-calculator-result" readOnly value={result}
        className="rounded border border-neutral-300 bg-neutral-100 px-3 py-1.5" />
      {error && <p className="text-red-600">{error}</p>}
      <hr />
    </div>
  );
}
