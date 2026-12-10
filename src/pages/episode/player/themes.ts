import type { CastRole } from "../../../types";

export const ROLE_STYLE: Record<CastRole, { label: string; color: string }> = {
  hero: { label: "🦸 Hero", color: "green" },
  villain: { label: "🦹 Villain", color: "red" },
  friend: { label: "🤝 Friend", color: "blue" },
  lover: { label: "💘 Lover", color: "magenta" },
  sidekick: { label: "🐕 Sidekick", color: "orange" },
  wildcard: { label: "🃏 Wildcard", color: "purple" },
};

export type SettingTheme = { sky: string; floor: string; deco: { e: string; x: number; y: number }[] };

const d = (list: [string, number, number][]) => list.map(([e, x, y]) => ({ e, x, y }));

export const SETTINGS: Record<string, SettingTheme> = {
  home: { sky: "linear-gradient(#ffd6a5,#ffadad)", floor: "#8d5a3b", deco: d([["🖼️", 12, 12], ["🛋️", 78, 36], ["🪴", 90, 50], ["🕰️", 50, 8]]) },
  kitchen: { sky: "linear-gradient(#fff3bf,#ffe066)", floor: "#a0785a", deco: d([["🍳", 14, 30], ["🥣", 80, 30], ["🧁", 90, 12], ["🍅", 8, 10]]) },
  office: { sky: "linear-gradient(#d0ebff,#a5d8ff)", floor: "#6b7280", deco: d([["🖥️", 14, 30], ["📎", 84, 14], ["🏢", 80, 34], ["☕", 50, 10]]) },
  street: { sky: "linear-gradient(#a5d8ff,#fff3bf)", floor: "#4b5563", deco: d([["🏙️", 16, 28], ["🚗", 80, 42], ["🌳", 92, 22], ["☁️", 55, 8]]) },
  market: { sky: "linear-gradient(#ffe8a3,#b8f2e6)", floor: "#a3b18a", deco: d([["🥕", 12, 34], ["🍎", 84, 34], ["🧺", 92, 46], ["⛱️", 48, 12]]) },
  park: { sky: "linear-gradient(#b2f2bb,#d0ebff)", floor: "#51cf66", deco: d([["🌳", 10, 28], ["🌼", 88, 48], ["🦆", 70, 52], ["☀️", 85, 8]]) },
  pub: { sky: "linear-gradient(#5a189a,#240046)", floor: "#3c1f0e", deco: d([["🍺", 14, 30], ["🎯", 82, 18], ["🪩", 50, 8], ["🎶", 92, 40]]) },
  night: { sky: "linear-gradient(#1b1464,#0b0830)", floor: "#1f2a44", deco: d([["🌙", 82, 10], ["⭐", 18, 10], ["✨", 54, 16], ["🏠", 12, 40]]) },
  party: { sky: "linear-gradient(#f06595,#7048e8)", floor: "#3b1c6e", deco: d([["🪩", 50, 6], ["🎈", 14, 22], ["🎉", 86, 20], ["🎶", 90, 46]]) },
  beach: { sky: "linear-gradient(#74c0fc,#ffec99)", floor: "#f4d58d", deco: d([["🌴", 12, 30], ["☀️", 84, 8], ["🏖️", 82, 44], ["🐚", 40, 56]]) },
  space: { sky: "linear-gradient(#0b0830,#3b0764)", floor: "#312e81", deco: d([["🪐", 80, 14], ["🌍", 14, 20], ["🛸", 50, 10], ["⭐", 90, 40]]) },
  fantasy: { sky: "linear-gradient(#e599f7,#74c0fc)", floor: "#7950f2", deco: d([["🏰", 82, 30], ["🐉", 14, 18], ["🌈", 50, 10], ["✨", 92, 14]]) },
};
export const SETTING_NAMES = Object.keys(SETTINGS);
export const CAMERAS = ["zoom_in", "zoom_out", "pan_left", "pan_right", "shake", "none"];
export const SFX = ["boom", "splash", "ding", "whoosh", "sad_trombone", "tada", "crash", "spooky", "none"];
export const ACTIONS = ["enter", "jump", "shake", "spin", "dance", "sleep", "angry", "love", "scared", "celebrate", "idle"];

/** Pick a settings guess for old episodes that predate storyboards. */
export const guessSetting = (text: string): string => {
  const t = text.toLowerCase();
  const rules: [RegExp, string][] = [
    [/office|boss|standup|meeting|work/, "office"],
    [/market|radish|farmers|grocery/, "market"],
    [/pub|bar|quiz|beer/, "pub"],
    [/kitchen|cook|bake|latte|coffee/, "kitchen"],
    [/park|walk|dog/, "park"],
    [/party|birthday|dance/, "party"],
    [/sleep|bed|night|nap|dream/, "night"],
    [/beach|sea|swim/, "beach"],
    [/home|wardrobe|ikea|sofa|house/, "home"],
  ];
  return rules.find(([re]) => re.test(t))?.[1] ?? "street";
};

export const moodFor = (genre?: string | null): { mode: "major" | "minor"; bpm: number } => {
  const g = (genre ?? "").toLowerCase();
  if (/comedy|rom|sitcom|wholesome|musical/.test(g)) return { mode: "major", bpm: 118 };
  if (/thriller|noir|horror|mystery|heist|suspense|disaster|drama/.test(g)) return { mode: "minor", bpm: 100 };
  return { mode: "major", bpm: 108 };
};
