# M2 Studio Automotivo — Premium Motion Design
## Etapas 1–3: análise, direção de arte e styleframes (para aprovação)

---

## 1. Análise dos arquivos

### 1.1 Vídeos originais da M2 (só para entender a empresa — nada deles entra no vídeo)

| O que vi | O que isso diz sobre a marca |
|---|---|
| Fachada de concreto aparente com a logo em letras-caixa douradas | A marca quer parecer "estúdio", não "lava-jato". |
| **Teto de luminárias LED em colmeia de hexágonos** sobre o box | É o elemento visual mais forte e mais próprio do espaço. Vou usar o hexágono como **motivo gráfico da campanha**. |
| Piso em placas preto/grafite com faixas amarelas demarcando o box | Preto + amarelo/dourado é a paleta real do lugar, igual à da logo. |
| Prateleira de produtos, máquina de polir, polimento de farol, aplicação em vidro | Serviços técnicos, mão de obra cuidadosa. |
| Equipe de polo preta com detalhe amarelo | Uniforme e identidade bem definidos. |
| Handle visto no vídeo: **@M2.STUDIOAUTOMOTIVO** | Confere com o briefing. |

**Posicionamento que eu leio:** estética automotiva **técnica e premium numa cidade do interior**. O vídeo precisa subir a percepção de valor ("não é lavagem, é cuidado técnico") sem prometer o que não está comprovado.

### 1.2 Vídeos de referência de motion (padrão de qualidade, não para copiar)

Fiz pranchas de frames (1 a cada 1–3 s) e detecção de cortes dos 3 vídeos. O que eles têm em comum:

1. **Quase não há cortes secos.** Detectei ~8–10 mudanças bruscas em 30–40 s. O resto é **transformação contínua**: a palavra vira um botão, o botão vira uma tela, a tela vira um ícone.
2. **Tipografia como protagonista e guiada pela narração.** As palavras entram uma a uma, com **desfoque direcional, escala e linhas de base deslocadas**, e assentam numa frase limpa. Alternam pesos (leve × extra-negrito) e destacam 1 palavra por frase com cor.
3. **Alternância claro/escuro** em blocos de 3–6 s (branco → gradiente → preto) para dar ritmo.
4. **Objetos 3D brilhantes de vidro e metal** (pílulas, moedas, cartões) com reflexos, profundidade de campo e motion blur.
5. **Uma luz ambiente "assinatura"**: gradientes de malha em movimento (roxo num, âmbar/ouro no outro).
6. **Microinterações de interface** (cursor, botões, notificações) que dão sensação de produto tecnológico.
7. **Câmera virtual sempre em movimento lento** (push-in, órbita), nunca parada.
8. **Áudio:** mixagem forte (média ≈ −15 dB, pico 0 dB), narração na frente, cliques e impactos sincronizados com cada entrada.

### 1.3 Como adapto isso ao universo automotivo (sem copiar)

| Linguagem das referências | Tradução para a M2 |
|---|---|
| Gradiente de malha como luz ambiente | **"Passe de polimento"**: uma faixa de luz especular diagonal, como o reflexo correndo sobre uma pintura recém-polida. É a transição assinatura do vídeo. |
| Ícones/pílulas de vidro genéricos | **Medalhões 3D** (vidro fosco + aro de ouro + glifo metálico: gota, brilho, escudo) e o **hexágono do teto do estúdio** como forma da interface. |
| Interface de app/SaaS | **Interface de configurador automotivo**: visor circular (como uma lente), anel seletor com marcações de painel. |
| Cursor clicando | Sem cursor. Quem "aciona" a mudança é a luz, a gota e o polimento. |
| Cartões flutuantes | **Vista explodida das camadas da pintura** (chapa, primer, cor, verniz, vitrificação). |

---

## 2. Direção de arte

**Conceito:** *"Seu veículo merece outro nível de cuidado."* Tudo na peça é uma **superfície sendo tratada**: a tela começa "comum" (branco chapado, pergunta), é atravessada por luz e passa a ser um ambiente de showroom (preto profundo, reflexos controlados, ouro pontual).

**Paleta** (centralizada em `src/config/brand.ts`)
- Preto profundo `#0A0A0A` (base de 70% do vídeo)
- Dourado metálico `#D4AF37`, só como gradiente `#8A6A1E → #D4AF37 → #F2DC93`, usado em **uma palavra ou um elemento por tela**
- Prata `#C0C0C0` (textos secundários, metais)
- Branco sofisticado `#F5F5F7` (cenas claras 01 e 06)

**Tipografia** (licença OFL, uso comercial livre, arquivos locais em `public/fonts`)
- **Manrope**: títulos. Contraste de pesos 300 × 800 e tracking negativo (−0,045 em).
- **Inter**: microtipografia em caixa-alta espaçada (rótulos, contadores).

**Materiais (PBR, Three.js):** pintura preta com verniz (clearcoat), água com refração real (IOR 1,333), vidro fosco, ouro metálico, chapa escovada, vitrificação com leve iridescência. Os reflexos vêm de um **ambiente de estúdio procedural**: softboxes em tiras + **teto de hexágonos**, o mesmo do estúdio real. Por isso o hexágono aparece refletido na gota e na pintura.

**Linguagem de animação**
- Entradas: *expo-out* (0,16, 1, 0,3, 1), palavras com desfoque de 22 px → 0, deslocamento de 0,55 em e compressão de tracking. Intervalo de 6–8 frames a 60 fps.
- Câmera: *ease-in-out* lento e contínuo, push-in e órbita em todas as cenas 3D.
- Transições: só por transformação (expansão circular, gota que cai, íris que nasce do nó, passe de polimento). Nenhum corte seco entre cenas.
- Acabamento: granulação animada (7%), vinheta, glow só em linhas finas.

