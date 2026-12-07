import {
  clamp,
  colorDistance,
  contrastRatio,
  hexToHsl,
  hslToHex,
  opacityScale,
  parseHex,
  readableInk,
  relativeLuminance,
  type Hsl,
  type OpacityShade
} from "./convert";

export type PaletteRoleName = "main" | "secondary" | "tertiary";

export type PaletteRole = {
  name: PaletteRoleName;
  title: string;
  share: 60 | 30 | 10;
  hex: string;
  ink: string;
  hsl: Hsl;
  usage: string;
  selected: boolean;
  shades: OpacityShade[];
};

export type RulePalette = {
  seed: string;
  seedRole: PaletteRoleName;
  summary: string;
  main: PaletteRole;
  secondary: PaletteRole;
  tertiary: PaletteRole;
};

const NEUTRAL_SATURATION = 12;
const DISTINCT_DISTANCE = 72;

/**
 * 60–30–10: one dominant color covers most of the surface (main),
 * a related color supports it (secondary), and a small share is the accent
 * (tertiary). The selected color is placed in the role its lightness can hold,
 * and the other two roles are built from the same hue.
 */
export function createRulePalette(input: string): RulePalette {
  const seed = parseHex(input, true) ?? "#0f766e";
  const { h, s, l } = hexToHsl(seed);
  const neutral = s < NEUTRAL_SATURATION;

  const assignment = neutral
    ? neutralAssignment(seed, l)
    : chromaticAssignment(seed, h, s);

  const main = toRole("main", "Main", 60, assignment.main, seed, {
    usage: "Backgrounds and other large surfaces."
  });
  const secondary = toRole(
    "secondary",
    "Secondary",
    30,
    assignment.secondary,
    seed,
    { usage: "Cards, navigation, and supporting blocks." }
  );
  const tertiary = toRole(
    "tertiary",
    "Tertiary",
    10,
    assignment.tertiary,
    seed,
    { usage: "Buttons, links, and small highlights." }
  );

  const seedRole = main.selected
    ? "main"
    : secondary.selected
      ? "secondary"
      : "tertiary";

  return {
    seed,
    seedRole,
    summary: describe(seedRole, neutral, main.hex),
    main,
    secondary,
    tertiary
  };
}

function chromaticAssignment(
  seed: string,
  hue: number,
  saturation: number
): { main: string; secondary: string; tertiary: string } {
  const lightMain = hslToHex(hue, clamp(saturation * 0.16, 7, 18), 95);
  const sitsOnLight =
    contrastRatio(seed, lightMain) >= 3 && !tooClose(seed, lightMain);

  if (sitsOnLight) {
    const tertiary = seed;
    const main = lightMain;
    return {
      main,
      tertiary,
      secondary: supportingColor(hue, saturation, main, tertiary, true)
    };
  }

  if (hexToHsl(seed).l >= 80) {
    const main = seed;
    const tertiary = accentForGround(hue, saturation, main);
    return {
      main,
      tertiary,
      secondary: supportingColor(hue, saturation, main, tertiary, true)
    };
  }

  const main = hslToHex(hue, clamp(saturation * 0.22, 10, 22), 15);
  const tertiary = seed;
  return {
    main,
    tertiary,
    secondary: supportingColor(hue, saturation, main, tertiary, false)
  };
}

function neutralAssignment(
  seed: string,
  lightness: number
): { main: string; secondary: string; tertiary: string } {
  if (lightness >= 78) {
    return {
      main: seed,
      secondary: distinctNeutral("#5c5c5c", seed, "#171717"),
      tertiary: "#171717"
    };
  }
  if (lightness <= 40) {
    return {
      main: "#f3f3f1",
      secondary: distinctNeutral("#5e5e5e", seed, "#f3f3f1"),
      tertiary: seed
    };
  }
  return {
    main: "#f3f3f1",
    secondary: seed,
    tertiary: distinctNeutral("#1c1c1c", seed, "#f3f3f1")
  };
}

function distinctNeutral(
  candidate: string,
  seed: string,
  other: string
): string {
  const options = [candidate, "#6f6f6f", "#3a3a3a", "#d6d6d4", "#8a8a8a"];
  const match = options.find(
    (hex) => !tooClose(hex, seed) && !tooClose(hex, other)
  );
  return match ?? candidate;
}

