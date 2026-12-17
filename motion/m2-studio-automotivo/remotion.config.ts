/**
 * Remotion CLI config — M2 Studio Automotivo.
 * Note: when using the Node.js APIs this file does not apply; pass options directly.
 */
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Three.js scenes need WebGL in headless Chrome. "swangle" = SwiftShader (CPU), works without a GPU.
// On a machine with a GPU, "angle" is much faster.
Config.setChromiumOpenGlRenderer("swangle");
// This container cannot reach remotion.media; use the preinstalled Chromium.
// Delete this line on a normal machine and Remotion will download its own browser.
if (process.env.REMOTION_BROWSER) Config.setBrowserExecutable(process.env.REMOTION_BROWSER);

// WebGL por software (SwiftShader) + várias abas em paralelo gera quadros corrompidos
// (metade inferior duplicada) nas cenas 3D. Com 1 aba o resultado é limpo e até mais rápido,
// porque o SwiftShader já usa todos os núcleos. Numa máquina com GPU (gl "angle") pode subir.
Config.setConcurrency(1);
