# M2 Studio Automotivo — Reel Premium Motion (Remotion)

Vídeo vertical 9:16 · 60 fps · ~35 s · Instagram Reels/Stories.
Direção de arte, análise e storyboard: [`docs/DIRECAO_DE_ARTE.md`](docs/DIRECAO_DE_ARTE.md)

## Estrutura
```
src/
  config/brand.ts     cores, fontes, fps, áreas seguras   ← editar identidade
  config/copy.ts      TODOS os textos e contatos          ← editar textos
  lib/anim.ts         easings e helpers de animação
  lib/project.ts      projeção 3D → tela (rótulos presos a objetos 3D)
  components/         tipografia cinética, vidro, hexágonos, superfícies, ícones
  components/three/   ambiente de estúdio, gota d'água, pintura suja/limpa, medalhões, placas
  scenes/S01…S07      uma cena por arquivo (duração exportada em S0X_DUR)
public/brand          logo original (único recurso anexado usado)
public/fonts          Manrope + Inter (OFL)
public/higgsfield     imagens geradas no Higgsfield (sem texto/logos) usadas nas cenas 02, 03, 05
public/audio/mix.wav  mixagem final (trilha + SFX + narração)
audio/                trilha, SFX e narração separados (stems)
src/Master.tsx        composição mestre M2-Master (S01→S07, 2100 quadros = 35 s)
src/generated/        traços de linha do carro e da moto (gerados por scripts/trace_lines.py)
docs/styleframes      styleframes aprovados/para aprovação
scripts/              styleframes.sh, contact_sheet.py, trace_lines.py, synth_audio.py, mix_audio.py
```

## Comandos
```bash
npm i
npm run dev                                   # Remotion Studio
bash scripts/styleframes.sh 1                 # styleframes 1080×1920 em out/styleframes
npx remotion render S01-Gancho out/s01.mp4    # renderizar uma cena
```
Neste container de nuvem: `export REMOTION_BROWSER=/opt/pw-browsers/chromium` (sem acesso a remotion.media).
As cenas 3D usam WebGL por software (`swangle`); numa máquina com GPU troque para `angle` em `remotion.config.ts`.

Áudio, licenças e troca da narração-guia: [`docs/AUDIO.md`](docs/AUDIO.md)

### Renderização
```bash
# prévia rápida (meia resolução)
npx remotion render M2-Master out/previa.mp4 --scale=0.5
# finais: Instagram 1080×1920 e 4K 2160×3840 (60 fps, H.264 + AAC 320k), em blocos retomáveis
bash scripts/render_final.sh all     # ou: ig | 4k
```
Saída em `out/final/`: `M2_<formato>_sem_voz.mp4` (oficial) e `M2_<formato>_narracao_guia_NAO_COMERCIAL.mp4` (referência).
Composições: `M2-Master` (oficial, sem narração) e `M2-Master-NarracaoGuia` (narração-guia, não comercial).
`remotion.config.ts` fixa `concurrency=1`: com WebGL por software, várias abas corrompem quadros 3D.
