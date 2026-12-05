# Chord Lab

**Site no GitHub Pages:** [Abrir Chord Lab](https://leoportogtr86.github.io/chord-lab-porto/)

Aplicativo web em português para gerar e ouvir progressões, travar acordes, experimentar distribuições de vozes e ritmos e exportar MIDI.

## Estrutura

- `dist/index.html`: interface acessível e responsiva.
- `dist/style.css`: sistema visual escuro com destaque laranja.
- `dist/music.mjs`: harmonia, eventos musicais e codificação MIDI padrão (tipo 0).
- `dist/app.mjs`: controles, Web Audio, histórico local e downloads.

Não há dependências nem etapa de build. A hospedagem serve `dist/`. Os dados ficam apenas no localStorage do navegador. Os timbres de prévia são sintetizados com Web Audio; o arquivo MIDI contém notas e configurações, não áudio.

## Validação

`node --check dist/app.mjs`

`node tests/music.test.mjs`

Testes cobrem harmonia em 12 tonalidades e 5 escalas, acordes travados, voicings e decodificação independente de MIDI em todos os ritmos, durações e timbres.

A validação visual e a audição em navegador não foram executadas no ambiente de criação, pois a capacidade de controle de navegador exigida para preview não estava disponível.

## Acordes livres

Adicionar acorde abre o seletor cromático. Escolher acorde em cada cartão substitui uma posição. Há 32 tipos prontos e um modo personalizado de seleção de notas, com fundamental e baixo opcional. Acordes manuais são travados por padrão; suas notas permanecem ao alterar a tonalidade. Destravar permite sua substituição na geração. O baixo explícito é preservado nas opções de voicing, na prévia e no MIDI. O armazenamento continua compatível com o histórico anterior.

## Como rodar localmente

```bash
python3 -m http.server 8000 --directory dist
```

Abra http://localhost:8000 no navegador.


[Visitar o site publicado](https://chord-lab-porto.leoporto.chatgpt.site)

## Sobre esta cópia

Exportação do código da versão 2 do site. Este repositório não altera nem republica o site hospedado e não inclui credenciais nem dados de produção.
