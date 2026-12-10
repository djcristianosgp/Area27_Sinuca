---
name: "Área27 Sinuca"
description: "Identidade visual escura, técnica e de alto contraste inspirada em salões profissionais de sinuca, projetada para operar com leveza em sistemas embarcados ESP8266."
---

## Overview

**Área27 Sinuca** é um sistema embarcado de gestão de partidas e rankings de sinuca que roda localmente em um microcontrolador ESP8266 ESP-01. A interface combina a atmosfera sóbria de salões profissionais de bilhar — feltro verde profundo, madeira escura e latão dourado — com a clareza funcional de painéis analíticos esportivos e interfaces competitivas.

O público-alvo são jogadores, organizadores e espectadores em clubes e salões de sinuca que acessam o sistema via smartphone (uso principal com uma só mão), computador ou televisão. A linguagem visual prioriza **legibilidade imediata**, **alvos táteis amplos**, **hierarquia numérica clara** e **leveza extrema** — sem animações pesadas, sem gradientes excessivos e sem dependências externas obrigatórias em produção.

## Colors

A paleta escura de alto contraste é centrada no verde do feltro profissional (`#20C875`) como cor primária de interação, sobre fundos grafite-esverdeados profundos (`#101412`, `#191F1B`, `#202923`). O dourado (`#E5B94B`) é reservado exclusivamente para campeões, conquistas e pódios. O vermelho (`#E05252`) sinaliza ações destrutivas, derrotas ou alertas críticos.

- **Superfícies:** Camadas tonais discretas substituem sombras pesadas. O fundo principal (`#101412`) sustenta painéis secundários (`#191F1B`) e cartões elevados (`#202923`).
- **Primária e Destaque:** Verde `#20C875` para ações principais e estado ativo; verde escuro `#123D2A` para containers de destaque e indicadores sutis de mesa.
- **Ouro (`gold`):** Uso estrito para 1º lugar, títulos, troféus e recordes no Hall da Fama.
- **Perigo (`error`):** Uso exclusivo para cancelamentos, resets e exclusões irreversíveis.

```yaml
colors:
  primary: "#20C875"
  on-primary: "#00210E"
  primary-container: "#123D2A"
  on-primary-container: "#C2FFD1"
  secondary: "#254F3A"
  on-secondary: "#EEF2EE"
  secondary-container: "#191F1B"
  on-secondary-container: "#929D95"
  gold: "#E5B94B"
  on-gold: "#251A00"
  gold-container: "#3F2E00"
  on-gold-container: "#FFDF99"
  surface: "#101412"
  surface-container-low: "#191F1B"
  surface-container: "#202923"
  surface-container-high: "#263329"
  on-surface: "#F4F7F4"
  on-surface-variant: "#929D95"
  outline: "#3C4A3F"
  outline-variant: "#263329"
  error: "#E05252"
  on-error: "#101412"
  error-text: "#FF8985"
  error-container: "#410005"
  on-error-container: "#FFDAD7"
  silver: "#C4C7C4"
  bronze: "#D0A639"
```

## Typography

A tipografia privilegia legibilidade instantânea à distância (TV) e em telas pequenas sob iluminação de salão. **Hubot Sans** confere presença esportiva aos títulos e placares; **Commissioner** garante leitura limpa em listas, formulários e tabelas; **Red Hat Mono** alinha códigos de partida, ELO, timestamps e endereços IP com `tabular-nums`. Em produção no ESP8266, a pilha degrada naturalmente para fontes nativas do sistema (`system-ui`, `sans-serif`, `ui-monospace`) sem exigir download externo.

```yaml
typography:
  display-lg:
    fontFamily: "Hubot Sans"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Hubot Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Hubot Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Hubot Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Hubot Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Hubot Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Commissioner"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Commissioner"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Commissioner"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Red Hat Mono"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0.5px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

O sistema utiliza uma grade fluida mobile-first baseada em múltiplos de **4px** e ritmo principal de **8px**.
- **Mobile (< 768px):** Coluna única com margens laterais de `16px`, navegação inferior fixa compacta (5 destinos: Início, Partidas, Ranking, Jogadores, Mais) e área útil pensada para operação com o polegar.
- **Desktop (>= 1024px):** Barra lateral compacta fixa à esquerda (`240px`) com os 9 módulos principais e área de conteúdo centralizada até `1200px` com padding de `24px`.
- **TV (1920x1080 / Paisagem):** Layout independente sem navegação, dividido em blocos de alto contraste legíveis a 4 metros de distância.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

A hierarquia visual usa **camadas tonais** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) combinadas com **bordas sutis de baixa opacidade** (`1px solid` em `outline-variant`). Sombras pesadas e efeitos de desfoque (`backdrop-blur`) são evitados para garantir renderização instantânea e baixo consumo de recursos no navegador embarcado.

## Shapes

Cantos arredondados moderados transmitem precisão esportiva sem parecerem genéricos. Botões e inputs usam raio de `10px` (`md`), cartões usam `12px` (`lg`), e pílulas de status ou códigos usam `9999px` (`full`) ou `6px` (`sm`) para badges técnicos.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

As transições são mínimas, secas e funcionais, respeitando as limitações do ESP8266 e `prefers-reduced-motion`. Apenas cor, opacidade e `transform` podem transicionar rapidamente (`120ms`). Não há animações contínuas, brilhos pulsantes ou transições de layout.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Idioma e Tom:** Português do Brasil (pt-BR), direto, esportivo e objetivo. Sem jargões de marketing ou textos longos.
- **Capitalização:** Sentence case em títulos, botões e menus (ex.: "Nova partida", "Encerrar temporada", "Bolas restantes").
- **Terminologia fixa:** Usar sempre **Partida** (não "jogo"), **Jogador** (não "usuário"), **Ranking** (não "classificação"), **Invicto / Capote** conforme o contexto de sinuca, **Temporada** (não "ciclo"), **Código da sala** (não "token").
- **Rótulos de ação:** Verbos claros de resultado ("Iniciar partida", "Confirmar vencedor", "Exportar backup").
- **Números e datas:** ELO e contadores sempre com `tabular-nums`; datas no formato brasileiro (`DD/MM/AAAA HH:mm` ou `10 dez`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