**Ritmo:** claro (0–2,2 s) → escuro (2,2–25 s) → claro (25–27,5 s) → escuro (27,5–35 s).

---

## 3. Storyboard v2 (60 fps)

| # | Tempo | O que acontece | Styleframe |
|---|---|---|---|
| 01 | 0–4 s | Fundo claro. "Seu veículo merece" palavra a palavra; **"apenas"** entra em ouro, com zoom e brilho correndo; "uma lavagem?". A partir de "apenas" o preto se expande num círculo com borda de luz (**impacto sonoro em 2,4 s**), e aparece "Merece / muito / **mais.**" com a colmeia acendendo ao fundo. | SF01, SF02 + prévia animada |
| 02 | 4–8 s | Um traço de ouro desenha o perfil do carro; uma varredura de luz revela o **carro fotorrealista** (Higgsfield). Três medalhões 3D (gota/Cuidado, brilho/Brilho, escudo/Proteção) **orbitam o carro em anel inclinado**: passam por trás e pela frente dele, com rótulos presos a cada um. | SF03 (com marcador no lugar do carro) |
| 03 | 8–13 s | O medalhão-gota vira uma **gota real** que cai em macro sobre uma pintura **suja**. No impacto, a frente de limpeza atravessa a superfície: poeira e manchas dão lugar ao verniz espelhado e surgem microgotas (efeito hidrofóbico). "Lavagem rotativa", "Limpeza premium", "Carros P, M e G · Motos", "Cada detalhe **importa.**" | SF04 |
| 04 | 13–19 s | Vista explodida das 5 camadas da pintura, com rótulos presos em 3D. As camadas se fundem numa placa espelhada e um passe de polimento atravessa a tela. "**Brilho** que impressiona." / "Proteção que faz a diferença." | SF05, SF06 |
| 05 | 19–25 s | Interface própria: visor circular + anel com 4 nós hexagonais. Cada categoria entra por uma **íris que nasce do seu nó**: Higienização interna, Hidratação de couro, Motor e chassi, Faróis. | SF07 (com marcador no visor) |
| 06 | 25–29 s | Fundo claro, só tipografia: "Não é apenas estética." recua e dá lugar a "É **valorização.**". O passe de polimento vira a tela para o preto: "Outro nível / **de cuidado.**" | SF08, SF09 |
| 07 | 29–35 s | Linhas de ouro convergem e traçam um hexágono; a **logo original** é revelada por uma máscara de luz, sem nenhuma alteração. CTA dourado "Agende seu horário" + WhatsApp, Instagram e cidade, parados e legíveis nos 3 s finais, dentro da área segura do Reels. | SF10 |

---

## 4. Narração (proposta revisada, para sua aprovação antes de gerar)

Mudei pouco: cortei a repetição do nome da marca (que já aparece na tela) e coloquei a cidade no fecho.

| Tempo | Texto | Direção |
|---|---|---|
| 0,3 s | Seu veículo merece *apenas* uma lavagem? | Pergunta curta, ênfase leve em "apenas", final sem subir demais. |
| 2,6 s | Ele merece muito mais. | Seguro, mais grave; pausa de 0,4 s depois. |
| 4,5 s | Cuidado em cada detalhe. | Calmo. |
| 8,5 s | Da limpeza premium ao polimento técnico. | Ritmo constante. |
| 11,5 s | Da higienização à vitrificação. | |
| 14,5 s | Brilho, proteção e valorização. | Três batidas, uma por palavra. |
| 25,2 s | Porque não é apenas estética. | Mais lento. |
| 27,0 s | É outro nível de cuidado. | O ponto alto. Pausa de 0,5 s antes. |
| 30,0 s | M2 Studio Automotivo, em Campo Formoso. Agende seu horário. | Caloroso, convite direto. |

Velocidade ≈ 2,6 palavras/s, com ~15 s de silêncio narrativo para a música e o design sonoro respirarem (as cenas 04–05 ficam quase só com a trilha).

---

## 5. Recursos externos previstos (Etapa 4, detalho depois da aprovação)

**Higgsfield (≈ 6 imagens + 2 vídeos curtos opcionais).** Todas sem texto, sem logos e sem placas, em fundo uniforme para recorte:
1. `car_hero_profile.png`: sedã esportivo preto, perfil lateral puro, fundo preto, estúdio (cena 02)
2. `moto_profile.png`: moto esportiva preta, perfil (cena 03, citação "Motos")
3. `interior_clean.png`: interior/painel limpo em macro (cena 05)
4. `seat_leather_macro.png`: banco de couro preto com costura, macro (cena 05)
5. `engine_bay_clean.png`: cofre do motor limpo (cena 05)
6. `headlight_macro.png`: farol cristalino em macro (cena 05)
7. (opcional) vídeos de 5 s gerados a partir de 4 e 6, com movimento lento de luz, para dar vida dentro do visor

**ElevenLabs:** narração + ~10 efeitos (impacto da expansão, gota, varredura de luz, clique de interface, metal suave, assinatura sonora da marca). A trilha é feita por código, com síntese própria, para garantir a licença comercial.

---

## 6. O que já está implementado

Os styleframes são **frames reais renderizados do projeto Remotion** (React + Three.js), e não maquetes. As cenas já estão animadas (ver `docs/previa/S01_gancho_preview.mp4`). Os únicos marcadores provisórios ficam nos lugares do carro (SF03) e das fotos do visor (SF07), que dependem do Higgsfield.
