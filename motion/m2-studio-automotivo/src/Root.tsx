import { Composition, Folder, continueRender, delayRender } from "remotion";
import { FPS, H, W } from "./config/brand";
import { fontsReady } from "./fonts";
import { S01Hook, S01_DUR } from "./scenes/S01Hook";
import { S02Reveal, S02_DUR } from "./scenes/S02Reveal";
import { S03Water, S03_DUR } from "./scenes/S03Water";
import { S04Layers, S04_DUR } from "./scenes/S04Layers";
import { S05Complete, S05_DUR } from "./scenes/S05Complete";
import { S06Position, S06_DUR } from "./scenes/S06Position";
import { S07End, S07_DUR } from "./scenes/S07End";

const h = delayRender("fonts");
fontsReady.then(() => continueRender(h));

export const RemotionRoot: React.FC = () => (
  <Folder name="Cenas">
    <Composition id="S01-Gancho" component={S01Hook} durationInFrames={S01_DUR} fps={FPS} width={W} height={H} />
    <Composition id="S02-Apresentacao" component={S02Reveal} durationInFrames={S02_DUR} fps={FPS} width={W} height={H} defaultProps={{ carSrc: null }} />
    <Composition id="S03-Limpeza" component={S03Water} durationInFrames={S03_DUR} fps={FPS} width={W} height={H} />
    <Composition id="S04-BrilhoProtecao" component={S04Layers} durationInFrames={S04_DUR} fps={FPS} width={W} height={H} />
    <Composition id="S05-CuidadoCompleto" component={S05Complete} durationInFrames={S05_DUR} fps={FPS} width={W} height={H} defaultProps={{ assets: [null, null, null, null] }} />
    <Composition id="S06-Posicionamento" component={S06Position} durationInFrames={S06_DUR} fps={FPS} width={W} height={H} />
    <Composition id="S07-Encerramento" component={S07End} durationInFrames={S07_DUR} fps={FPS} width={W} height={H} />
  </Folder>
);
