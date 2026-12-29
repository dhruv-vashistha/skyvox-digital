// The shops on the home page: their signs, colours, emblems and window scenes.
export const R = (x: number, y: number, w: number, h: number, fill: string, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more}/>`;
// Each building has a gold emblem on its front and a shop window that shows the work.
// Windows are drawn on a 184 x 124 canvas with the floor at 124; emblems around 0,0.
const P = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d: string, stroke: string, width: number) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const C = (x: number, y: number, r: number, fill: string, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const star = (x: number, y: number, r: number, fill: string) => P(`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`, fill);
const tooth = "M-15-17C-6-22 6-22 15-17C24-11 18 4 14 9C12 18 9 21 6 20C3 18 4 6 0 6C-4 6-3 18-6 20C-9 21-12 18-14 9C-18 4-24-11-15-17Z";
const lotus = "M0-20C-11-9-11 5 0 15C11 5 11-9 0-20ZM-14-10C-17 5-11 14-2 16C-3 5-7-4-14-10ZM14-10C17 5 11 14 2 16C3 5 7-4 14-10ZM-24 1C-21 13-12 18-3 18C-7 9-14 3-24 1ZM24 1C21 13 12 18 3 18C7 9 14 3 24 1Z";
const plum = "#4a2350", rose = "#a83f6c", teal = "#2b7a86", white = "#fffaf2", wood = "#9a5a3a", gold = "#ffd9a0";
const cells = (x: number, y: number, cols: number, rows: number, fill: string) => Array.from({ length: cols * rows }, (_, n) => R(x + (n % cols) * 9, y + Math.floor(n / cols) * 12, 5, 7, fill)).join("");

export const buildings = [
  {
    sign: "INTERIOR STUDIO", color: "#3b2359", top: 70,
    emblem: L("M0-22V-8M-8 20H8M0 6V20", gold, 3) + P("M-9-10H9L17 7H-17Z", gold),
    inside: R(0, 0, 184, 100, "#7fa39a", 'opacity=".55"') + R(0, 100, 184, 24, "#c98a5c")
      + R(52, 14, 34, 28, white) + P("M55 39l10-14 7 8 5-5 6 11z", teal) + R(94, 14, 24, 28, white) + C(106, 28, 7, rose)
      + R(36, 64, 104, 32, rose, 'rx="9"') + R(28, 76, 18, 34, "#8c2f58", 'rx="8"') + R(130, 76, 18, 34, "#8c2f58", 'rx="8"') + R(42, 88, 92, 20, "#c2557f", 'rx="5"')
      + R(50, 68, 22, 20, gold, 'rx="4" transform="rotate(-8 61 78)"') + R(104, 68, 22, 20, teal, 'rx="4" transform="rotate(8 115 78)"') + L("M36 110v8M140 110v8", plum, 4)
      + L("M166 46V118M156 119H176", plum, 3) + P("M156 24H176L183 47H149Z", white) + L("M14 90V60", plum, 2.5) + P("M14 74C0 66 0 48 8 40C16 50 18 62 14 74ZM14 74C26 68 28 56 25 48C16 54 13 64 14 74Z", "#2f6b52") + P("M4 92H24L21 118H7Z", white),
  },
  {
    sign: "PROPERTIES", color: "#5a2a5a", top: 44,
    emblem: P("M-20 0L0-19L20 0H14V18H-14V0Z", gold) + R(-5, 5, 10, 13, "#5a2a5a") + R(8, -17, 5, 9, gold),
    inside: R(0, 0, 184, 100, "#cfe0e6", 'opacity=".8"') + R(0, 100, 184, 24, "#a9b9bd") + P("M0 100L184 100L184 104L0 104Z", "#6f9a72")
      + R(14, 20, 40, 82, "#3d4f8a") + cells(20, 27, 4, 6, gold) + R(58, 42, 34, 60, "#6b7fb8") + cells(63, 49, 3, 4, white)
      + R(106, 62, 58, 40, white) + P("M98 64L135 34L172 64Z", rose) + R(148, 38, 9, 18, "#8c2f58") + R(128, 78, 15, 24, plum) + R(111, 71, 12, 12, "#7fc0cc") + R(148, 71, 12, 12, "#7fc0cc")
      + C(98, 92, 9, "#4f8a5c") + L("M98 92V104M174 92V104", wood, 3) + C(174, 90, 8, "#4f8a5c")
      + R(62, 106, 60, 16, rose, 'rx="3"') + `<text x="92" y="118" text-anchor="middle" font-family="Outfit, sans-serif" font-size="11" font-weight="700" letter-spacing="1" fill="#fff">FOR SALE</text>`,
  },
  {
    sign: "DENTAL &amp; SKIN", color: "#2f2458", top: 24,
    emblem: P(tooth, gold),
    inside: R(0, 0, 184, 100, "#bfe3e4") + R(0, 100, 184, 24, "#86b9bd")
      + R(12, 12, 46, 50, white, 'rx="4"') + `<g transform="translate(35 37)">${P(tooth, "#5aa9b3")}</g>`
      + L("M112 0V14L140 26", plum, 3.5) + P("M130 20L152 30L146 40L126 31Z", white) + P("M128 32L147 41L120 78L92 66Z", "#fff6cf", 'opacity=".6"')
      + L("M52 86H98L128 54", teal, 15) + L("M127 55L134 47", "#1f5c66", 13) + L("M52 86L38 98", teal, 11) + L("M84 94V114M66 117H104", plum, 6) + L("M74 76H98", white, 4)
      + L("M160 78V118M150 118H170", plum, 3) + R(142, 72, 36, 6, white, 'rx="2"') + L("M150 71V60M158 71V56M166 71V62", plum, 2.5),
  },
  {
    sign: "SPA &amp; SALON", color: "#6a3052", top: 44,
    emblem: P(lotus, gold, 'transform="translate(0 2)"'),
    inside: R(0, 0, 184, 100, "#f3c3b6") + R(0, 100, 184, 24, "#b9785f")
      + C(66, 42, 36, wood) + C(66, 42, 32, "#e6f3f4") + L("M48 50L72 24M58 58L84 32", white, 4) + Array.from({ length: 9 }, (_, n) => C(66 + 40 * Math.cos((n * Math.PI) / 8 + Math.PI), 42 + 40 * Math.sin((n * Math.PI) / 8 + Math.PI), 3.5, "#fff3c4")).join("")
      + R(18, 82, 94, 6, wood) + R(26, 70, 7, 12, teal) + R(36, 66, 8, 16, white) + R(94, 72, 12, 10, gold)
      + R(48, 58, 38, 40, "#7a2850", 'rx="10"') + R(40, 88, 54, 13, rose, 'rx="6"') + L("M67 101V116M52 118H82", plum, 5)
      + R(124, 44, 50, 4, wood) + R(124, 78, 50, 4, wood) + R(128, 34, 20, 10, white, 'rx="5"') + R(128, 25, 20, 9, rose, 'rx="4.5"') + R(154, 28, 12, 16, "#7a2850") + P("M160 13Q165 21 160 27Q155 21 160 13Z", "#ff9a45")
      + `<g transform="translate(149 64) scale(.62)">${P(lotus, rose)}</g>` + R(126, 82, 46, 36, "#8f553c") + L("M126 100H172", wood, 2),
  },
  {
    sign: "HOME CLEANING", color: "#34205a", top: 70,
    emblem: P("M-9-2H7V20H-9ZM-6-9H4V-2H-6ZM-11-18H8V-9H-3L-11-11Z", gold) + star(15, -13, 7, gold) + star(18, 6, 5, gold),
    inside: R(0, 0, 184, 100, "#bcdcf0") + R(0, 100, 184, 24, "#8fb4cf")
      + star(28, 24, 13, white) + star(92, 20, 10, white) + star(150, 34, 12, white) + star(64, 46, 7, white)
      + L("M44 8L62 92", wood, 5) + P("M52 88L72 84L82 118Q62 124 44 118Z", white) + L("M58 92L54 116M64 91L66 118M69 88L76 116", "#c9b6d8", 2)
      + L("M92 84Q110 46 128 84", plum, 2.5) + P("M90 84H130L124 119H96Z", teal) + C(98, 82, 8, white) + C(110, 78, 10, white) + C(122, 82, 8, white)
      + P("M146 80H168V119H146ZM151 68H163V80H151ZM144 56H168V68H155L144 65Z", rose) + R(146, 92, 22, 14, white) + L("M136 56L130 53M136 61H129M136 66L130 69", white, 2.5)
      + P("M14 84H28L32 119H10Z", gold) + R(16, 74, 10, 10, plum) + R(11, 96, 20, 10, white),
  },
];

/** Extra window scene for a card on the home page that has no shop on the avenue. */
const drawingBoard = R(0, 0, 184, 100, "#27477c") + R(0, 100, 184, 24, "#c98a5c")
  + L("M0 20H184M0 40H184M0 60H184M0 80H184M23 0V100M46 0V100M69 0V100M92 0V100M115 0V100M138 0V100M161 0V100", "#3b5f99", 1)
  + L("M40 84V40H84V22H132V84ZM84 40V84M84 54H132M52 84V62H68V84M96 40H118", white, 2.5) + L("M40 92H132M40 89V95M132 89V95", gold, 2)
  + P("M146 118L176 118L176 70Z", gold) + P("M160 111L169 111L169 96Z", "#c98a5c") + L("M14 116L58 104", rose, 6) + L("M58 104L65 102", plum, 4)
  + R(80, 104, 44, 14, white, 'rx="3"') + L("M88 111H116", "#c9b6d8", 2);

export const scenes: Record<string, string> = {
  "Interior studio": buildings[0].inside,
  "Property": buildings[1].inside,
  "Dental and skin": buildings[2].inside,
  "Salon and spa": buildings[3].inside,
  "Home cleaning": buildings[4].inside,
  "Architect": drawingBoard,
};
