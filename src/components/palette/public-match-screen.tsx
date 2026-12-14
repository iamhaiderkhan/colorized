"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import {
  compositeOver,
  contrastRatio,
  readableInk,
  type OpacityPercent
} from "@/lib/color/convert";
import type { PaletteRole, RulePalette } from "@/lib/color/rule-60-30-10";

const display = "var(--font-display), Georgia, serif";
const mono = "var(--font-mono), ui-monospace, monospace";
const sans = "var(--font-sans), sans-serif";

const card = "#fffcf7";
const muted = "color-mix(in srgb, #1c1917 62%, transparent)";
const line = "color-mix(in srgb, #1c1917 12%, transparent)";

const batters = [
  { name: "Imran Dar", note: "not out", score: "64", detail: "47", live: true },
  {
    name: "Ayaan Shah",
    note: "c Noor b Malik",
    score: "72",
    detail: "68",
    live: false
  }
];

const wickets = ["1-68", "2-121", "3-164", "4-198", "5-221"];

function shadeOf(role: PaletteRole, percent: OpacityPercent): string {
  return (
    role.shades.find((shade) => shade.percent === percent)?.hex ?? role.hex
  );
}

function inkFor(role: PaletteRole, percent: OpacityPercent, ground: string) {
  return readableInk(
    compositeOver(role.hex, ground, percent / 100),
    role.hsl.h
  );
}

function accentOn(role: PaletteRole, ground: string) {
  return contrastRatio(role.hex, ground) >= 3 ? role.hex : role.ink;
}

