"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

import {
  compositeOver,
  contrastRatio,
  formatHex,
  formatHsl,
  parseHex,
  readableInk,
  type OpacityPercent
} from "@/lib/color/convert";
import {
  createRulePalette,
  type PaletteRole,
  type RulePalette
} from "@/lib/color/rule-60-30-10";
import { MatchDashboard } from "@/components/palette/match-dashboard";
import { PublicMatchScreen } from "@/components/palette/public-match-screen";
import { ProjectDrafts } from "@/components/palette/project-drafts";

const PRESETS = [
  { name: "Teal", hex: "#0f766e" },
  { name: "Blue", hex: "#2563eb" },
  { name: "Crimson", hex: "#be123c" },
  { name: "Yellow", hex: "#facc15" },
  { name: "Pink", hex: "#fbcfe8" },
  { name: "Ink", hex: "#1c1917" }
];

const DEFAULT_SEED = "#0f766e";

const paper = "#f3f0e8";
const card = "#fffcf7";
const ink = "#1c1917";
const muted = "color-mix(in srgb, #1c1917 62%, transparent)";
const line = "color-mix(in srgb, #1c1917 12%, transparent)";
const sans = "var(--font-sans), sans-serif";
const display = "var(--font-display), Georgia, serif";
const mono = "var(--font-mono), ui-monospace, monospace";

export function PaletteStudio() {
  const [seed, setSeed] = React.useState(DEFAULT_SEED);
  const [draft, setDraft] = React.useState(formatHex(DEFAULT_SEED));
  const [draftError, setDraftError] = React.useState(false);
  const [copied, setCopied] = React.useState<string | null>(null);
  const palette = React.useMemo(() => createRulePalette(seed), [seed]);

  const applySeed = (value: string) => {
    const next = parseHex(value, true);
    if (!next) {
      return;
    }
    setSeed(next);
    setDraft(formatHex(next));
    setDraftError(false);
  };

  const onDraftChange = (value: string) => {
    setDraft(value);
    const next = parseHex(value);
    if (next) {
      setSeed(next);
      setDraftError(false);
      return;
    }
    setDraftError(false);
  };

  const copyText = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => {
        setCopied((current) => (current === key ? null : current));
      }, 1400);
    } catch {
      setCopied(null);
    }
  };

  const copyPalette = () => {
    const lines = [palette.main, palette.secondary, palette.tertiary].flatMap(
      (role) => [
        `${role.title} ${role.share}%  ${formatHex(role.hex)}`,
        ...role.shades.map((shade) => `  ${shade.percent}%  ${shade.hex}`)
      ]
    );
    void copyText(lines.join("\n"), "all");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: paper,
        color: ink,
        fontFamily: sans
      }}
    >
      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderBottom: `1px solid ${line}`,
          bgcolor: "color-mix(in srgb, #f3f0e8 88%, transparent)",
          backdropFilter: "blur(16px)"
        }}
      >
        <Box
          sx={{
            maxWidth: 1120,
            mx: "auto",
            px: { xs: 2, sm: 3 },
            height: 68,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2
          }}
        >
          <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                bgcolor: palette.tertiary.hex,
                boxShadow: `inset 0 0 0 1px ${line}`
              }}
            />
            <Typography
              component="div"
              sx={{
                fontFamily: display,
                fontWeight: 500,
                fontSize: 22,
                letterSpacing: "-0.03em",
                lineHeight: 1
              }}
            >
              Colorized
            </Typography>
          </Stack>
          <Box
            component="button"
            type="button"
            onClick={copyPalette}
            sx={accentButtonSx(palette)}
          >
            {copied === "all" ? (
              <CheckIcon sx={{ fontSize: 16 }} />
            ) : (
              <ContentCopyIcon sx={{ fontSize: 16 }} />
            )}
            {copied === "all" ? "Copied" : "Copy palette"}
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          maxWidth: 1120,
          mx: "auto",
          px: { xs: 2, sm: 3 },
          pt: { xs: 5, md: 8 },
          pb: { xs: 6, md: 10 }
        }}
      >
        <Box sx={{ maxWidth: 640 }}>
          <Eyebrow>Rule · 60 / 30 / 10</Eyebrow>
          <Typography
            component="h1"
            sx={{
              mt: 2,
              fontFamily: display,
              fontWeight: 500,
              fontSize: { xs: 46, md: 72 },
              lineHeight: 0.96,
              letterSpacing: "-0.04em"
            }}
          >
            Color, in proportion.
          </Typography>
          <Typography
            sx={{
              mt: 2.5,
              maxWidth: 440,
              fontSize: { xs: 16, md: 18 },
              lineHeight: 1.5,
              color: muted
            }}
          >
            Pick one color. Colorized sets the main, secondary, and tertiary
            roles for a surface.
          </Typography>
        </Box>

        <Box
          sx={{
            mt: { xs: 4, md: 6 },
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "380px minmax(0, 1fr)" },
            gap: { xs: 3, lg: 4 },
            alignItems: "start"
          }}
        >
          <SourcePanel
            palette={palette}
            draft={draft}
            draftError={draftError}
            copied={copied}
            onDraftChange={onDraftChange}
            onDraftBlur={(value) => {
              if (!parseHex(value, true)) {
                setDraftError(true);
                return;
              }
              applySeed(value);
            }}
            onPick={applySeed}
            onCopy={(role) => void copyText(formatHex(role.hex), role.name)}
          />
          <Stack spacing={2}>
            <Proportion palette={palette} />
            <Stage palette={palette} />
          </Stack>
        </Box>

        <Examples palette={palette} />
        <MatchDashboard palette={palette} />
        <PublicMatchScreen palette={palette} />
        <OpacityScale
          palette={palette}
          copied={copied}
          onCopy={(key, value) => void copyText(value, key)}
        />
        <ProjectDrafts
          palette={palette}
          copied={copied}
          onCopy={(key, value) => void copyText(value, key)}
        />
      </Box>
    </Box>
  );
}

