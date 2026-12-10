import { compositeOver, formatHex } from "./convert";
import type { PaletteRole, RulePalette } from "./rule-60-30-10";

export type DraftTarget = "mui" | "tailwind" | "tailwind-v4";

function solid(hex: string): string {
  return formatHex(hex);
}

function paperOn(palette: RulePalette): string {
  return solid(compositeOver(palette.secondary.hex, palette.main.hex, 0.2));
}

function shadeLines(role: PaletteRole, indent: string): string {
  return role.shades
    .map((shade) => `${indent}${shade.percent}: "${shade.hex}",`)
    .join("\n");
}

function tailwindRole(name: string, role: PaletteRole, indent: string): string {
  const steps = role.shades
    .map((shade) => `${indent}  ${shade.percent}: "${shade.hex}",`)
    .join("\n");
  return `${indent}${name}: {
${indent}  DEFAULT: "${solid(role.hex)}",
${indent}  ink: "${solid(role.ink)}",
${steps}
${indent}},`;
}

function themeVars(name: string, role: PaletteRole): string {
  const steps = role.shades
    .map((shade) => `  --color-${name}-${shade.percent}: ${shade.hex};`)
    .join("\n");
  return `  --color-${name}: ${solid(role.hex)};
  --color-${name}-ink: ${solid(role.ink)};
${steps}`;
}

/** Theme file for an MUI project. Primary is the 10% accent. */
export function draftMuiTheme(palette: RulePalette): string {
  const paper = paperOn(palette);
  return `import { createTheme } from "@mui/material/styles";

// main 60% → background.default
// secondary 30% → palette.secondary, and background.paper (20% on the field)
// tertiary 10% → palette.primary, so Button color="primary" is the accent
// fills and borders: colorized.tertiaryShades[20]
export const colorized = {
  main: "${solid(palette.main.hex)}",
  secondary: "${solid(palette.secondary.hex)}",
  tertiary: "${solid(palette.tertiary.hex)}",
  paper: "${paper}",
  mainInk: "${solid(palette.main.ink)}",
  secondaryInk: "${solid(palette.secondary.ink)}",
  tertiaryInk: "${solid(palette.tertiary.ink)}",
  mainShades: {
${shadeLines(palette.main, "    ")}
  },
  secondaryShades: {
${shadeLines(palette.secondary, "    ")}
  },
  tertiaryShades: {
${shadeLines(palette.tertiary, "    ")}
  },
} as const;

export const theme = createTheme({
  palette: {
    primary: {
      main: colorized.tertiary,
      contrastText: colorized.tertiaryInk,
    },
    secondary: {
      main: colorized.secondary,
      contrastText: colorized.secondaryInk,
    },
    background: {
      default: colorized.main,
      paper: colorized.paper,
    },
    text: {
      primary: colorized.mainInk,
    },
  },
});
`;
}

/** tailwind.config.js colors. Classes: bg-main, text-main-ink, bg-tertiary-20. */
export function draftTailwindConfig(palette: RulePalette): string {
  const paper = paperOn(palette);
  return `/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
${tailwindRole("main", palette.main, "        ")}
${tailwindRole("secondary", palette.secondary, "        ")}
${tailwindRole("tertiary", palette.tertiary, "        ")}
        paper: "${paper}",
      },
    },
  },
};
`;
}

/** Tailwind v4 @theme block. Same class names as the config draft. */
export function draftTailwindV4(palette: RulePalette): string {
  const paper = paperOn(palette);
  return `@theme {
${themeVars("main", palette.main)}
${themeVars("secondary", palette.secondary)}
${themeVars("tertiary", palette.tertiary)}
  --color-paper: ${paper};
}
`;
}

export function draftFor(palette: RulePalette, target: DraftTarget): string {
  if (target === "mui") {
    return draftMuiTheme(palette);
  }
  if (target === "tailwind-v4") {
    return draftTailwindV4(palette);
  }
  return draftTailwindConfig(palette);
}
