import type { CSSProperties } from "react";
import type { ResumeStyle, TemplateId } from "@/types/resume";

/*
 * Small schematic pictures for the Design tab. At thumbnail size real text
 * would be an unreadable blur, so each layout is drawn as bars, in the chosen
 * accent colour. The live preview shows the real thing.
 */

// App UI, so design tokens rather than the paper's fixed colours. The accent
// passed in is the resume's own colour, as on the paper.
const TEXT = "var(--color-line-strong)";
const STRONG = "var(--color-faint)";
const RULE = "var(--color-line)";

function Bar({
  width,
  height = 2,
  color = TEXT,
  style,
}: {
  width: string;
  height?: number;
  color?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className="block shrink-0 rounded-full"
      style={{ width, height, background: color, ...style }}
    />
  );
}

/** A few lines of body text. */
function Lines({ count, gap }: { count: number; gap: number }) {
  const widths = ["100%", "92%", "96%", "70%"];
  return (
    <span className="flex flex-col" style={{ gap }}>
      {Array.from({ length: count }, (_, i) => (
        <Bar key={i} width={widths[i % widths.length]} />
      ))}
    </span>
  );
}

/** A sheet of A4 proportions with the template's layout drawn on it. */
export function TemplateThumbnail({ template, accent }: { template: TemplateId; accent: string }) {
  // Fixed sheet shape: overflow is clipped so every thumbnail is the same size.
  const sheet =
    "flex aspect-[210/297] min-h-0 w-full flex-col overflow-hidden bg-canvas p-[11%] shadow-sm";

  if (template === "compact") {
    return (
      <span className={sheet} style={{ gap: 5 }}>
        <Bar width="45%" height={5} color={accent} />
        <Bar width="30%" color={STRONG} />
        <Bar width="80%" />
        {[3, 4, 3, 2].map((count, i) => (
          <span key={i} className="mt-0.5 flex flex-col" style={{ gap: 3 }}>
            <Bar width="28%" color={accent} />
            <Bar width="100%" height={1} color={RULE} />
            <Lines count={count} gap={3} />
          </span>
        ))}
      </span>
    );
  }

  if (template === "modern") {
    return (
      <span className={sheet} style={{ gap: 6 }}>
        <Bar width="58%" height={7} color={accent} />
        <Bar width="36%" color={STRONG} />
        <Bar width="75%" />
        <Bar width="100%" height={1.5} color={accent} style={{ marginBottom: 2 }} />
        {[3, 3, 2].map((count, i) => (
          <span key={i} className="flex flex-col" style={{ gap: 4 }}>
            <Bar width="36%" height={3} color={accent} />
            <Bar width="100%" height={1} color={RULE} />
            <Lines count={count} gap={4} />
          </span>
        ))}
      </span>
    );
  }

  // Classic: centred header, small ruled headings.
  return (
    <span className={sheet} style={{ gap: 6 }}>
      <span className="flex flex-col items-center" style={{ gap: 4 }}>
        <Bar width="50%" height={6} color={accent} />
        <Bar width="34%" color={STRONG} />
        <Bar width="70%" />
      </span>
      {[3, 3, 2].map((count, i) => (
        <span key={i} className="mt-0.5 flex flex-col" style={{ gap: 4 }}>
          <Bar width="26%" color={accent} />
          <Bar width="100%" height={1} color={RULE} />
          <Lines count={count} gap={4} />
        </span>
      ))}
    </span>
  );
}

/** Three lines with the spacing's gaps between them. */
export function SpacingIcon({ spacing }: { spacing: ResumeStyle["spacing"] }) {
  const gap = { tight: 2.8, normal: 3.8, relaxed: 4.8 }[spacing];
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="size-3.5">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x="1"
          y={7 - gap + i * gap - 0.75}
          width="12"
          height="1.5"
          rx="0.75"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/** A sheet outline in the paper's proportions. */
export function PaperIcon({ widthMm, heightMm }: { widthMm: number; heightMm: number }) {
  const height = 13;
  const width = (height * widthMm) / heightMm;
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="size-3.5">
      <rect
        x={(14 - width) / 2}
        y={0.5}
        width={width}
        height={height}
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/** The letter A at the option's relative size. */
export function TextSizeIcon({ size }: { size: ResumeStyle["textSize"] }) {
  const fontSize = { small: 10, normal: 12.5, large: 15 }[size];
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="size-3.5">
      <text
        x="7"
        y="12.5"
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="600"
        fill="currentColor"
        fontFamily="inherit"
      >
        A
      </text>
    </svg>
  );
}

/** A sheet with its text area inset by the margin. */
export function MarginsIcon({ margins }: { margins: ResumeStyle["margins"] }) {
  const inset = { narrow: 1.6, normal: 2.6, wide: 3.6 }[margins];
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 14 14" className="size-3.5">
      <rect
        x="2"
        y="0.6"
        width="10"
        height="12.8"
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <rect
        x={2 + inset}
        y={0.6 + inset}
        width={10 - 2 * inset}
        height={12.8 - 2 * inset}
        fill="currentColor"
        opacity="0.45"
      />
    </svg>
  );
}