export function PublicMatchScreen({ palette }: { palette: RulePalette }) {
  const { main, secondary, tertiary } = palette;
  const cardBg = shadeOf(secondary, 20);
  const cardInk = inkFor(secondary, 20, main.hex);
  const cardMuted = `color-mix(in srgb, ${cardInk} 68%, transparent)`;
  const quiet = `color-mix(in srgb, ${main.ink} 62%, transparent)`;
  const hero = accentOn(tertiary, main.hex);
  const rowInk = inkFor(
    tertiary,
    20,
    compositeOver(secondary.hex, main.hex, 0.2)
  );
  const hairline = shadeOf(secondary, 30);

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
        Public match
      </Typography>
      <Typography
        sx={{
          mt: 1.5,
          maxWidth: 560,
          fontSize: 15,
          lineHeight: 1.5,
          color: muted
        }}
      >
        The spectator screen on a phone. The field, cards, score, and result use
        the same palette as the scorecard.
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <Box
          sx={{
            width: "min(300px, 100%)",
            borderRadius: "36px",
            p: "10px",
            bgcolor: "#1c1917",
            boxShadow:
              "0 24px 50px color-mix(in srgb, #1c1917 16%, transparent)"
          }}
        >
          <Box
            sx={{
              borderRadius: "28px",
              overflow: "hidden",
              bgcolor: main.hex,
              color: main.ink,
              fontFamily: sans
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                px: 2,
                pt: 1.25,
                pb: 0.5,
                fontFamily: mono,
                fontSize: 12,
                fontWeight: 600
              }}
            >
              <span>9:41</span>
              <Stack
                direction="row"
                spacing={0.4}
                sx={{ alignItems: "flex-end" }}
              >
                {[6, 8, 11].map((height) => (
                  <Box
                    key={height}
                    sx={{
                      width: 3,
                      height,
                      borderRadius: 1,
                      bgcolor: main.ink
                    }}
                  />
                ))}
                <Box
                  sx={{
                    ml: 0.5,
                    width: 18,
                    height: 9,
                    borderRadius: "3px",
                    border: `1.5px solid ${main.ink}`
                  }}
                />
              </Stack>
            </Stack>

            <Box sx={{ px: 1.75, pt: 1.25, pb: 1.5 }}>
              <Typography
                sx={{
                  fontFamily: mono,
                  fontSize: 10,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: quiet
                }}
              >
                National Cup · Final
              </Typography>
              <Typography
                sx={{
                  mt: 0.6,
                  fontFamily: display,
                  fontSize: 26,
                  lineHeight: 1.05,
                  letterSpacing: "-0.03em"
                }}
              >
                Harbor XI vs North End
              </Typography>

              <Box
                sx={{
                  mt: 1.5,
                  px: 1.25,
                  py: 1,
                  borderRadius: "12px",
                  bgcolor: shadeOf(tertiary, 10),
                  border: `1px solid ${shadeOf(tertiary, 40)}`,
                  color: inkFor(tertiary, 10, main.hex),
                  fontSize: 13,
                  fontWeight: 700
                }}
              >
                Harbor XI won by 17 runs
              </Box>

              <Box sx={{ mt: 1.75 }}>
                <Typography
                  sx={{
                    fontFamily: mono,
                    fontSize: 10,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: quiet
                  }}
                >
                  Harbor XI · 50.0 overs
                </Typography>
                <Typography
                  sx={{
                    mt: 0.25,
                    fontFamily: display,
                    fontSize: 56,
                    lineHeight: 0.9,
                    letterSpacing: "-0.04em",
                    color: hero
                  }}
                >
                  246/8
                </Typography>
              </Box>

              <Stack
                direction="row"
                sx={{
                  mt: 1.5,
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  px: 1.25,
                  py: 1.1,
                  borderRadius: "14px",
                  bgcolor: cardBg,
                  color: cardInk,
                  border: `1px solid ${shadeOf(secondary, 40)}`
                }}
              >
                <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                  North End
                </Typography>
                <Typography sx={{ fontFamily: display, fontSize: 22 }}>
                  229/9
                </Typography>
                <Typography sx={{ fontSize: 12, color: cardMuted }}>
                  48.4 ov
                </Typography>
              </Stack>

              <Typography
                sx={{
                  mt: 2,
                  mb: 0.75,
                  fontFamily: mono,
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: quiet
                }}
              >
                Batting
              </Typography>
              <Stack spacing={0.75}>
                {batters.map((batter) => (
                  <Stack
                    key={batter.name}
                    direction="row"
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1,
                      px: 1.25,
                      py: 1,
                      borderRadius: "12px",
                      bgcolor: batter.live ? shadeOf(tertiary, 20) : cardBg,
                      color: batter.live ? rowInk : cardInk,
                      border: batter.live
                        ? "none"
                        : `1px solid ${shadeOf(secondary, 30)}`
                    }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
                        {batter.name}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: batter.live ? rowInk : cardMuted
                        }}
                      >
                        {batter.note}
                      </Typography>
                    </Box>
                    <Typography
                      sx={{ fontFamily: display, fontSize: 22, lineHeight: 1 }}
                    >
                      {batter.score}
                      <Box
                        component="span"
                        sx={{ fontFamily: sans, fontSize: 12, fontWeight: 600 }}
                      >
                        {" "}
                        ({batter.detail})
                      </Box>
                    </Typography>
                  </Stack>
                ))}
              </Stack>

              <Typography
                sx={{
                  mt: 2,
                  mb: 0.75,
                  fontFamily: mono,
                  fontSize: 10,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: quiet
                }}
              >
                Fall of wickets
              </Typography>
              <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
                {wickets.map((wicket) => (
                  <Box
                    key={wicket}
                    sx={{
                      px: 1,
                      py: 0.55,
                      borderRadius: 999,
                      bgcolor: cardBg,
                      color: cardInk,
                      border: `1px solid ${hairline}`,
                      fontFamily: mono,
                      fontSize: 11
                    }}
                  >
                    {wicket}
                  </Box>
                ))}
              </Stack>

              <Stack
                direction="row"
                sx={{
                  mt: 2,
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  px: 1.25,
                  py: 1.15,
                  borderRadius: "14px",
                  bgcolor: shadeOf(tertiary, 10),
                  border: `1px solid ${shadeOf(tertiary, 40)}`,
                  color: inkFor(tertiary, 10, main.hex)
                }}
              >
                <Box>
                  <Typography
                    sx={{
                      fontFamily: mono,
                      fontSize: 10,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase"
                    }}
                  >
                    Player of the match
                  </Typography>
                  <Typography sx={{ mt: 0.25, fontSize: 15, fontWeight: 700 }}>
                    Imran Dar
                  </Typography>
                </Box>
                <Box
                  sx={{
                    flexShrink: 0,
                    bgcolor: tertiary.hex,
                    color: tertiary.ink,
                    borderRadius: 999,
                    px: 1.25,
                    py: 0.7,
                    fontSize: 12,
                    fontWeight: 700
                  }}
                >
                  Scorecard
                </Box>
              </Stack>
            </Box>

            <Stack
              direction="row"
              sx={{
                borderTop: `1px solid ${hairline}`,
                px: 1,
                py: 0.75
              }}
            >
              {["Live", "Scorecard", "Info"].map((tab) => {
                const selected = tab === "Scorecard";
                return (
                  <Box
                    key={tab}
                    sx={{
                      flex: 1,
                      textAlign: "center",
                      py: 0.7,
                      borderRadius: "10px",
                      fontSize: 12,
                      fontWeight: 700,
                      bgcolor: selected ? shadeOf(tertiary, 20) : "transparent",
                      color: selected ? rowInk : quiet
                    }}
                  >
                    {tab}
                  </Box>
                );
              })}
            </Stack>
            <Box
              sx={{
                width: 96,
                height: 4,
                mx: "auto",
                mb: 1,
                borderRadius: 999,
                bgcolor: `color-mix(in srgb, ${main.ink} 28%, transparent)`
              }}
            />
          </Box>
        </Box>
      </Box>

      <Typography
        sx={{
          mt: 1.75,
          textAlign: "center",
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: "0.03em",
          color: muted
        }}
      >
        Main 100% screen · Secondary 20% rows · Tertiary score, result, and the
        not-out batter
      </Typography>
    </Box>
  );
}
