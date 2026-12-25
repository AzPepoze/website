import { EASE } from "lusiajs";
import { defineConfig } from "lusiajs/config";

export default defineConfig({
  outdir: "dist",
  screens: { PHONE: 0, TABLET: 900, DESKTOP: 1000 },
  animate: {
    duration: 400,
    ease: [EASE.STYLE.QUART, EASE.INOUT],
  },
});
