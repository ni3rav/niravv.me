"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  addHyphenation,
  addKerning,
  breakLines,
  prepare,
  type Line,
  type Prepared,
  type Run,
} from "fast-justify";
import { hyphenate } from "fast-justify/english";

type Style = {
  href?: string;
  strong?: boolean;
  em?: boolean;
  code?: boolean;
};

const PARAGRAPHS = ".prose p, [data-justify] p";
const ALLOWED = new Set(["A", "STRONG", "B", "EM", "I", "CODE", "BR", "SPAN"]);

const fontKey = (style?: Style) =>
  style ? `${style.strong ? "b" : ""}${style.em ? "i" : ""}${style.code ? "c" : ""}` : "";

const sameStyle = (a?: Style, b?: Style) =>
  (a?.href ?? "") === (b?.href ?? "") &&
  !!a?.strong === !!b?.strong &&
  !!a?.em === !!b?.em &&
  !!a?.code === !!b?.code;

function collectRuns(paragraph: HTMLParagraphElement): Run<Style>[] | null {
  const code = paragraph.querySelector("code");
  const codeStyle = code ? getComputedStyle(code) : null;
  const startEdge = codeStyle
    ? parseFloat(codeStyle.paddingLeft) + parseFloat(codeStyle.borderLeftWidth)
    : 0;
  const endEdge = codeStyle
    ? parseFloat(codeStyle.paddingRight) + parseFloat(codeStyle.borderRightWidth)
    : 0;

  const runs: Run<Style>[] = [];
  const push = (run: Run<Style>) => {
    if (run.text.length === 0) return;
    const previous = runs[runs.length - 1];
    if (
      previous &&
      previous.kind !== "unbreakable" &&
      run.kind !== "unbreakable" &&
      sameStyle(previous.style, run.style)
    ) {
      previous.text += run.text;
      return;
    }
    runs.push(run);
  };

  const walk = (node: Node, style: Style): boolean => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (style.code) {
        push({
          kind: "unbreakable",
          text,
          style,
          startEdge,
          endEdge,
        });
      } else {
        push({ text, style: fontKey(style) || style.href ? style : undefined });
      }
      return true;
    }
    if (!(node instanceof HTMLElement)) return true;
    if (!ALLOWED.has(node.tagName)) return false;
    if (node.tagName === "SPAN" && node.className) return false;
    if (node.tagName === "BR") {
      push({ text: " " });
      return true;
    }
    const next: Style = { ...style };
    if (node.tagName === "A") next.href = node.getAttribute("href") ?? "";
    if (node.tagName === "STRONG" || node.tagName === "B") next.strong = true;
    if (node.tagName === "EM" || node.tagName === "I") next.em = true;
    if (node.tagName === "CODE") next.code = true;
    for (const child of node.childNodes) {
      if (!walk(child, next)) return false;
    }
    return true;
  };

  for (const child of paragraph.childNodes) {
    if (!walk(child, {})) return null;
  }
  if (!runs.some((run) => run.text.trim().length > 0)) return null;
  return runs;
}

function createMeasure(paragraph: HTMLElement) {
  const widths = new Map<string, number>();
  return (text: string, style?: Style) => {
    const key = `${fontKey(style)}\u0000${text}`;
    const cached = widths.get(key);
    if (cached !== undefined) return cached;
    const probe = document.createElement(
      style?.code ? "code" : style?.strong ? "strong" : style?.em ? "em" : "span",
    );
    if (style?.strong && style.em) probe.style.fontWeight = "700";
    if (style?.em && !style.code) probe.style.fontStyle = "italic";
    probe.textContent = text;
    probe.style.cssText +=
      "position:absolute;visibility:hidden;white-space:pre;padding:0;margin:0;border:0;letter-spacing:0;word-spacing:0;font-variant-ligatures:none;";
    paragraph.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    widths.set(key, width);
    return width;
  };
}

