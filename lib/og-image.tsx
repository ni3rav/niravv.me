import { readFile } from "fs/promises";
import path from "path";
import { ImageResponse } from "next/og";

export const ogImageSize = {
  width: 1200,
  height: 630,
};

export const ogContentType = "image/png";

const colors = {
  bg: "#161616",
  text: "#f2f4f8",
  muted: "#9aa3ad",
  line: "#393939",
  accent: "#78a9ff",
};

export type OgItem = {
  meta?: string;
  title: string;
};

export type OgCard = {
  home?: boolean;
  label?: string;
  title?: string;
  note?: string;
  items?: OgItem[];
  footer?: string;
};

const fontData = Promise.all([
  readFile(path.join(process.cwd(), "lib/fonts/JetBrainsMono-Regular.ttf")),
  readFile(path.join(process.cwd(), "lib/fonts/JetBrainsMono-Medium.ttf")),
]);

function lower(value: string): string {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function clamp(value: string, max: number): string {
  const text = lower(value);
  if (text.length <= max) return text;
  const sliced = text.slice(0, max - 1);
  const boundary = sliced.lastIndexOf(" ");
  const cut = boundary > max * 0.6 ? sliced.slice(0, boundary) : sliced;
  return `${cut.trimEnd()}…`;
}

function titleSize(title: string): number {
  if (title.length > 80) return 40;
  if (title.length > 52) return 48;
  if (title.length > 28) return 56;
  return 68;
}

export async function renderOgCard(card: OgCard) {
  const [regular, medium] = await fontData;
  const fonts = [
    { name: "JetBrains Mono", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "JetBrains Mono", data: medium, weight: 500 as const, style: "normal" as const },
  ];

  const items = card.items?.slice(0, 4) ?? [];

  const frame = card.home ? (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: colors.bg,
        color: colors.text,
        fontFamily: "JetBrains Mono",
        padding: "84px 88px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 84, fontWeight: 500, letterSpacing: -2 }}>
          nirav maheta
        </div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 28, color: colors.muted }}>
          fullstack developer
        </div>
      </div>
      <div style={{ display: "flex", fontSize: 22, color: colors.accent }}>niravv.me</div>
    </div>
  ) : items.length > 0 ? (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: colors.bg,
        color: colors.text,
        fontFamily: "JetBrains Mono",
        padding: "52px 72px 40px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", fontSize: 22, color: colors.accent }}>
          {card.label ? lower(card.label) : ""}
        </div>
        <div style={{ display: "flex", fontSize: 20, color: colors.muted }}>niravv.me</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {items.map((item, index) => (
          <div
            key={`${item.meta ?? ""}-${item.title}`}
            style={{
              display: "flex",
              alignItems: "center",
              borderTop: `1px solid ${colors.line}`,
              height: 112,
            }}
          >
            <div
              style={{
                display: "flex",
                width: 168,
                fontSize: 20,
                color: colors.accent,
              }}
            >
              {item.meta ? lower(item.meta) : String(index + 1).padStart(2, "0")}
            </div>
            <div
              style={{
                display: "flex",
                width: 840,
                fontSize: 26,
                fontWeight: 500,
                color: colors.text,
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {clamp(item.title, 50)}
            </div>
          </div>
        ))}
      </div>
    </div>
  ) : (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: colors.bg,
        color: colors.text,
        fontFamily: "JetBrains Mono",
        padding: "72px 80px",
      }}
    >
      <div style={{ display: "flex", fontSize: 20, color: colors.accent }}>
        {card.label ? lower(card.label) : ""}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {card.title ? (
          <div
            style={{
              display: "flex",
              fontSize: titleSize(lower(card.title)),
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: -1,
            }}
          >
            {clamp(card.title, 110)}
          </div>
        ) : null}
        {card.note ? (
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 24,
              color: colors.muted,
            }}
          >
            {clamp(card.note, 80)}
          </div>
        ) : null}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20 }}>
        <div style={{ display: "flex", color: colors.muted }}>
          {card.footer ? lower(card.footer) : ""}
        </div>
        <div style={{ display: "flex", color: colors.accent }}>niravv.me</div>
      </div>
    </div>
  );

  return new ImageResponse(frame, { ...ogImageSize, fonts });
}
