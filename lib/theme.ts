/**
 * Site theme switches.
 *
 * The client asked for dark only, so the site renders dark from the server
 * and the header toggle is hidden. The light palette is still the base in
 * app/globals.css, and the dark one layers on top of it via
 * html[data-theme="dark"]. To go back:
 *   - light only:      SITE_THEME = "light"
 *   - bring the toggle: SHOW_THEME_TOGGLE = true (it defaults to SITE_THEME
 *     until a visitor picks one, then remembers their choice)
 */
export type SiteTheme = "light" | "dark"

export const SITE_THEME: SiteTheme = "dark"

export const SHOW_THEME_TOGGLE = false

/** Browser chrome colour per theme, matches --color-paper in globals.css. */
export const THEME_COLOR: Record<SiteTheme, string> = {
  light: "#fbfaf8",
  dark: "#0b1120",
}