function appendSlice(
  parent: HTMLElement,
  runs: readonly Run<Style>[],
  start: number,
  end: number,
) {
  let offset = 0;
  for (const run of runs) {
    const runStart = offset;
    const runEnd = offset + run.text.length;
    offset = runEnd;
    const from = Math.max(start, runStart);
    const to = Math.min(end, runEnd);
    if (from >= to) continue;
    const text = run.text.slice(from - runStart, to - runStart);
    const style = run.style;
    let node: Node = document.createTextNode(text);
    if (style?.code) {
      const code = document.createElement("code");
      code.append(node);
      node = code;
    }
    if (style?.em) {
      const em = document.createElement("em");
      em.append(node);
      node = em;
    }
    if (style?.strong) {
      const strong = document.createElement("strong");
      strong.append(node);
      node = strong;
    }
    if (style?.href !== undefined) {
      const link = document.createElement("a");
      link.href = style.href;
      link.target = "_blank";
      link.rel = "noreferrer noopener";
      link.append(node);
      node = link;
    }
    parent.append(node);
  }
}

function renderLines(paragraph: HTMLParagraphElement, prepared: Prepared<Style>, lines: Line[]) {
  const starts = prepared.starts;
  const runs = prepared.runs;
  if (!starts || !runs) return;
  const fragment = document.createDocumentFragment();
  for (const line of lines) {
    if (line.end <= line.start) continue;
    const span = document.createElement("span");
    span.className = "justify-line";
    span.style.wordSpacing = `${line.wordSpacing}px`;
    span.style.letterSpacing = `${line.letterSpacing}px`;
    if (line.startHang) span.style.marginLeft = `${-line.startHang}px`;
    const first = line.start;
    const last = line.end - 1;
    const start = starts[first] + (line.startOffset ?? 0);
    const end =
      starts[last] + (line.endOffset !== undefined ? line.endOffset : prepared.words[last].length);
    appendSlice(span, runs, start, end);
    if (line.isHyphenated) span.append("-");
    fragment.append(span);
  }
  paragraph.replaceChildren(fragment);
  paragraph.dataset.justified = "true";
}

function justifyParagraph(paragraph: HTMLParagraphElement, runs: Run<Style>[]) {
  const width = paragraph.clientWidth;
  if (width < 8) return;
  const known = Number(paragraph.dataset.justifyWidth);
  if (paragraph.dataset.justified === "true" && Math.abs(known - width) < 0.5) return;

  const measure = createMeasure(paragraph);
  let prepared = prepare(runs, measure);
  prepared = addHyphenation(prepared, hyphenate, measure);
  prepared = addKerning(prepared, measure);
  const lines = breakLines(prepared, width).lines;
  renderLines(paragraph, prepared, lines);
  paragraph.dataset.justifyWidth = String(width);
}

export function JustifyProse() {
  const pathname = usePathname();

  useEffect(() => {
    const paragraphs = [...document.querySelectorAll<HTMLParagraphElement>(PARAGRAPHS)];
    const items = paragraphs.flatMap((paragraph) => {
      const runs = collectRuns(paragraph);
      return runs ? [{ paragraph, runs, html: paragraph.innerHTML }] : [];
    });
    if (items.length === 0) return;

    let alive = true;
    let observer: ResizeObserver | undefined;

    const layout = () => {
      if (!alive) return;
      for (const item of items) {
        try {
          justifyParagraph(item.paragraph, item.runs);
        } catch {
          item.paragraph.innerHTML = item.html;
          delete item.paragraph.dataset.justified;
          delete item.paragraph.dataset.justifyWidth;
        }
      }
    };

    const start = () => {
      if (!alive) return;
      layout();
      observer = new ResizeObserver(layout);
      const root = document.querySelector("main") ?? document.body;
      observer.observe(root);
    };

    if (document.fonts.status === "loaded") start();
    else void document.fonts.ready.then(start);

    return () => {
      alive = false;
      observer?.disconnect();
      for (const item of items) {
        if (!item.paragraph.isConnected) continue;
        item.paragraph.innerHTML = item.html;
        delete item.paragraph.dataset.justified;
        delete item.paragraph.dataset.justifyWidth;
      }
    };
  }, [pathname]);

  return null;
}