type SourcePanelProps = {
  palette: RulePalette;
  draft: string;
  draftError: boolean;
  copied: string | null;
  // Param names are part of the type; base no-unused-vars misreads them.
  // eslint-disable-next-line no-unused-vars
  onDraftChange(value: string): void;
  // eslint-disable-next-line no-unused-vars
  onDraftBlur(value: string): void;
  // eslint-disable-next-line no-unused-vars
  onPick(value: string): void;
  // eslint-disable-next-line no-unused-vars
  onCopy(role: PaletteRole): void;
};

function SourcePanel({
  palette,
  draft,
  draftError,
  copied,
  onDraftChange,
  onDraftBlur,
  onPick,
  onCopy
}: SourcePanelProps) {
  return (
    <Box
      sx={{
        bgcolor: card,
        border: `1px solid ${line}`,
        borderRadius: "24px",
        p: { xs: 2, sm: 2.5 }
      }}
    >
      <Eyebrow>Source</Eyebrow>
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ mt: 2, alignItems: "stretch" }}
      >
        <Box
          component="label"
          sx={{
            position: "relative",
            width: 72,
            height: 72,
            flexShrink: 0,
            borderRadius: "18px",
            overflow: "hidden",
            bgcolor: palette.seed,
            boxShadow: `inset 0 0 0 1px ${line}`,
            cursor: "pointer"
          }}
        >
          <Box
            component="input"
            type="color"
            value={palette.seed}
            aria-label="Select a color"
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              onPick(event.target.value)
            }
            sx={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              opacity: 0,
              cursor: "pointer",
              border: "none",
              p: 0
            }}
          />
        </Box>
        <Stack
          spacing={0.75}
          sx={{ flex: 1, minWidth: 0, justifyContent: "center" }}
        >
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: muted }}>
            Hex
          </Typography>
          <Box
            component="input"
            value={draft}
            aria-label="Hex color"
            spellCheck={false}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              onDraftChange(event.target.value)
            }
            onBlur={(event: React.FocusEvent<HTMLInputElement>) =>
              onDraftBlur(event.target.value)
            }
            sx={{
              width: "100%",
              border: "none",
              bgcolor: paper,
              color: ink,
              fontFamily: mono,
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: "0.04em",
              borderRadius: "12px",
              px: 1.5,
              py: 1.1,
              outline: draftError
                ? "1.5px solid #9f2d2d"
                : "1.5px solid transparent",
              "&:focus": { outline: `1.5px solid ${ink}` }
            }}
          />
        </Stack>
      </Stack>
      {draftError ? (
        <Typography sx={{ mt: 1, fontSize: 12, color: "#9f2d2d" }}>
          Use a hex color, like #0F766E
        </Typography>
      ) : null}

      <Typography
        sx={{ mt: 3, mb: 1.25, fontSize: 12, fontWeight: 600, color: muted }}
      >
        Samples
      </Typography>
      <Stack direction="row" spacing={1.25}>
        {PRESETS.map((preset) => {
          const active = palette.seed === preset.hex;
          return (
            <Tooltip
              key={preset.hex}
              title={preset.name}
              disableFocusListener
              disableTouchListener
            >
              <Box
                component="button"
                type="button"
                aria-label={`Use ${preset.name}`}
                aria-pressed={active}
                onClick={() => onPick(preset.hex)}
                sx={{
                  width: 28,
                  height: 28,
                  p: 0,
                  border: "none",
                  borderRadius: "50%",
                  bgcolor: preset.hex,
                  cursor: "pointer",
                  boxShadow: active
                    ? `inset 0 0 0 1px ${line}, 0 0 0 2px ${card}, 0 0 0 4px ${ink}`
                    : `inset 0 0 0 1px ${line}`,
                  "&:focus-visible": {
                    outline: `2px solid ${ink}`,
                    outlineOffset: 3
                  }
                }}
              />
            </Tooltip>
          );
        })}
      </Stack>

      <Box sx={{ mt: 3, borderTop: `1px solid ${line}` }}>
        {[palette.main, palette.secondary, palette.tertiary].map((role) => (
          <SpecRow
            key={role.name}
            role={role}
            copied={copied === role.name}
            onCopy={() => onCopy(role)}
          />
        ))}
      </Box>

      <Typography sx={{ mt: 1, fontSize: 14, lineHeight: 1.55, color: muted }}>
        {palette.summary}
      </Typography>
    </Box>
  );
}

