# Críticas: M2 Studio Automotivo — Reels 32,4 s (9:16)

Notas de 1 a 10: gancho, leitura no celular, movimento, variedade, marca, sincronia.

## Rodada 1
| gancho | leitura | movimento | variedade | marca | sincronia | mín |
|   6    |    5    |     6     |     8     |   8   |     7     |  5  |

Folha de contato e folha "celular" (meia escala) de 54 beats.
1. **Faixa clara no pé da tela** em todas as cenas com vídeo: a sombra de leitura terminava em 82-86 % da altura e o resto ficava sem escurecer, com uma borda reta visível. Corrigido: `shade()` continua no tom final até a borda.
2. **Lista de serviços pequena e apertada**: itens em 48 px, subtítulo em 31 px colado no item seguinte; ilegível na folha do celular. Corrigido: itens 54 px, subtítulo 36 px em linhas próprias, 34 px entre itens, sombra que acompanha a altura da lista.
3. **Quadro 0 errado**: os 5 primeiros quadros do trecho da grade eram do plano anterior do vídeo original (o gancho abria com outra imagem). Varredura de cortes em todos os trechos achou mais dois: flashes vermelhos/azuis no piso e um corte no meio do polimento de farol. Corrigido nos pontos de entrada (ver shotlist).

## Rodada 2
| gancho | leitura | movimento | variedade | marca | sincronia | mín |
|   7    |    8    |     6     |     8     |   8   |     9     |  6  |

Faixas de quadros nos cortes 8, 16, 24, 32 e 40; sfx + mix + `sync.py` (15/20 acentos a menos de 20 ms de um ataque, mediana 4 ms; mix em -14,1 LUFS / -1,2 dBTP).
1. **Letras sobrando por cima da tomada nova**: os textos saíam com atraso por letra e ainda estavam na tela quando a faixa/colmeia já tinha passado ("ÇACÃO" sobre o para-brisa, "SEU CARRO" dentro das células). Corrigido: corte estrutural virou a camada de cima — a cena antiga inteira (vídeo + textos) fica por baixo e a tomada nova entra recortada; os textos não saem mais antes, a faixa os varre.
2. **Faixas douradas quase invisíveis**: eram desenhadas antes da sombra de leitura. Agora vêm por último, com um filete claro no meio; a faixa vertical (32) ficou mais grossa (80 px) e mais lenta (0,75 beat, curva seno), porque o borrão de movimento a apagava.
3. **Bug do Chromium** achado nas faixas: um `drawImage` opaco com recorte girado faz o canvas descartar tudo o que já foi desenhado no quadro (a caixa do recorte cobre a tela), e o lado da cena antiga mostrava um quadro velho. Corrigido desenhando a tomada recortada com alpha 0,998.
Também: assinatura "M2 STUDIO AUTOMOTIVO" no topo desde o quadro 0; contatos do cartão final em 50 px.

## Rodada 3
| gancho | leitura | movimento | variedade | marca | sincronia | mín |
|   8    |    8    |     8     |     8     |   9   |     9     |  8  |

1. **Vídeo "acendia" de repente no beat do corte**: durante a faixa a tomada nova aparecia sem a sombra da cena seguinte, que entrava inteira no quadro do corte. Corrigido: `sceneShade()` é a mesma função para a cena e para a tomada nova dentro do recorte.
2. **Subtítulo da Lavagem Rotativa com "proteção" sozinho na linha**: quebrado por sentido em duas linhas ("Motos e carros P, M e G" / "Com e sem cera de proteção").
3. **Brilho do gancho**: sombra de baixo menos pesada (0,78, começando em 44 %) para o farol e a colmeia de luz aparecerem atrás do texto.

4. **Marca removida borrando a testa na tomada da equipe**: o "@perfil" do vídeo da inauguração passa por cima da cabeça de dois integrantes, e o preenchimento do retângulo inteiro deixava uma faixa lisa no cabelo. Corrigido em `tools/prep_clips.py`: nesse trecho só os traços das letras são apagados (top-hat do brilho, quadro a quadro, unidos com os vizinhos); cabelo e rosto ficam intactos.
5. **Pequeno borrão numa barra de luz** (canto direito do teto de hexágonos, onde ficava o ícone): reenquadrado (zoom 1,20→1,13 ancorado à esquerda), o canto fica fora do quadro.

Restante (não bloqueia): o cartão final fica parado ~4 s com só o reflexo no cromado e a colmeia girando; a placa do carro de cliente aparece legível em dois planos.
