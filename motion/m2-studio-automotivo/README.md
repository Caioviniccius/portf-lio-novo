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
docs/styleframes      styleframes aprovados/para aprovação
scripts/              styleframes.sh, contact_sheet.py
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

Render final (depois da aprovação): composição mestre 1080×1920 → `--scale=2` para 2160×3840.
