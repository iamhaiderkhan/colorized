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

const batting = [
  {
    name: "Ayaan Shah",
    out: "c Noor b Malik",
    r: 72,
    b: 68,
    fours: 8,
    sixes: 1,
    sr: "105.9",
    notOut: false
  },
  {
    name: "Reza Qureshi",
    out: "b Ali",
    r: 41,
    b: 52,
    fours: 4,
    sixes: 0,
    sr: "78.8",
    notOut: false
  },
  {
    name: "Imran Dar",
    out: "not out",
    r: 64,
    b: 47,
    fours: 6,
    sixes: 2,
    sr: "136.2",
    notOut: true
  },
  {
    name: "Sami Raza",
    out: "lbw b Khan",
    r: 28,
    b: 31,
    fours: 3,
    sixes: 0,
    sr: "90.3",
    notOut: false
  },
  {
    name: "Farhan Iqbal",
    out: "c & b Malik",
    r: 15,
    b: 18,
    fours: 1,
    sixes: 0,
    sr: "83.3",
    notOut: false
  },
  {
    name: "Bilal Adeel",
    out: "run out (Noor)",
    r: 12,
    b: 14,
    fours: 1,
    sixes: 0,
    sr: "85.7",
    notOut: false
  }
];

const bowling = [
  { name: "Haris Malik", o: "10", m: "1", r: 48, w: 3, econ: "4.80" },
  { name: "Noman Ali", o: "10", m: "0", r: 52, w: 2, econ: "5.20" },
  { name: "Kamran Noor", o: "10", m: "2", r: 41, w: 1, econ: "4.10" },
  { name: "Raza Khan", o: "10", m: "0", r: 55, w: 1, econ: "5.50" },
  { name: "Sami Adeel", o: "10", m: "0", r: 36, w: 1, econ: "3.60" }
];

const details = [
  { label: "Venue", value: "National Stadium" },
  { label: "Toss", value: "Harbor XI, elected to bat" },
  { label: "Umpires", value: "L. Ahmed, P. Silva" },
  { label: "Player of the match", value: "Imran Dar" }
];

function shadeOf(role: PaletteRole, percent: OpacityPercent): string {
  return (
    role.shades.find((shade) => shade.percent === percent)?.hex ?? role.hex
  );
}

function inkFor(role: PaletteRole, percent: OpacityPercent, ground: string) {
  const solid = compositeOver(role.hex, ground, percent / 100);
  return readableInk(solid, role.hsl.h);
}

function accentOn(role: PaletteRole, ground: string) {
  return contrastRatio(role.hex, ground) >= 3 ? role.hex : role.ink;
}

