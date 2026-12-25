"use client";

import { useEffect, useRef, useState } from "react";
import type { Point } from "../game/mystery";

interface ClimographProps {
  points: readonly (Point | null)[];
  marked: readonly number[];
  preview?: Point | null;
  onToggle?: (index: number) => void;
}

const TOP = 34;
const BOTTOM = 36;

/** Gráfico termopluviométrico (P = 2T) desenhado ao tamanho real do contentor. */
export function Climograph({ points, marked, preview, onToggle }: ClimographProps) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 640, height: 360 });

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.max(300, entry.contentRect.width);
      const height = Math.max(220, entry.contentRect.height);
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { width, height } = size;
  const compact = width < 480;
  const left = compact ? 38 : 52;
  const right = compact ? 34 : 52;

  const max =
    Math.ceil(
      Math.max(200, ...[...points, preview].map((p) => (p ? Math.max(p.rain, p.temp * 2) : 0))) / 50
    ) * 50;
  const base = height - BOTTOM;
  const plotWidth = Math.max(120, width - left - right);
  const column = plotWidth / 12;
  const x = (i: number) => left + column * (i + 0.5);
  const y = (mm: number) => base - (mm / max) * (base - TOP);
  const ticks = Array.from({ length: max / 50 + 1 }, (_, i) => i * 50);

  return (
    <div ref={box} className="relative h-full w-full">
      <svg
        width={width}
        height={height}
        className="absolute inset-0"
        role="group"
        aria-label="Gráfico termopluviométrico"
      >
        <text
          x="4"
          y="16"
          className={`fill-emerald-400 font-semibold ${compact ? "text-xs" : "text-sm"}`}
        >
          P (mm)
        </text>
        <text
          x={width - 4}
          y="16"
          textAnchor="end"
          className={`fill-blue-400 font-semibold ${compact ? "text-xs" : "text-sm"}`}
        >
          T (°C)
        </text>
        {ticks.map((mm) => (
          <g key={mm}>
            <line
              x1={left}
              x2={width - right}
              y1={y(mm)}
              y2={y(mm)}
              className="stroke-stone-700/60"
              strokeDasharray={mm ? "3 5" : undefined}
            />
            <text
              x={left - 6}
              y={y(mm) + 4}
              textAnchor="end"
              className={`fill-emerald-400 ${compact ? "text-[11px]" : "text-sm"}`}
            >
              {mm}
            </text>
            <text
              x={width - right + 6}
              y={y(mm) + 4}
              className={`fill-blue-400 ${compact ? "text-[11px]" : "text-sm"}`}
            >
              {mm / 2}
            </text>
          </g>
        ))}
        {Array.from({ length: 12 }, (_, i) => {
          const point = points[i];
          const ghost = preview && i === points.length ? preview : null;
          const shown = point ?? ghost;
          const on = marked.includes(i);
          const current = Boolean(onToggle === undefined && i === points.length);
          return (
            <g
              key={i}
              onClick={() => onToggle?.(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle?.(i);
                }
              }}
              tabIndex={onToggle ? 0 : undefined}
              role={onToggle ? "button" : undefined}
              aria-pressed={onToggle ? on : undefined}
              aria-label={`Mês ${i + 1}`}
              className={onToggle ? "cursor-pointer" : undefined}
            >
              <rect
                x={x(i) - column / 2}
                y={TOP - 8}
                width={column}
                height={height - TOP + 8}
                rx="8"
                className={
                  on ? "fill-amber-500/20" : current ? "fill-white/10" : "fill-transparent"
                }
              />
              {shown && (
                <>
                  <rect
                    x={x(i) - column * 0.32}
                    y={y(shown.rain)}
                    width={column * 0.64}
                    height={Math.max(0, base - y(shown.rain))}
                    rx="4"
                    strokeWidth="2"
                    strokeDasharray={ghost ? "5 4" : undefined}
                    className={
                      ghost
                        ? "fill-emerald-500/20 stroke-emerald-300"
                        : on
                          ? "fill-amber-500"
                          : "fill-emerald-600"
                    }
                  />
                  <text
                    x={x(i)}
                    y={Math.max(TOP + 10, y(Math.max(shown.rain, shown.temp * 2)) - 10)}
                    textAnchor="middle"
                    className={`fill-emerald-300 font-semibold ${compact ? "text-[11px]" : "text-sm"}`}
                  >
                    {shown.rain}
                  </text>
                </>
              )}
              <text
                x={x(i)}
                y={height - 12}
                textAnchor="middle"
                className={`font-semibold ${compact ? "text-xs" : "text-base"} ${
                  current ? "fill-white" : "fill-stone-400"
                }`}
              >
                {"JFMAMJJASOND"[i]}
              </text>
            </g>
          );
        })}
        <polyline
          points={points
            .flatMap((p, i) => (p ? [`${x(i)},${y(p.temp * 2)}`] : []))
            .join(" ")}
          className="pointer-events-none fill-none stroke-blue-400"
          strokeWidth="3"
        />
        {[...points, ...(preview ? [preview] : [])].map((p, i) =>
          p ? (
            <circle
              key={i}
              cx={x(i)}
              cy={y(p.temp * 2)}
              r={compact ? 4.5 : 6}
              strokeWidth="2.5"
              className={`pointer-events-none ${
                i === points.length
                  ? "fill-stone-900 stroke-blue-300"
                  : "fill-blue-400 stroke-stone-950"
              }`}
            />
          ) : null
        )}
      </svg>
    </div>
  );
}
