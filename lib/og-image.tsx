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
  muted: "#a2a9b0",
  border: "#393939",
  accent: "#78a9ff",
};

export type OgCard = {
  label?: string;
  title: string;
  description?: string;
  tags?: string[];
  footer?: string;
};

const fontData = Promise.all([
  readFile(path.join(process.cwd(), "lib/fonts/JetBrainsMono-Regular.ttf")),
  readFile(path.join(process.cwd(), "lib/fonts/JetBrainsMono-Medium.ttf")),
]);

function clampText(value: string, max: number): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const sliced = text.slice(0, max - 1);
  const boundary = sliced.lastIndexOf(" ");
  const cut = boundary > max * 0.6 ? sliced.slice(0, boundary) : sliced;
  return `${cut.trimEnd()}…`;
}

function titleSize(title: string): number {
  if (title.length > 90) return 40;
  if (title.length > 60) return 48;
  if (title.length > 36) return 56;
  return 64;
}

export async function renderOgCard(card: OgCard) {
  const [regular, medium] = await fontData;
  const title = clampText(card.title, 140);
  const description = card.description
    ? clampText(card.description, 140)
    : undefined;
  const tags = (card.tags ?? [])
    .filter((tag): tag is string => typeof tag === "string" && tag.trim() !== "")
    .slice(0, 3)
    .map((tag) => clampText(tag, 24));
  const footer = card.footer === undefined ? "nirav" : card.footer;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: colors.bg,
        color: colors.text,
        fontFamily: "JetBrains Mono",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 32,
          left: 32,
          right: 32,
          bottom: 32,
          border: `1px dashed ${colors.border}`,
          display: "flex",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "68px 76px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            color: colors.accent,
            letterSpacing: 1.2,
          }}
        >
          {card.label ?? ""}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize(title),
              fontWeight: 500,
              lineHeight: 1.15,
              letterSpacing: -1,
            }}
          >
            {title}
          </div>
          {description ? (
            <div
              style={{
                display: "flex",
                marginTop: 22,
                fontSize: 24,
                lineHeight: 1.4,
                color: colors.muted,
              }}
            >
              {description}
            </div>
          ) : null}
          {tags.length > 0 ? (
            <div style={{ display: "flex", marginTop: 28 }}>
              {tags.map((tag) => (
                <div
                  key={tag}
                  style={{
                    display: "flex",
                    marginRight: 12,
                    padding: "8px 14px",
                    border: `1px dashed ${colors.border}`,
                    color: colors.muted,
                    fontSize: 18,
                  }}
                >
                  {tag}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `1px dashed ${colors.border}`,
            paddingTop: 22,
            fontSize: 20,
          }}
        >
          <div style={{ display: "flex", color: colors.text }}>{footer}</div>
          <div style={{ display: "flex", color: colors.muted }}>niravv.me</div>
        </div>
      </div>
    </div>,
    {
      ...ogImageSize,
      fonts: [
        {
          name: "JetBrains Mono",
          data: regular,
          weight: 400,
          style: "normal",
        },
        {
          name: "JetBrains Mono",
          data: medium,
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
