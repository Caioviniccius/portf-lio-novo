# Áudio — M2 Studio Automotivo

## Situação de licença (ler antes de publicar)
| Camada | Origem | Licença |
|---|---|---|
| Trilha musical | `scripts/synth_audio.py`: sintetizada do zero em código (osciladores e ruído, sem amostras) | Obra original do projeto. Sem terceiros, sem restrição |
| Efeitos sonoros (9) | `scripts/synth_audio.py`, idem | Obra original do projeto. Sem restrição |
| **Narração-guia** | ElevenLabs, voz "Cajó" (`gHd1exuPmjC5yOMlzA9t`), modelo `eleven_v4` | **Feita no plano gratuito, que NÃO dá licença comercial.** Por isso a versão oficial sai **sem narração** |

### Versões entregues
- `M2_*_sem_voz.mp4`: **versão oficial**. Trilha + efeitos 100% originais, livre para uso comercial.
- `M2_*_narracao_guia_NAO_COMERCIAL.mp4`: só para referência e aprovação interna. **Não publicar nem impulsionar.** Para ter narração no anúncio, gere a voz numa conta ElevenLabs paga (Starter ou superior) e siga os passos abaixo.

### Trocar a narração-guia pela definitiva
1. Na conta ElevenLabs paga, gere o mesmo texto com a mesma voz (ou outra aprovada):
   > Seu veículo merece... apenas uma lavagem? [pause] Ele merece muito mais. [pause] Cuidado em cada detalhe. [pause] Da limpeza premium ao polimento técnico. Da higienização à vitrificação. [pause] Brilho, proteção e valorização. [long pause] Porque não é apenas estética. [pause] É outro nível de cuidado. [pause] M2 Studio Automotivo, em Campo Formoso. Agende seu horário.
2. Salve o arquivo como `audio/narracao/definitiva.mp3`.
3. Veja as pausas reais com `ffmpeg -i audio/narracao/definitiva.mp3 -af silencedetect=n=-38dB:d=0.06 -f null -`.
4. Ajuste em `scripts/mix_audio.py` a coluna de origem (início e fim) de cada frase na lista `SRC`.
5. Rode `python3 scripts/mix_audio.py voz audio/narracao/definitiva.mp3`. O resultado vai para `public/audio/mix.wav`, que é o áudio da composição `M2-Master-NarracaoGuia`.
6. Para remontar só o áudio sem renderizar o vídeo de novo:
   `ffmpeg -i out/final/Instagram_1080x1920_video.mp4 -i public/audio/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -shortest -movflags +faststart M2_com_voz.mp4`

## Mapa de tempo (segundos no vídeo)
| Cena | Narração | Efeitos |
|---|---|---|
| 01 Gancho 0–4 | 0,10 "Seu veículo merece... apenas uma lavagem?" · 3,25 "Ele merece muito mais." | sopro crescente 0,1–2,4 · impacto 2,2 (expansão) |
| 02 Apresentação 4–8 | 5,55 "Cuidado em cada detalhe." | ar 5,2 (órbita) · brilho 6,0 · ar 7,6 |
| 03 Limpeza 8–13 | 8,55 "Da limpeza premium ao polimento técnico." | gota 8,9 · cliques nas pílulas |
| 04 Brilho/Proteção 13–19 | 14,10 "Brilho, proteção e valorização." | metal 16,2 (fusão das camadas) · polimento 17,1 |
| 05 Cuidado completo 19–25 | 19,75 "Da higienização à vitrificação." | seleção de interface 19,4 / 20,7 / 22,1 / 23,4 |
| 06 Posicionamento 25–29 | 25,15 "Porque não é apenas estética." · 27,45 "É outro nível de cuidado." | varredura 27,5 |
| 07 Encerramento 29–35 | 30,05 "M2 Studio Automotivo, em Campo Formoso." · 33,30 "Agende seu horário." | assinatura sonora 30,0 · cliques nos contatos |

Trilha: 104 BPM, Ré menor (Dm – B♭ – F – C). A bateria para entre 25 e 29,4 s, na virada para o posicionamento, e volta no fechamento. O acorde final resolve em Ré maior.
Mix: normalizada para cerca de −14 LUFS integrados com limitador suave (teto −1 dBFS), padrão Instagram/Reels. Na versão com voz, a trilha baixa ~7 dB sob a narração.
Na versão oficial, sem narração, a mensagem é carregada pelos textos em tela, que já existiam em todas as cenas.

## Comandos
```bash
python3 scripts/synth_audio.py   # regera trilha + SFX em audio/
python3 scripts/mix_audio.py     # versão oficial → public/audio/mix_sem_voz.wav
python3 scripts/mix_audio.py voz # com narração → public/audio/mix.wav
```
Requer Python 3 + numpy + ffmpeg.
