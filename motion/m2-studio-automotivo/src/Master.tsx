import { AbsoluteFill, Audio, Series, staticFile } from "remotion";
import { S01Hook, S01_DUR } from "./scenes/S01Hook";
import { S02Reveal, S02_DUR } from "./scenes/S02Reveal";
import { S03Water, S03_DUR } from "./scenes/S03Water";
import { S04Layers, S04_DUR } from "./scenes/S04Layers";
import { S05Complete, S05_DUR } from "./scenes/S05Complete";
import { S06Position, S06_DUR } from "./scenes/S06Position";
import { S07End, S07_DUR } from "./scenes/S07End";
import { C } from "./config/brand";

export const MASTER_DUR = S01_DUR + S02_DUR + S03_DUR + S04_DUR + S05_DUR + S06_DUR + S07_DUR; // 2100 = 35 s

export const S05_ASSETS = [
  "higgsfield/interior_clean.jpg",
  "higgsfield/seat_leather_macro.jpg",
  "higgsfield/engine_bay_clean.jpg",
  "higgsfield/headlight_macro.jpg",
];

export type MasterProps = { audio: boolean; audioSrc: string };

export const Master: React.FC<MasterProps> = ({ audio, audioSrc }) => (
  <AbsoluteFill style={{ backgroundColor: C.ink }}>
    <Series>
      <Series.Sequence durationInFrames={S01_DUR} name="01 Gancho"><S01Hook /></Series.Sequence>
      <Series.Sequence durationInFrames={S02_DUR} name="02 Apresentação"><S02Reveal carSrc="higgsfield/car_hero_profile_cut.png" /></Series.Sequence>
      <Series.Sequence durationInFrames={S03_DUR} name="03 Limpeza"><S03Water /></Series.Sequence>
      <Series.Sequence durationInFrames={S04_DUR} name="04 Brilho e proteção"><S04Layers /></Series.Sequence>
      <Series.Sequence durationInFrames={S05_DUR} name="05 Cuidado completo"><S05Complete assets={S05_ASSETS} /></Series.Sequence>
      <Series.Sequence durationInFrames={S06_DUR} name="06 Posicionamento"><S06Position /></Series.Sequence>
      <Series.Sequence durationInFrames={S07_DUR} name="07 Encerramento"><S07End /></Series.Sequence>
    </Series>
    {audio ? <Audio src={staticFile(audioSrc)} /> : null}
  </AbsoluteFill>
);
