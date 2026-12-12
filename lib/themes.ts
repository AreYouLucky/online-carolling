/**
 * `swatch` = primary colour, `paper` = background, `ink` = text, `accent`.
 * Keep in sync with globals.css (the OG image can't read CSS variables).
 */
export const THEMES = [
  { id: "candy", name: "Candy Cane", swatch: "#d7263d", paper: "#fff4f1", ink: "#3a1418", accent: "#1f7a6d" },
  { id: "mint", name: "Mint Frost", swatch: "#1fb5a6", paper: "#eefcf8", ink: "#0f3236", accent: "#4b6fd6" },
  {
    id: "strawberry",
    name: "Strawberry Milk",
    swatch: "#ff5c9d",
    paper: "#fff1f6",
    ink: "#4a1530",
    accent: "#c27a00",
  },
  { id: "ginger", name: "Gingerbread", swatch: "#a8551a", paper: "#fff6e8", ink: "#3a2111", accent: "#c0392b" },
  { id: "parol", name: "Midnight Parol", swatch: "#ffc94a", paper: "#0d1330", ink: "#f6f1ff", accent: "#ff6b8b" },
] as const;

export function getTheme(id: string) {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "candy";

/** localStorage key for the visitor's own theme choice. */
export const THEME_STORAGE_KEY = "carol-theme";

const THEME_IDS: readonly string[] = THEMES.map((t) => t.id);

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === "string" && THEME_IDS.includes(value);
}

/** Path of the recipient page, which wears the sender's theme. */
export const CAROL_PATH = "/c";

/**
 * Runs in <head> before first paint so the theme never flashes.
 * - everywhere: the visitor's saved theme
 * - on /c: the theme inside the carol link (not saved)
 * Only known theme ids are applied; anything odd is ignored.
 */
export const THEME_INIT_SCRIPT = `(function(){var ids=${JSON.stringify(THEME_IDS)},t=null;
try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}
try{if(location.pathname===${JSON.stringify(CAROL_PATH)}){var d=new URLSearchParams(location.search).get("d");
if(d&&d.length<4000){var j=JSON.parse(atob(d.replace(/-/g,"+").replace(/_/g,"/")));if(j&&ids.indexOf(j.t)>-1)t=j.t}}}catch(e){}
if(ids.indexOf(t)>-1)document.documentElement.setAttribute("data-theme",t)})()`;