function SpecRow({
  role,
  copied,
  onCopy
}: {
  role: PaletteRole;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "44px minmax(0, 1fr) auto",
        gap: 1.5,
        alignItems: "center",
        py: 1.5,
        borderBottom: `1px solid ${line}`,
        "&:last-of-type": { borderBottom: "none" }
      }}
    >
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: "12px",
          bgcolor: role.hex,
          boxShadow: `inset 0 0 0 1px ${line}`
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          sx={{ alignItems: "center", flexWrap: "wrap" }}
        >
          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
            {role.title}
          </Typography>
          <Typography sx={{ fontFamily: mono, fontSize: 12, color: muted }}>
            {role.share}%
          </Typography>
          {role.selected ? (
            <Box
              sx={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.02em",
                px: 0.75,
                py: 0.25,
                borderRadius: 999,
                bgcolor: "color-mix(in srgb, #1c1917 8%, transparent)"
              }}
            >
              Your color
            </Box>
          ) : null}
        </Stack>
        <Typography
          sx={{
            mt: 0.25,
            fontFamily: mono,
            fontSize: 13,
            letterSpacing: "0.03em"
          }}
        >
          {formatHex(role.hex)}
        </Typography>
        <Typography sx={{ fontFamily: mono, fontSize: 11, color: muted }}>
          {formatHsl(role.hsl)}
        </Typography>
      </Box>
      <Tooltip
        title={copied ? "Copied" : "Copy hex"}
        disableFocusListener
        disableTouchListener
      >
        <Box
          component="button"
          type="button"
          aria-label={`Copy ${role.title} hex`}
          onClick={onCopy}
          sx={{
            width: 36,
            height: 36,
            border: "none",
            borderRadius: "10px",
            bgcolor: "transparent",
            color: ink,
            cursor: "pointer",
            display: "grid",
            placeItems: "center",
            "&:hover": {
              bgcolor: "color-mix(in srgb, #1c1917 6%, transparent)"
            }
          }}
        >
          {copied ? (
            <CheckIcon sx={{ fontSize: 16 }} />
          ) : (
            <ContentCopyIcon sx={{ fontSize: 16 }} />
          )}
        </Box>
      </Tooltip>
    </Box>
  );
}