function accentForGround(
  hue: number,
  saturation: number,
  main: string
): string {
  const shifts = [0, 18, 160, 200];
  const lights = [40, 34, 46, 28];
  const saturations = [clamp(Math.max(saturation, 68), 58, 90), 76, 62];
  const found = bestCandidate(shifts, lights, saturations, hue, (hex) => {
    const contrast = contrastRatio(hex, main);
    if (contrast < 4.5 || tooClose(hex, main)) {
      return null;
    }
    return contrast;
  });
  return found ?? hslToHex(hue, 72, 34);
}

function supportingColor(
  hue: number,
  saturation: number,
  main: string,
  accent: string,
  mainIsLight: boolean
): string {
  const lights = mainIsLight
    ? [24, 30, 38, 46, 56, 64]
    : [36, 44, 52, 64, 74, 84];
  const shifts = [28, 40, -24, 16, 56, -40, 150, 180, 210];
  const baseSat = clamp(Math.max(saturation * 0.45, 22), 18, 42);
  const saturations = [baseSat, 22, 14];
  const found = bestCandidate(
    shifts,
    lights,
    saturations,
    hue,
    (hex, shift) => {
      if (!pairOk(hex, main, accent)) {
        return null;
      }
      const huePenalty = Math.min(Math.abs(shift), 180) * 0.025;
      const complementPenalty = Math.abs(shift) > 90 ? 0.35 : 0;
      return (
        Math.min(contrastRatio(hex, main), 6) +
        Math.min(contrastRatio(hex, accent), 3.5) * 0.3 -
        huePenalty -
        complementPenalty
      );
    }
  );

  if (found) {
    return found;
  }

  const neutrals = mainIsLight
    ? ["#2c2c2c", "#4a4a4a", "#6b6b6b"]
    : ["#f7f4ee", "#e6e1d8", "#ffffff"];
  const neutral = neutrals.find((hex) => pairOk(hex, main, accent));
  return neutral ?? neutrals[0];
}

type CandidateScore = {
  // Param names are part of the type; base no-unused-vars misreads them.
  // eslint-disable-next-line no-unused-vars
  (hex: string, shift: number): number | null;
};

function bestCandidate(
  shifts: number[],
  lights: number[],
  saturations: number[],
  hue: number,
  scoreOf: CandidateScore
): string | null {
  let bestHex: string | null = null;
  let bestScore = -Infinity;
  for (const shift of shifts) {
    for (const light of lights) {
      for (const saturation of saturations) {
        const hex = hslToHex((hue + shift + 360) % 360, saturation, light);
        const score = scoreOf(hex, shift);
        if (score !== null && score > bestScore) {
          bestHex = hex;
          bestScore = score;
        }
      }
    }
  }
  return bestHex;
}

function pairOk(candidate: string, main: string, accent: string): boolean {
  if (tooClose(candidate, main) || tooClose(candidate, accent)) {
    return false;
  }
  if (contrastRatio(candidate, main) < 2.6) {
    return false;
  }
  return contrastRatio(candidate, accent) >= 2;
}

function tooClose(a: string, b: string): boolean {
  return colorDistance(a, b) < DISTINCT_DISTANCE;
}

function toRole(
  name: PaletteRoleName,
  title: string,
  share: 60 | 30 | 10,
  hex: string,
  seed: string,
  extra: { usage: string }
): PaletteRole {
  const hsl = hexToHsl(hex);
  return {
    name,
    title,
    share,
    hex,
    ink: readableInk(hex, hsl.h),
    hsl,
    usage: extra.usage,
    selected: hex.toLowerCase() === seed.toLowerCase(),
    shades: opacityScale(hex)
  };
}

function describe(
  seedRole: PaletteRoleName,
  neutral: boolean,
  main: string
): string {
  if (neutral && seedRole === "secondary") {
    return "Your gray is the secondary 30%, between a light main and a dark tertiary.";
  }
  if (neutral && seedRole === "main") {
    return "Your color is light, so it is the main 60%, with a gray secondary and a dark tertiary.";
  }
  if (neutral && seedRole === "tertiary") {
    return "Your color is the tertiary accent, set against a light main and a gray secondary.";
  }
  if (seedRole === "main") {
    return "Your color is light, so it is the main 60%. Secondary and tertiary are stronger colors from the same family.";
  }
  if (seedRole === "tertiary" && relativeLuminance(main) < 0.22) {
    return "Your color is bright, so the main surface goes dark and your color stays the 10% accent.";
  }
  return "Your color is the tertiary accent. Main is a quiet field of the same hue, and secondary is the supporting 30%.";
}
