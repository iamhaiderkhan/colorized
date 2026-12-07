"use client";
import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import {
  useTheme,
  useMediaQuery,
  ToggleButtonGroup,
  ToggleButton
} from "@mui/material";

import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { useThemeToggle } from "@/hooks/use-theme-toggle";

type HeaderProps = {
  tone?: string;
  surface?: string;
};

function toggleSx(tone?: string) {
  if (!tone) {
    return undefined;
  }
  const border = `color-mix(in srgb, ${tone} 35%, transparent)`;
  return {
    "& .MuiToggleButton-root": {
      color: tone,
      borderColor: border
    },
    "& .MuiToggleButton-root.Mui-disabled": {
      color: tone,
      borderColor: border,
      opacity: 1
    }
  };
}

export const Header: React.FC<HeaderProps> = ({ tone, surface }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { selectedTheme, themeToggle } = useThemeToggle();

  const activeLightTheme = () => themeToggle(0);
  const activeDarkTheme = () => themeToggle(1);
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isMobile ? "space-around" : "space-between",
        alignItems: "center",
        py: 2,
        gap: isMobile ? 1 : 2,
        position: isMobile ? "sticky" : undefined,
        color: tone ?? theme.palette.text.primary,
        backgroundColor: surface ?? theme.palette.background.default,
        zIndex: 1000,
        top: isMobile ? 0 : undefined
      }}
    >
      <Box>
        <Typography variant="h6" fontWeight="bold" color="inherit">
          Colorized
        </Typography>
        <Divider orientation="horizontal" flexItem />
        <Typography variant="caption" color="inherit">
          60 · 30 · 10 palettes
        </Typography>
      </Box>
      <Box>
        {isMobile ? (
          <ToggleButtonGroup size="small" sx={toggleSx(tone)}>
            {selectedTheme.name === "light" ? (
              <ToggleButton value={0} onClick={activeDarkTheme}>
                <LightModeIcon />
              </ToggleButton>
            ) : null}

            {selectedTheme.name === "dark" ? (
              <ToggleButton value={1} onClick={activeLightTheme}>
                <DarkModeIcon />
              </ToggleButton>
            ) : null}
          </ToggleButtonGroup>
        ) : (
          <ToggleButtonGroup size="small" sx={toggleSx(tone)}>
            <ToggleButton
              disabled={selectedTheme.name === "light"}
              value={0}
              onClick={activeLightTheme}
            >
              <LightModeIcon />
            </ToggleButton>
            <ToggleButton
              disabled={selectedTheme.name === "dark"}
              value={1}
              onClick={activeDarkTheme}
            >
              <DarkModeIcon />
            </ToggleButton>
          </ToggleButtonGroup>
        )}
      </Box>
    </Box>
  );
};