function Proportion({ palette }: { palette: RulePalette }) {
  const roles = [palette.main, palette.secondary, palette.tertiary];
  return (
    <Box>
      <Box
        role="img"
        aria-label="60 percent main, 30 percent secondary, 10 percent tertiary"
        sx={{
          display: "grid",
          gridTemplateColumns: "6fr 3fr 1fr",
          gap: "4px",
          height: 14
        }}
      >
        {roles.map((role) => (
          <Box
            key={role.name}
            sx={{
              borderRadius: 99,
              bgcolor: role.hex,
              boxShadow: `inset 0 0 0 1px ${line}`
            }}
          />
        ))}
      </Box>
      <Stack
        direction="row"
        spacing={2}
        useFlexGap
        sx={{ mt: 1.25, flexWrap: "wrap" }}
      >
        {roles.map((role) => (
          <Stack
            key={role.name}
            direction="row"
            spacing={0.75}
            sx={{ alignItems: "center" }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: role.hex,
                boxShadow: `inset 0 0 0 1px ${line}`
              }}
            />
            <Typography sx={{ fontSize: 13, fontWeight: 600 }}>
              <Box component="span" sx={{ fontFamily: mono, fontWeight: 500 }}>
                {role.share}%
              </Box>{" "}
              {role.title}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

function Stage({ palette }: { palette: RulePalette }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1.7fr 1fr" },
        minHeight: { sm: 520 },
        borderRadius: "28px",
        overflow: "hidden",
        border: `1px solid ${line}`,
        boxShadow: "0 24px 50px color-mix(in srgb, #1c1917 8%, transparent)"
      }}
    >
      <Box
        sx={{
          bgcolor: palette.main.hex,
          color: palette.main.ink,
          p: { xs: 3, md: 5 },
          minHeight: { xs: 340, sm: "auto" },
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 4
        }}
      >
        <Box>
          <Eyebrow>60% Main</Eyebrow>
          <Typography
            sx={{
              mt: 2,
              fontFamily: display,
              fontWeight: 500,
              fontSize: { xs: 36, md: 48 },
              lineHeight: 1.02,
              letterSpacing: "-0.035em",
              maxWidth: 280
            }}
          >
            The quiet field.
          </Typography>
          <Typography
            sx={{
              mt: 1.5,
              maxWidth: 280,
              fontSize: 15,
              lineHeight: 1.5,
              color: `color-mix(in srgb, ${palette.main.ink} 74%, transparent)`
            }}
          >
            {palette.main.usage}
          </Typography>
        </Box>
        <Box>
          <Eyebrow>10% Tertiary</Eyebrow>
          <Box
            sx={{
              mt: 1.5,
              display: "inline-flex",
              alignItems: "center",
              bgcolor: palette.tertiary.hex,
              color: palette.tertiary.ink,
              borderRadius: 999,
              px: 2.25,
              py: 1.1,
              fontWeight: 700,
              fontSize: 14
            }}
          >
            Primary action
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          bgcolor: palette.secondary.hex,
          color: palette.secondary.ink,
          p: { xs: 3, md: 4 },
          minHeight: { xs: 220, sm: "auto" },
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 3
        }}
      >
        <Eyebrow>30% Secondary</Eyebrow>
        <Box>
          <Typography
            sx={{
              fontFamily: display,
              fontWeight: 500,
              fontSize: { xs: 30, md: 36 },
              lineHeight: 1.05,
              letterSpacing: "-0.03em"
            }}
          >
            The support.
          </Typography>
          <Typography
            sx={{
              mt: 1.25,
              fontSize: 15,
              lineHeight: 1.5,
              color: `color-mix(in srgb, ${palette.secondary.ink} 78%, transparent)`
            }}
          >
            {palette.secondary.usage}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

function shadeOf(role: PaletteRole, percent: OpacityPercent): string {
  return (
    role.shades.find((shade) => shade.percent === percent)?.hex ?? role.hex
  );
}

function inkFor(
  role: PaletteRole,
  percent: OpacityPercent,
  ground: string
): string {
  const solid = compositeOver(role.hex, ground, percent / 100);
  return readableInk(solid, role.hsl.h);
}

function accentOn(role: PaletteRole, ground: string): string {
  return contrastRatio(role.hex, ground) >= 3 ? role.hex : role.ink;
}

function Examples({ palette }: { palette: RulePalette }) {
  const { main, secondary, tertiary } = palette;
  const selectedInk = inkFor(tertiary, 20, paper);
  const cardInk = inkFor(secondary, 10, paper);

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
      <Eyebrow>Examples</Eyebrow>
      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 560,
          fontSize: 15,
          lineHeight: 1.5,
          color: muted
        }}
      >
        The same main, secondary, and tertiary colors, used solid and at a lower
        opacity.
      </Typography>

      <Box
        sx={{
          mt: 3,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 2
        }}
      >
        <ExampleFrame caption="Secondary 10% fill · 30% border · 80% text">
          <Box
            sx={{
              minHeight: 148,
              borderRadius: "16px",
              bgcolor: shadeOf(secondary, 10),
              border: `1px solid ${shadeOf(secondary, 30)}`,
              p: 2,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontFamily: mono,
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: shadeOf(secondary, 80)
              }}
            >
              Reviews
            </Typography>
            <Box>
              <Typography
                sx={{
                  fontFamily: display,
                  fontSize: 42,
                  lineHeight: 1,
                  letterSpacing: "-0.04em",
                  color: cardInk
                }}
              >
                128
              </Typography>
              <Typography
                sx={{ mt: 0.75, fontSize: 14, color: shadeOf(secondary, 80) }}
              >
                Waiting on the quiet field
              </Typography>
            </Box>
          </Box>
        </ExampleFrame>

        <ExampleFrame caption="Tertiary 100% · 10% fill · 40% border · 80% link">
          <Stack
            spacing={1.5}
            sx={{ justifyContent: "center", minHeight: 148 }}
          >
            <Box
              sx={{
                alignSelf: "flex-start",
                bgcolor: tertiary.hex,
                color: tertiary.ink,
                borderRadius: 999,
                px: 2,
                py: 1,
                fontWeight: 700,
                fontSize: 14
              }}
            >
              Publish palette
            </Box>
            <Box
              sx={{
                alignSelf: "flex-start",
                bgcolor: shadeOf(tertiary, 10),
                color: accentOn(
                  tertiary,
                  compositeOver(tertiary.hex, paper, 0.1)
                ),
                border: `1px solid ${shadeOf(tertiary, 40)}`,
                borderRadius: 999,
                px: 2,
                py: 1,
                fontWeight: 700,
                fontSize: 14
              }}
            >
              Save draft
            </Box>
            <Typography
              sx={{
                fontSize: 14,
                fontWeight: 700,
                color: shadeOf(tertiary, 80)
              }}
            >
              View all steps
            </Typography>
          </Stack>
        </ExampleFrame>

        <ExampleFrame caption="Tertiary 20% selected row · 20% dividers · 100% badge">
          <Box sx={{ minHeight: 148 }}>
            {[
              {
                name: "Harbor",
                meta: "Selected",
                selected: true,
                badge: false
              },
              {
                name: "Field notes",
                meta: "Draft",
                selected: false,
                badge: false
              },
              { name: "Accent", meta: "Live", selected: false, badge: true }
            ].map((row, index, rows) => (
              <Box
                key={row.name}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  px: 1.25,
                  py: 1.15,
                  borderRadius: "10px",
                  bgcolor: row.selected ? shadeOf(tertiary, 20) : "transparent",
                  color: row.selected ? selectedInk : ink,
                  borderBottom:
                    row.selected || index === rows.length - 1
                      ? "none"
                      : `1px solid ${shadeOf(tertiary, 20)}`
                }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                  {row.name}
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: "center" }}
                >
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: row.selected ? selectedInk : muted
                    }}
                  >
                    {row.meta}
                  </Typography>
                  {row.badge ? (
                    <Box
                      sx={{
                        bgcolor: tertiary.hex,
                        color: tertiary.ink,
                        borderRadius: 999,
                        px: 0.9,
                        py: 0.25,
                        fontSize: 11,
                        fontWeight: 700
                      }}
                    >
                      New
                    </Box>
                  ) : null}
                </Stack>
              </Box>
            ))}
          </Box>
        </ExampleFrame>

        <ExampleFrame caption="Main 100% field · Secondary 20% card · Tertiary 100% action">
          <Box
            sx={{
              minHeight: 148,
              borderRadius: "16px",
              bgcolor: main.hex,
              color: main.ink,
              border: `1px solid ${shadeOf(secondary, 30)}`,
              p: 2,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between"
            }}
          >
            <Typography
              sx={{
                fontFamily: display,
                fontSize: 28,
                lineHeight: 1.05,
                letterSpacing: "-0.03em"
              }}
            >
              Field notes
            </Typography>
            <Box
              sx={{
                mt: 1.5,
                borderRadius: "12px",
                bgcolor: shadeOf(secondary, 20),
                color: inkFor(secondary, 20, main.hex),
                p: 1.5,
                fontSize: 14,
                lineHeight: 1.45
              }}
            >
              A supporting block inside the 60% field.
            </Box>
            <Box
              sx={{
                mt: 1.5,
                alignSelf: "flex-start",
                bgcolor: tertiary.hex,
                color: tertiary.ink,
                borderRadius: 999,
                px: 1.75,
                py: 0.8,
                fontSize: 13,
                fontWeight: 700
              }}
            >
              Open
            </Box>
          </Box>
        </ExampleFrame>
      </Box>
    </Box>
  );
}

