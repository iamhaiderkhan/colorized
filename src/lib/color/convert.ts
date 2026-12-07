export type Hsl = {
  h: number;
  s: number;
  l: number;
};

export type Rgb = {
  r: number;
  g: number;
  b: number;
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Accepts `#RGB`, `RGB`, `#RRGGBB`, or `RRGGBB`. Returns lowercase `#rrggbb`. */
export function parseHex(value: string, allowShort = false): string | null {
  const raw = value.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return `#${raw.toLowerCase()}`;
  }
  if (allowShort && /^[0-9a-fA-F]{3}$/.test(raw)) {
    const full = raw
      .split("")
      .map((channel) => channel + channel)
      .join("");
    return `#${full.toLowerCase()}`;
  }
  return null;
}

export function hexToRgb(hex: string): Rgb {
  const parsed = parseHex(hex, true);
  if (!parsed) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(parsed.slice(1, 3), 16),
    g: parseInt(parsed.slice(3, 5), 16),
    b: parseInt(parsed.slice(5, 7), 16)
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const channel = (value: number) =>
    clamp(Math.round(value), 0, 255).toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const lightness = (max + min) / 2;
  const delta = max - min;

  if (delta === 0) {
    return { h: 0, s: 0, l: lightness * 100 };
  }

  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (max === rn) {
    hue = ((gn - bn) / delta) % 6;
  } else if (max === gn) {
    hue = (bn - rn) / delta + 2;
  } else {
    hue = (rn - gn) / delta + 4;
  }
  hue = (hue * 60 + 360) % 360;

  return { h: hue, s: saturation * 100, l: lightness * 100 };
}

export function hexToHsl(hex: string): Hsl {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const hue = ((h % 360) + 360) % 360;
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const huePrime = hue / 60;
  const x = chroma * (1 - Math.abs((huePrime % 2) - 1));
  const match = lightness - chroma / 2;

  let red = 0;
  let green = 0;
  let blue = 0;
  if (huePrime < 1) {
    red = chroma;
    green = x;
  } else if (huePrime < 2) {
    red = x;
    green = chroma;
  } else if (huePrime < 3) {
    green = chroma;
    blue = x;
  } else if (huePrime < 4) {
    green = x;
    blue = chroma;
  } else if (huePrime < 5) {
    red = x;
    blue = chroma;
  } else {
    red = chroma;
    blue = x;
  }

  return {
    r: (red + match) * 255,
    g: (green + match) * 255,
    b: (blue + match) * 255
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  return rgbToHex(hslToRgb(h, s, l));
}

function srgbChannel(value: number): number {
  const channel = value / 255;
  if (channel <= 0.04045) {
    return channel / 12.92;
  }
  return ((channel + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (
    0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b)
  );
}

export function contrastRatio(a: string, b: string): number {
  const left = relativeLuminance(a);
  const right = relativeLuminance(b);
  const lighter = Math.max(left, right);
  const darker = Math.min(left, right);
  return (lighter + 0.05) / (darker + 0.05);
}

export function colorDistance(a: string, b: string): number {
  const left = hexToRgb(a);
  const right = hexToRgb(b);
  return Math.hypot(left.r - right.r, left.g - right.g, left.b - right.b);
}

export function readableInk(background: string, hue: number): string {
  const tinted = hslToHex(hue, 22, 14);
  const black = "#141414";
  const white = "#ffffff";
  const dark = contrastRatio(background, tinted) >= 4.5 ? tinted : black;
  const darkContrast = contrastRatio(background, dark);
  const lightContrast = contrastRatio(background, white);

  if (darkContrast >= 4.5 && lightContrast >= 4.5) {
    return darkContrast >= lightContrast ? dark : white;
  }
  if (darkContrast >= lightContrast) {
    return dark;
  }
  return white;
}

export const OPACITY_PERCENTS = [10, 20, 30, 40, 50, 60, 70, 80, 100] as const;

export type OpacityPercent = (typeof OPACITY_PERCENTS)[number];

export type OpacityShade = {
  percent: OpacityPercent;
  hex: string;
  rgba: string;
};

/** Eight-digit hex and rgba for each opacity step of a solid color. */
export function opacityScale(hex: string): OpacityShade[] {
  const parsed = parseHex(hex, true);
  if (!parsed) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const { r, g, b } = hexToRgb(parsed);
  const base = formatHex(parsed);

  return OPACITY_PERCENTS.map((percent) => {
    const alphaByte = Math.round((percent / 100) * 255);
    const alpha = alphaByte.toString(16).padStart(2, "0").toUpperCase();
    const channel = percent === 100 ? "1" : (percent / 100).toFixed(1);
    return {
      percent,
      hex: `${base}${alpha}`,
      rgba: `rgba(${r}, ${g}, ${b}, ${channel})`
    };
  });
}

/** Flatten a transparent color onto a solid background so text contrast can be measured. */
export function compositeOver(
  foreground: string,
  background: string,
  alpha: number
): string {
  const fg = hexToRgb(foreground);
  const bg = hexToRgb(background);
  const cover = clamp(alpha, 0, 1);
  const mix = (front: number, back: number) =>
    front * cover + back * (1 - cover);
  return rgbToHex({
    r: mix(fg.r, bg.r),
    g: mix(fg.g, bg.g),
    b: mix(fg.b, bg.b)
  });
}

export function formatHex(hex: string): string {
  return hex.toUpperCase();
}

export function formatHsl({ h, s, l }: Hsl): string {
  return `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`;
}