export function MatchDashboard({ palette }: { palette: RulePalette }) {
  const { main, secondary, tertiary } = palette;
  const cardBg = shadeOf(secondary, 20);
  const cardInk = inkFor(secondary, 20, main.hex);
  const cardMuted = `color-mix(in srgb, ${cardInk} 68%, transparent)`;
  const score = accentOn(tertiary, compositeOver(secondary.hex, main.hex, 0.2));
  const rowInk = inkFor(
    tertiary,
    20,
    compositeOver(secondary.hex, main.hex, 0.2)
  );
  const border = shadeOf(secondary, 40);
  const hairline = shadeOf(secondary, 30);

  return (
    <Box sx={{ mt: { xs: 4, md: 5 } }}>
      <Box
        sx={{
          borderRadius: "28px",
          overflow: "hidden",
          bgcolor: main.hex,
          color: main.ink,
          border: `1px solid ${shadeOf(secondary, 30)}`,
          p: { xs: 1.5, sm: 2.5 }
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{
            justifyContent: "space-between",
            alignItems: { sm: "center" },
            px: { sm: 0.5 }
          }}
        >
          <Box>
            <Typography
              sx={{
                fontFamily: mono,
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase"
              }}
            >
              National Cup · Final
            </Typography>
            <Typography
              sx={{
                mt: 0.75,
                fontFamily: display,
                fontSize: { xs: 28, sm: 34 },
                lineHeight: 1.05,
                letterSpacing: "-0.03em"
              }}
            >
              Harbor XI vs North End
            </Typography>
          </Box>
          <Box
            sx={{
              alignSelf: { xs: "flex-start", sm: "center" },
              bgcolor: tertiary.hex,
              color: tertiary.ink,
              borderRadius: 999,
              px: 1.5,
              py: 0.6,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase"
            }}
          >
            Result
          </Box>
        </Stack>

        <Box
          sx={{
            mt: 2,
            px: 1.75,
            py: 1.25,
            borderRadius: "14px",
            bgcolor: shadeOf(tertiary, 10),
            border: `1px solid ${shadeOf(tertiary, 40)}`,
            color: inkFor(tertiary, 10, main.hex),
            fontSize: 14,
            fontWeight: 700
          }}
        >
          Harbor XI won by 17 runs
        </Box>

        <Box
          sx={{
            mt: 2,
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(0, 1.7fr) minmax(240px, 0.8fr)"
            },
            gap: 1.5
          }}
        >
          <Stack spacing={1.5} sx={{ minWidth: 0 }}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
                minWidth: 0
              }}
            >
              <ScoreTile
                team="Harbor XI"
                score="246/8"
                detail="50.0 overs"
                lead
                cardBg={cardBg}
                cardInk={cardInk}
                cardMuted={cardMuted}
                scoreColor={score}
                border={shadeOf(tertiary, 60)}
              />
              <ScoreTile
                team="North End"
                score="229/9"
                detail="48.4 overs"
                cardBg={cardBg}
                cardInk={cardInk}
                cardMuted={cardMuted}
                scoreColor={cardInk}
                border={border}
              />
            </Box>

            <Panel cardBg={cardBg} border={border}>
              <PanelTitle color={cardMuted}>Batting · Harbor XI</PanelTitle>
              <Box sx={{ overflowX: "auto" }}>
                <Box sx={{ minWidth: 560 }} role="table">
                  <BattingHead color={cardMuted} hairline={hairline} />
                  {batting.map((player) => (
                    <Box
                      key={player.name}
                      role="row"
                      sx={{
                        ...rowGrid,
                        py: 1,
                        px: 0.5,
                        borderRadius: "8px",
                        color: player.notOut ? rowInk : cardInk,
                        bgcolor: player.notOut
                          ? shadeOf(tertiary, 20)
                          : "transparent",
                        borderBottom: player.notOut
                          ? "none"
                          : `1px solid ${hairline}`
                      }}
                    >
                      <Cell strong>{player.name}</Cell>
                      <Cell muted={player.notOut ? undefined : cardMuted}>
                        {player.out}
                      </Cell>
                      <Cell numeric strong>
                        {player.r}
                      </Cell>
                      <Cell numeric>{player.b}</Cell>
                      <Cell numeric>{player.fours}</Cell>
                      <Cell numeric>{player.sixes}</Cell>
                      <Cell numeric>{player.sr}</Cell>
                    </Box>
                  ))}
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 2,
                      pt: 1.25,
                      mt: 0.5,
                      color: cardMuted,
                      fontSize: 13
                    }}
                  >
                    <span>Extras 14 (b 2, lb 5, w 6, nb 1)</span>
                    <Box
                      component="span"
                      sx={{ color: cardInk, fontWeight: 700 }}
                    >
                      246/8
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Panel>

            <Panel cardBg={cardBg} border={border}>
              <PanelTitle color={cardMuted}>Bowling · North End</PanelTitle>
              <Box sx={{ overflowX: "auto" }}>
                <Box sx={{ minWidth: 480 }} role="table">
                  <Box
                    role="row"
                    sx={{
                      ...bowlGrid,
                      pb: 0.75,
                      color: cardMuted,
                      fontFamily: mono,
                      fontSize: 11,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      borderBottom: `1px solid ${hairline}`
                    }}
                  >
                    <span>Bowler</span>
                    <Num>O</Num>
                    <Num>M</Num>
                    <Num>R</Num>
                    <Num>W</Num>
                    <Num>Econ</Num>
                  </Box>
                  {bowling.map((bowler) => (
                    <Box
                      key={bowler.name}
                      role="row"
                      sx={{
                        ...bowlGrid,
                        py: 1,
                        color: cardInk,
                        borderBottom: `1px solid ${hairline}`,
                        fontSize: 14
                      }}
                    >
                      <span>{bowler.name}</span>
                      <Num>{bowler.o}</Num>
                      <Num>{bowler.m}</Num>
                      <Num>{bowler.r}</Num>
                      <Num>
                        <Box
                          component="span"
                          sx={{ color: score, fontWeight: 700 }}
                        >
                          {bowler.w}
                        </Box>
                      </Num>
                      <Num>{bowler.econ}</Num>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Panel>
          </Stack>

          <Stack spacing={1.5} sx={{ minWidth: 0 }}>
            <Panel cardBg={cardBg} border={border}>
              <PanelTitle color={cardMuted}>Match details</PanelTitle>
              <Stack spacing={1.25}>
                {details.map((item) => (
                  <Box key={item.label}>
                    <Typography
                      sx={{
                        fontFamily: mono,
                        fontSize: 11,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                        color: cardMuted
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography sx={{ mt: 0.35, fontSize: 14, color: cardInk }}>
                      {item.value}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Panel>
            <Panel cardBg={cardBg} border={border}>
              <PanelTitle color={cardMuted}>Fall of wickets</PanelTitle>
              <Typography
                sx={{ fontSize: 14, lineHeight: 1.6, color: cardInk }}
              >
                1-68 (Shah, 14.2), 2-121 (Qureshi, 26.1), 3-164 (Raza, 34.4),
                4-198 (Iqbal, 41.1), 5-221 (Adeel, 44.3)
              </Typography>
              <Box
                sx={{
                  mt: 1.75,
                  px: 1.25,
                  py: 1,
                  borderRadius: "12px",
                  bgcolor: shadeOf(tertiary, 10),
                  color: inkFor(
                    tertiary,
                    10,
                    compositeOver(secondary.hex, main.hex, 0.2)
                  )
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 700 }}>
                  Not out
                </Typography>
                <Typography sx={{ fontSize: 14 }}>Imran Dar 64 (47)</Typography>
              </Box>
            </Panel>
          </Stack>
        </Box>
      </Box>
      <Typography
        sx={{
          mt: 1.25,
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: "0.03em",
          color: "color-mix(in srgb, #1c1917 62%, transparent)"
        }}
      >
        Main 100% field · Secondary 20% cards · Tertiary score, status, and the
        not-out row
      </Typography>
    </Box>
  );
}

const rowGrid = {
  display: "grid",
  gridTemplateColumns:
    "minmax(120px, 1.3fr) minmax(110px, 1fr) 36px 36px 32px 32px 52px",
  gap: 1,
  alignItems: "center"
};

const bowlGrid = {
  display: "grid",
  gridTemplateColumns: "minmax(120px, 1.4fr) 40px 40px 40px 36px 52px",
  gap: 1,
  alignItems: "center"
};

function ScoreTile({
  team,
  score,
  detail,
  lead,
  cardBg,
  cardInk,
  cardMuted,
  scoreColor,
  border
}: {
  team: string;
  score: string;
  detail: string;
  lead?: boolean;
  cardBg: string;
  cardInk: string;
  cardMuted: string;
  scoreColor: string;
  border: string;
}) {
  return (
    <Box
      sx={{
        borderRadius: "16px",
        bgcolor: cardBg,
        color: cardInk,
        border: `1px solid ${border}`,
        p: 1.75
      }}
    >
      <Typography
        sx={{
          fontFamily: mono,
          fontSize: 11,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: cardMuted
        }}
      >
        {lead ? `${team} · Won` : team}
      </Typography>
      <Typography
        sx={{
          mt: 0.75,
          fontFamily: display,
          fontSize: 40,
          lineHeight: 1,
          letterSpacing: "-0.04em",
          color: scoreColor
        }}
      >
        {score}
      </Typography>
      <Typography sx={{ mt: 0.75, fontSize: 13, color: cardMuted }}>
        {detail}
      </Typography>
    </Box>
  );
}

function Panel({
  children,
  cardBg,
  border
}: {
  children: React.ReactNode;
  cardBg: string;
  border: string;
}) {
  return (
    <Box
      sx={{
        minWidth: 0,
        borderRadius: "16px",
        bgcolor: cardBg,
        border: `1px solid ${border}`,
        p: { xs: 1.5, sm: 1.75 }
      }}
    >
      {children}
    </Box>
  );
}

function PanelTitle({
  children,
  color
}: {
  children: React.ReactNode;
  color: string;
}) {
  return (
    <Typography
      sx={{
        mb: 1.25,
        fontFamily: mono,
        fontSize: 11,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color
      }}
    >
      {children}
    </Typography>
  );
}

function BattingHead({ color, hairline }: { color: string; hairline: string }) {
  return (
    <Box
      role="row"
      sx={{
        ...rowGrid,
        pb: 0.75,
        color,
        fontFamily: mono,
        fontSize: 11,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        borderBottom: `1px solid ${hairline}`
      }}
    >
      <span>Batsman</span>
      <span />
      <Num>R</Num>
      <Num>B</Num>
      <Num>4s</Num>
      <Num>6s</Num>
      <Num>SR</Num>
    </Box>
  );
}

function Cell({
  children,
  numeric,
  strong,
  muted
}: {
  children: React.ReactNode;
  numeric?: boolean;
  strong?: boolean;
  muted?: string;
}) {
  return (
    <Box
      role="cell"
      sx={{
        fontFamily: numeric ? mono : undefined,
        fontSize: numeric ? 13 : 14,
        fontWeight: strong ? 700 : 500,
        color: muted,
        textAlign: numeric ? "right" : "left"
      }}
    >
      {children}
    </Box>
  );
}

function Num({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ textAlign: "right", fontFamily: mono }}>
      {children}
    </Box>
  );
}
