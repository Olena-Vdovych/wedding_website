import { createLucideIcon } from "lucide-react";

// Пара в танці: у lucide такої іконки немає, тому малюємо свою в тому ж форматі (24×24, currentColor).
const solid = { fill: "currentColor" };
export const DancingCouple = createLucideIcon("dancing-couple", [
  ["circle", { cx: "7", cy: "4.5", r: "1.5", ...solid, key: "his-head" }],
  ["circle", { cx: "14", cy: "6", r: "1.5", ...solid, key: "her-head" }],
  ["path", { d: "M7 9.5 13.5 11l7-5", key: "arms" }],
  ["path", { d: "M7 9.5V15l-3 6.5", key: "his-body" }],
  ["path", { d: "m7 15 2 6.5", key: "his-leg" }],
  ["path", { d: "M13.5 11c0 4-.5 7.5-1.5 10.5h9.5c-4-2.5-7-6-8-10.5Z", ...solid, key: "her-dress" }],
]);
