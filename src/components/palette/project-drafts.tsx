"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import { draftFor, type DraftTarget } from "@/lib/color/drafts";
import type { RulePalette } from "@/lib/color/rule-60-30-10";

const card = "#fffcf7";
const ink = "#1c1917";
const muted = "color-mix(in srgb, #1c1917 62%, transparent)";
const line = "color-mix(in srgb, #1c1917 12%, transparent)";
const paper = "#f3f0e8";
const sans = "var(--font-sans), sans-serif";
const mono = "var(--font-mono), ui-monospace, monospace";

const TARGETS: { id: DraftTarget; label: string; hint: string }[] = [
  {
    id: "mui",
    label: "MUI",
    hint:
      "Save as theme.ts and pass it to ThemeProvider. A primary button uses the accent. " +
      "The page background is the main field, and paper is the card. " +
      "tertiaryShades at 20 is a quiet fill."
  },
  {
    id: "tailwind",
    label: "Tailwind",
    hint: "Paste into tailwind.config.js. Then use bg-main, text-main-ink, bg-secondary-20, border-tertiary-40, bg-tertiary, and bg-paper."
  },
  {
    id: "tailwind-v4",
    label: "Tailwind v4",
    hint: "Paste into the CSS file that imports Tailwind. The classes match the config draft: bg-main, text-tertiary-ink, border-secondary-40."
  }
];

export function ProjectDrafts({
  palette,
  copied,
  onCopy
}: {
  palette: RulePalette;
  copied: string | null;
  // eslint-disable-next-line no-unused-vars
  onCopy(key: string, value: string): void;
}) {
  const [target, setTarget] = React.useState<DraftTarget>("mui");
  const draft = TARGETS.find((item) => item.id === target) ?? TARGETS[0];
  const code = draftFor(palette, draft.id);
  const copyKey = `draft-${draft.id}`;
  const isCopied = copied === copyKey;

  return (
    <Box
      sx={{
        mt: { xs: 4, md: 5 },
        bgcolor: card,
        border: `1px solid ${line}`,
        borderRadius: "24px",
        p: { xs: 2, sm: 2.5 }
      }}
    >
      <Typography
        component="div"
        sx={{
          fontFamily: mono,
          fontSize: 11,
          fontWeight: 500,
          letterSpacing: "0.16em",
          textTransform: "uppercase"
        }}
      >
        Use in a project
      </Typography>
      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 640,
          fontSize: 15,
          lineHeight: 1.5,
          color: muted
        }}
      >
        Copy this palette into an MUI theme or a Tailwind project. It follows
        the color you picked, including the opacity steps.
      </Typography>

      <Stack
        direction="row"
        spacing={1}
        sx={{ mt: 2.5, flexWrap: "wrap", rowGap: 1 }}
      >
        {TARGETS.map((item) => {
          const selected = item.id === draft.id;
          return (
            <Box
              key={item.id}
              component="button"
              type="button"
              aria-pressed={selected}
              onClick={() => setTarget(item.id)}
              sx={{
                border: `1px solid ${selected ? ink : line}`,
                cursor: "pointer",
                bgcolor: selected ? ink : "transparent",
                color: selected ? card : ink,
                fontFamily: sans,
                fontWeight: 700,
                fontSize: 13,
                lineHeight: 1,
                borderRadius: 999,
                px: 1.5,
                py: 1,
                "&:focus-visible": {
                  outline: `2px solid ${ink}`,
                  outlineOffset: 2
                }
              }}
            >
              {item.label}
            </Box>
          );
        })}
      </Stack>

      <Typography
        sx={{
          mt: 2,
          maxWidth: 680,
          fontSize: 14,
          lineHeight: 1.5,
          color: muted
        }}
      >
        {draft.hint}
      </Typography>

      <Box
        sx={{
          mt: 2,
          borderRadius: "16px",
          border: `1px solid ${line}`,
          bgcolor: paper,
          overflow: "hidden"
        }}
      >
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            px: 1.5,
            py: 1,
            borderBottom: `1px solid ${line}`
          }}
        >
          <Typography sx={{ fontFamily: mono, fontSize: 12, color: muted }}>
            {draft.label}
          </Typography>
          <Box
            component="button"
            type="button"
            onClick={() => onCopy(copyKey, code)}
            sx={{
              border: "none",
              cursor: "pointer",
              bgcolor: ink,
              color: card,
              fontFamily: sans,
              fontWeight: 700,
              fontSize: 13,
              lineHeight: 1,
              borderRadius: 999,
              px: 1.4,
              py: 0.9,
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              "&:focus-visible": {
                outline: `2px solid ${ink}`,
                outlineOffset: 2
              }
            }}
          >
            {isCopied ? (
              <CheckIcon sx={{ fontSize: 15 }} />
            ) : (
              <ContentCopyIcon sx={{ fontSize: 15 }} />
            )}
            {isCopied ? "Copied" : "Copy"}
          </Box>
        </Stack>
        <Box
          component="pre"
          sx={{
            m: 0,
            p: 1.75,
            maxHeight: 320,
            overflow: "auto",
            fontFamily: mono,
            fontSize: 12,
            lineHeight: 1.55,
            color: ink,
            whiteSpace: "pre"
          }}
        >
          {code}
        </Box>
      </Box>
    </Box>
  );
}