function ExampleFrame({
  caption,
  children
}: {
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{ display: "flex", flexDirection: "column", gap: 1.25, minWidth: 0 }}
    >
      <Box
        sx={{
          borderRadius: "18px",
          border: `1px solid ${line}`,
          bgcolor: paper,
          p: 1.5
        }}
      >
        {children}
      </Box>
      <Typography
        sx={{
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: "0.03em",
          color: muted
        }}
      >
        {caption}
      </Typography>
    </Box>
  );
}

function OpacityScale({
  palette,
  copied,
  onCopy
}: {
  palette: RulePalette;
  copied: string | null;
  // eslint-disable-next-line no-unused-vars
  onCopy(key: string, value: string): void;
}) {
  const roles = [palette.main, palette.secondary, palette.tertiary];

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
      <Eyebrow>Opacity</Eyebrow>
      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 560,
          fontSize: 15,
          lineHeight: 1.5,
          color: muted
        }}
      >
        Steps at 10, 20, 30, 40, 50, 60, 70, 80, and 100. Lighter steps suit
        borders, quiet fills, and hover. Keep 80 and 100 for type and solid
        actions.
      </Typography>

      <Stack spacing={3} sx={{ mt: 3 }}>
        {roles.map((role) => (
          <Box key={role.name}>
            <Stack
              direction="row"
              sx={{
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 2,
                mb: 1.25
              }}
            >
              <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                {role.title}
              </Typography>
              <Typography
                sx={{ fontFamily: mono, fontSize: 12, letterSpacing: "0.04em" }}
              >
                {formatHex(role.hex)}
              </Typography>
            </Stack>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(9, minmax(0, 1fr))",
                gap: 0.75
              }}
            >
              {role.shades.map((shade) => {
                const key = `${role.name}-${shade.percent}`;
                const isCopied = copied === key;
                const solid = compositeOver(
                  role.hex,
                  card,
                  shade.percent / 100
                );
                const label = readableInk(solid, role.hsl.h);
                return (
                  <Tooltip
                    key={shade.percent}
                    title={isCopied ? "Copied" : shade.hex}
                    disableFocusListener
                    disableTouchListener
                  >
                    <Box
                      component="button"
                      type="button"
                      aria-label={`Copy ${role.title} at ${shade.percent}% opacity`}
                      onClick={() => onCopy(key, shade.hex)}
                      sx={{
                        minWidth: 0,
                        height: { xs: 58, sm: 72 },
                        p: 0.5,
                        border: "none",
                        borderRadius: "12px",
                        cursor: "pointer",
                        bgcolor: shade.hex,
                        color: label,
                        fontFamily: mono,
                        fontSize: { xs: 10, sm: 12 },
                        fontWeight: 500,
                        letterSpacing: "0.02em",
                        boxShadow: isCopied
                          ? `inset 0 0 0 2px ${label}`
                          : `inset 0 0 0 1px ${line}`,
                        "&:focus-visible": {
                          outline: `2px solid ${ink}`,
                          outlineOffset: 2
                        }
                      }}
                    >
                      {shade.percent}
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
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
      {children}
    </Typography>
  );
}

function accentButtonSx(palette: RulePalette) {
  return {
    border: "none",
    cursor: "pointer",
    bgcolor: palette.tertiary.hex,
    color: palette.tertiary.ink,
    fontFamily: sans,
    fontWeight: 700,
    fontSize: 14,
    lineHeight: 1,
    borderRadius: 999,
    px: 1.75,
    py: 1.15,
    display: "inline-flex",
    alignItems: "center",
    gap: 0.75,
    flexShrink: 0,
    "&:hover": { filter: "brightness(0.96)" },
    "&:focus-visible": {
      outline: `2px solid ${ink}`,
      outlineOffset: 3
    }
  };
}
