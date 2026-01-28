"use client";

import { useMemo, useState } from "react";
import "katex/dist/katex.min.css";
import { BlockMath } from "react-katex";
import { create, all } from "mathjs";

const math = create(all, {});

const defaultLatex = String.raw`\int_{0}^{\pi} \sin(x)\,dx = 2`;
const defaultFunctionLatex = String.raw`f(x) = \sin(x)`;

function latexToMathExpression(latex: string): string {
  let expr = latex;
  expr = expr.replace(/\\cdot/g, "*");
  expr = expr.replace(/\\left|\\right/g, "");
  expr = expr.replace(/\\,/g, "");
  expr = expr.replace(/\\sin/g, "sin");
  expr = expr.replace(/\\cos/g, "cos");
  expr = expr.replace(/\\tan/g, "tan");
  expr = expr.replace(/\\ln/g, "log");
  expr = expr.replace(/\\sqrt\{([^}]+)\}/g, "sqrt($1)");
  expr = expr.replace(/f\([^)]*\)=/g, "");
  expr = expr.replace(/\\?y\s*=/g, "");
  return expr.trim();
}

function generateGraphPoints(expr: string) {
  const compiled = math.compile(expr);
  const points: { x: number; y: number }[] = [];
  for (let x = -10; x <= 10; x += 0.1) {
    try {
      const y = compiled.evaluate({ x });
      if (Number.isFinite(y)) {
        points.push({ x, y });
      }
    } catch {
      // ignore evaluation errors for individual points
    }
  }
  return points;
}

function Graph({ expression }: { expression: string }) {
  const points = useMemo(
    () => (expression ? generateGraphPoints(expression) : []),
    [expression],
  );

  if (!expression || points.length < 2) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-zinc-300 text-sm text-zinc-500">
        Enter a LaTeX-style function to see a graph (for example,
        <span className="mx-1 font-mono">f(x) = \\sin(x)</span>).
      </div>
    );
  }

  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const padding = 20;
  const width = 600;
  const height = 260;

  const scaleX = (x: number) =>
    padding +
    ((x - minX) / (maxX - minX || 1)) * (width - padding * 2);
  const scaleY = (y: number) =>
    height -
    (padding +
      ((y - minY) / (maxY - minY || 1)) * (height - padding * 2));

  const axisZeroX = 0 >= minX && 0 <= maxX ? scaleX(0) : null;
  const axisZeroY = 0 >= minY && 0 <= maxY ? scaleY(0) : null;

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(p.x)} ${scaleY(p.y)}`)
    .join(" ");

  return (
    <svg
      className="h-64 w-full rounded-lg border border-zinc-200 bg-white"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Function graph"
    >
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        fill="white"
        rx={12}
      />
      {axisZeroX !== null && (
        <line
          x1={axisZeroX}
          y1={padding}
          x2={axisZeroX}
          y2={height - padding}
          stroke="#e4e4e7"
          strokeWidth={1}
        />
      )}
      {axisZeroY !== null && (
        <line
          x1={padding}
          y1={axisZeroY}
          x2={width - padding}
          y2={axisZeroY}
          stroke="#e4e4e7"
          strokeWidth={1}
        />
      )}
      <path
        d={pathD}
        fill="none"
        stroke="#2563eb"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Home() {
  const [latexInput, setLatexInput] = useState(defaultLatex);
  const [functionInput, setFunctionInput] = useState(defaultFunctionLatex);

  const mathExpression = useMemo(
    () => latexToMathExpression(functionInput),
    [functionInput],
  );

  return (
    <div className="min-h-screen bg-zinc-50 py-12 text-zinc-900">
      <main className="mx-auto flex max-w-5xl flex-col gap-10 px-4 md:px-8">
        <header className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              LaTeX Playground
            </h1>
            <p className="mt-1 text-sm text-zinc-600">
              Type LaTeX to see it rendered, and plot simple LaTeX-style
              functions.
            </p>
          </div>
          <p className="text-xs text-zinc-500">
            Built with Next.js · Ready for Vercel
          </p>
        </header>

        <section className="grid gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
              LaTeX input
            </h2>
            <textarea
              className="min-h-[160px] resize-none rounded-lg border border-zinc-200 bg-white p-3 font-mono text-sm outline-none ring-0 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={latexInput}
              onChange={(e) => setLatexInput(e.target.value)}
              spellCheck={false}
            />
            <p className="text-xs text-zinc-500">
              Supports inline math like{" "}
              <code>{String.raw`\alpha + \beta`}</code> and display math like{" "}
              <code>{String.raw`\int_0^\infty e^{-x}\,dx`}</code>.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
              Rendered LaTeX
            </h2>
            <div className="min-h-[160px] rounded-lg border border-zinc-200 bg-white p-4 text-lg">
              <BlockMath math={latexInput || ""} errorColor="#ef4444" />
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
            <h2 className="text-sm font-medium uppercase tracking-wide text-zinc-500">
              LaTeX graph
            </h2>
            <p className="text-xs text-zinc-500">
              Example:{" "}
              <code>{String.raw`f(x) = \sin(x)`}</code>,{" "}
              <code>{String.raw`y = x^2`}</code>,{" "}
              <code>{String.raw`\sqrt{x}`}</code>
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <div className="flex flex-col gap-3">
              <textarea
                className="min-h-[80px] resize-none rounded-lg border border-zinc-200 bg-white p-3 font-mono text-sm outline-none ring-0 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                value={functionInput}
                onChange={(e) => setFunctionInput(e.target.value)}
                spellCheck={false}
              />
              <div className="rounded-md bg-blue-50 px-3 py-2 text-xs text-blue-800">
                This is a lightweight LaTeX-like parser. It understands{" "}
                <code>{String.raw`\sin`}</code>,{" "}
                <code>{String.raw`\cos`}</code>,{" "}
                <code>{String.raw`\tan`}</code>,{" "}
                <code>{String.raw`\sqrt{\cdot}`}</code>, powers <code>^</code>,
                and basic arithmetic.
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="rounded-lg border border-zinc-200 bg-white p-3 text-base">
                <BlockMath math={functionInput || ""} errorColor="#ef4444" />
              </div>
              <Graph expression={mathExpression} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
