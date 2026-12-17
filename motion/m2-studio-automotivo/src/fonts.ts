import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const manrope = [300, 400, 500, 600, 700, 800].map((w) =>
  loadFont({ family: "Manrope", url: staticFile(`fonts/manrope-latin-${w}-normal.woff2`), weight: String(w) }),
);
const inter = [400, 500, 600].map((w) =>
  loadFont({ family: "Inter", url: staticFile(`fonts/inter-latin-${w}-normal.woff2`), weight: String(w) }),
);
export const fontsReady = Promise.all([...manrope, ...inter]);
