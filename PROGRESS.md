# Vértice Imóveis 2.0 · Progresso

**Estado atual.** Fases 1 a 8 concluídas no checkout local em 8 de dezembro de 2026.

## Fase 1 — Auditoria e planejamento

**8 de dezembro de 2026 · Base `main` em `f46859f`.** Auditoria do código e do build local de produção com o catálogo demonstrativo. Alteração desta fase restrita a este registro. A Fase 2 aguarda autorização. [Revisão auditada](https://github.com/Razera44/Projeto-imobiliaria/tree/f46859fbc3d4f8d72c70225933f823e23188dcc0)

### Base reutilizável

- **Arquitetura.** React 19, TypeScript e Vite. `App.tsx` concentra as rotas e divide o carregamento das páginas. O React Query reutiliza o catálogo validado por Zod e o Zustand persiste favoritos e comparação. O catálogo local tem 18 imóveis, seis destaques e duas finalidades.
- **Interface.** `style.css` já usa a paleta creme, verde e grafite, títulos Cormorant Garamond, interface Inter, escalas com `clamp()` e breakpoints próprios. Consolidar a escala de espaçamentos e estados dos controles nas classes existentes. Reutilizar `Layout`, `Card`, `Picture`, `Dialog`, `Loading`, `Empty` e `Failure`.
- **Infraestrutura.** Reutilizar `search`, `Filters`, Embla, Leaflet, GSAP, ScrollTrigger e Lenis. Manter o repositório de leads e o esquema Zod. O formulário valida os dados localmente e informa que o envio é simulado.

### Jornada observada

| Etapa | Estado e oportunidade | Captura local |
| --- | --- | --- |
| 1. Início e menu | Hierarquia editorial e CTA claros. No celular, a busca aparece abaixo da chamada, com filtros avançados em um botão só com ícone. | `rotas/00-390.jpg`, `fluxos/01-menu.png` |
| 2. Busca e catálogo | Finalidade, localização e tipo levam a resultados filtrados. O catálogo mantém grade, lista, mapa, paginação e chips na URL. A busca avançada tem um caso de validação pendente. | `fluxos/02-busca.png`, `rotas/01-390.jpg`, `fluxos/03-filtros.png` |
| 3. Ficha e galeria | Galeria, informações e CTA de visita têm hierarquia clara. A barra móvel mantém preço e visita disponíveis. Há ajustes de foco e movimento reduzido. | `rotas/12-390.jpg`, `fluxos/04-galeria.png`, `fluxos/05-visita.png` |
| 4. Favoritos e comparação | Persistência e limite de três imóveis verificados. Com três imóveis a 390 px, a tabela tem 483 px de conteúdo em 351 px de área rolável e a página mantém 390 px. Dar uma indicação visível de rolagem e sinalizar diferenças além da cor. | `fluxos/06-comparacao.png` |

Capturas e relatórios da execução em `/workspace/work/auditoria/`.

### Achados priorizados

| Prioridade | Evidência | Fase |
| --- | --- | --- |
| Alta | `HeroSearch.tsx` aceita preço máximo `-1` no diálogo e envia `/comprar?max=-1`. Em `Catalog.tsx` e `domain/search.ts`, `?max=abc` esvazia os resultados e `?vista=invalida` mostra a grade com zero controles de visualização ativos. | 3 e 4 |
| Alta | Ao abrir uma ficha com Enter a partir do catálogo, o foco foi para o `body`. O retorno restaurou o scroll de 1.884 px no caso testado. Definir foco no conteúdo da rota e preservar o retorno dos diálogos e a posição no histórico. | 7 |
| Alta | Com movimento reduzido ativo, a faixa Embla continuou se deslocando após 120 ms. `Gallery.tsx` também usa WebP de largura fixa na foto principal e carrega miniaturas de 640 px. Reutilizar fontes responsivas e conferir navegação imediata em movimento reduzido. | 5 e 6 |
| Média | Ao atrasar a imagem seguinte, `Home.tsx` desmontou a anterior antes de a nova carregar. `Motion.tsx` também vincula o parallax ao nó do hero, que é recriado na troca. Manter a foto anterior até a próxima decodificar e vincular a animação ao ciclo do componente. | 3 e 6 |
| Média | Os cards têm função de venda ou locação, localização e preço. A tipologia existe no catálogo e pode entrar na hierarquia do card. O catálogo anuncia zero resultados enquanto a consulta está pendente. | 4 |
| Média | `scripts/seo.mjs` procura a descrição em uma única linha, enquanto `index.html` usa uma tag multilinha. O HTML de `/imoveis` sai com a descrição genérica, e o cliente escreve outra descrição. Unificar a geração e validar o HTML com e sem JavaScript. | 7 |

### Linha de base

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` e `npm run lint` | Passaram |
| `npm test` | 10 de 10 testes passaram |
| `npm run build` | Passou e pré-renderizou 29 rotas. Rollup emitiu avisos de anotação em Zod. |
| `npm run e2e` | 28 de 28 cenários em desenvolvimento e 28 de 28 no build de produção |
| `npm run review` e `scripts/check-release.mjs` | 30 rotas em nove larguras, incluindo as sete do briefing, com zero overflow horizontal de página. 29 rotas e 76 destinos internos responderam como esperado. A rota ausente retornou HTTP 404. |
| Axe em Chromium | Zero violações nos 13 modelos analisados pelo script e nos cinco diálogos amostrados a 390 px. A verificação completa com leitor de tela permanece pendente. |
| Lighthouse móvel local · Home | Desempenho 99, acessibilidade 100, boas práticas 100, SEO 69. LCP 2,0 s, CLS 0,019 e TBT 60 ms. A demonstração bloqueia indexação por configuração. INP e Core Web Vitals no percentil 75 dependem de dados de campo. |

Bundle inicial de 129,47 kB gzip. Motion e mapa têm chunks separados de 51,60 e 93,63 kB gzip. O build local sem domínio configurado gera sitemap vazio e `Disallow: /`. Indexar requer domínio e catálogo públicos aprovados para publicação. O README atual está vazio.

### Plano por fase

| Fase | Alteração proposta | Verificação |
| --- | --- | --- |
| 2. Design system | Consolidar escala, tokens e estados em `style.css`, com ajustes pontuais em `UI.tsx` e `Layout.tsx`. Preservar identidade, fontes e componentes. | Contraste, foco, alvos de toque e capturas a 320, 390 e 1440 px. |
| 3. Homepage | Refinar composição, CTA e hierarquia da busca. Validar preço, exibir filtros aplicados e manter foto visível durante a troca. | Busca de compra e locação, teclado e troca de imagem sob latência. |
| 4. Catálogo | Refinar cards, painel, chips e estados. Normalizar filtros e visualização da URL preservando links válidos, ordenação, paginação e mapa. | Aplicação e limpeza, URL inválida, voltar, lista, mapa e favoritos. |
| 5. Detalhes | Refinar galeria existente e atributos do imóvel. Otimizar imagens e CTAs móveis. Melhorar feedback e foco nos formulários com o repositório atual. | Teclado, toque, lightbox, barra móvel, compartilhamento e visita demonstrativa. |
| 6. Motion | Integrar a timeline de entrada do hero e os reveals na infraestrutura atual. Validar cleanup, troca de rota e preferência de movimento. | StrictMode, navegação repetida, troca de destaque e movimento reduzido. |
| 7. Qualidade | Corrigir foco entre rotas e legibilidade da comparação móvel. Alinhar metadata e pré-renderização. Medir antes de ajustar mídia, fontes ou chunks. | Teclado, axe, Lighthouse, HTML estático, canonical, sitemap e robots. |
| 8. Validação | Rodar as cinco rotinas do briefing e revisar os fluxos críticos em todas as larguras pedidas. | Resultados reproduzíveis, comparação com a linha de base e pendências de campo. |

## Fase 2 — Design system

**8 de dezembro de 2026 · Implementação e validação concluídas.** A Fase 3 aguarda autorização.

- `src/style.css` reúne a escala tipográfica e os tokens de espaçamento, borda, foco e tamanho mínimo. Botões principais, favoritos, alternadores do catálogo e fechamento de diálogos usam alvos de 44 px. O foco usa cores distintas em superfícies claras e escuras.
- `src/components/Layout.tsx` identifica a página ativa no cabeçalho e no menu móvel, com sublinhado e `aria-current`. `src/components/UI.tsx` associa o nome acessível dos diálogos ao título visível. As alterações reutilizam os componentes e as dependências do projeto.
- Typecheck, lint e build passaram. A compilação gerou 29 rotas. Vitest passou em 10 de 10 testes e Playwright em 28 de 28 cenários contra o build de produção.
- A revisão automatizada cobriu 30 rotas em nove larguras, com zero overflow horizontal de página. O axe registrou zero violações nos 13 modelos da revisão e nos diálogos de menu, filtros e visita testados a 390 px.
- As capturas de início, catálogo e ficha a 320, 390 e 1.440 px confirmaram o layout, os alvos amostrados e o foco visível. A borda dos campos atingiu contraste de 3,64:1 sobre o creme e 3,90:1 sobre o branco. O retorno de foco após Escape passou nos diálogos testados.
- O CSS inicial ficou em 8,06 kB gzip e o JavaScript inicial em 129,53 kB gzip. Os avisos de anotação do Zod reapareceram no build.
- Na home, a opção “Todas as cidades” aparece truncada a 320 px. A revisão da busca em telas estreitas entra na Fase 3.

Evidências locais em `/workspace/work/fase-2/`, com 12 capturas em `capturas/` e o resultado da varredura em `revisao/review.json`.

## Fase 3 — Homepage

- O hero usa CTA de maior contraste, setas de 44 px e anúncio do destaque ativo. A foto anterior fica visível até a próxima AVIF/WebP decodificar. Falhas mantêm a foto e o texto atuais com mensagem de erro.
- A busca exibe os campos em largura integral no celular. O diálogo valida o preço, aplica apenas alterações confirmadas e apresenta bairro e teto aplicados junto à busca, com opção de limpeza. Comprar e alugar continuam usando as rotas e os parâmetros existentes.
- Typecheck, lint, build e 10 testes unitários passaram. Os 28 cenários anteriores passaram no build e o novo cenário de busca avançada passou na reexecução após ajustar a seleção do botão no teste. O teste de destaque cobre atraso de imagem.
- Nove larguras verificadas, incluindo 320 px, com o texto de cidade inteiro e os botões amostrados com pelo menos 44 px. O axe encontrou zero violações no diálogo amostrado. Capturas em `/workspace/work/fase-3/`.

A implementação segue por fase, com verificações e registro antes de avançar.

## Fase 4 — Catálogo

- O catálogo corrige valores inválidos da URL, limita a paginação ao conjunto encontrado e mantém ordenação e visualização ao limpar filtros. O contador anuncia resultados após a consulta.
- Os cards exibem a tipologia junto à localização. O painel permite limpar a seleção antes de aplicar e os controles de filtros ativos têm nomes acessíveis para remoção.
- Lint, build com TypeScript e 10 testes unitários passaram. Os 30 cenários Playwright passaram em produção. Grade e lista sem overflow a 320, 390 e 1.440 px, com axe sem violações no painel amostrado. Capturas em `/workspace/work/fase-4/`.


## Fases 5 a 8 — Detalhes, motion, qualidade e validação

- A galeria usa AVIF responsivo com fallback WebP. A troca de fotos via teclado, miniaturas e gesto de arrastar funciona no lightbox. Com movimento reduzido, a troca por teclado é imediata. A barra móvel mantém o acesso à consulta quando a visita está indisponível e reserva espaço para a área segura.
- A sequência de entrada do hero reutiliza GSAP e o mesmo ticker do Lenis no desktop. O carregamento continua sob demanda. Os efeitos da home são limpos ao trocar de rota, e o ticker é removido quando a preferência de movimento muda. A navegação por teclado foca o conteúdo da nova rota e restaura o scroll ao voltar.
- Os formulários mantêm o repositório demonstrativo e o Zod. O resultado recebe foco após o envio simulado. A comparação móvel tem indicação de rolagem e marca as diferenças com texto.
- A geração estática e o navegador compartilham título, descrição, Open Graph, canonical, robots e Schema.org. A ficha preserva o HTML de produção durante a hidratação. A home carrega a variante da foto escolhida após o navegador ler o viewport.
- A fotografia inicial da Casa do Bosque usa o AVIF de 640 px a 390 px em DPR 1, com 21,9 kB. A foto fixa WebP de 1.200 px usada anteriormente tinha 184,6 kB. O bundle inicial final tem 130,95 kB gzip de JavaScript e 8,28 kB gzip de CSS.

### Validação final

- `npm run typecheck`, `npm run lint`, `npm test` com 10 testes, `npm run build` e `npm run e2e` com 31 cenários passaram. Playwright executou contra a compilação de produção. O build gerou 29 rotas e manteve os avisos de anotação do Zod.
- `npm run review` avaliou 30 rotas em nove larguras, de 320 a 1.920 px, com zero overflow horizontal de página. O axe encontrou zero violações nos 13 modelos amostrados e em cinco estados interativos adicionais. O release verificou 62 destinos internos e HTTP 404 para uma rota inexistente.
- Sete rotas tiveram os metadados conferidos com e sem JavaScript em build com domínio de teste. O sitemap retornou 27 URLs indexáveis nessa configuração, com favoritos e comparação fora do índice. O build final usa a configuração demonstrativa.
- O teste de atraso do JavaScript confirmou que a ficha mantém título, foto e elementos do HTML inicial durante a hidratação. A alternância dinâmica da preferência de movimento, o gesto touch e o retorno de foco também passaram em Chromium.

| Lighthouse móvel local | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 99 | 100 | 100 | 69 | 2,1 s | 0,007 |
| Casa do Bosque | 99 | 100 | 100 | 69 | 2,0 s | 0,005 |

Na ficha, antes de preservar o HTML durante a hidratação, a mesma rodada registrou LCP de 3,0 s e CLS de 1,087. Na home, a medição final registrou uma única variante da imagem principal e o CLS passou de 0,019 na auditoria para 0,007. A nota de SEO reflete o bloqueio de indexação da demonstração. INP de campo, percentil 75 de usuários reais e avaliação completa com leitor de tela seguem pendentes.

### Arquivos da implementação

- Páginas e entrega estática em `src/pages/{Home,Catalog,Detail,Comparison}.tsx`, `src/{App,main,prerender}.tsx` e `scripts/seo.mjs`.
- Componentes em `src/components/{UI,Layout,HeroSearch,Filters,Gallery,LeadForm,DeferredMotion,Motion,RouteScroll,Metadata}.tsx`. Busca e metadados em `src/domain/{search,metadata}.ts`. Estilos em `src/style.css`.
- Cobertura de regressão em `tests/{flows,extended}.spec.ts`. As capturas e relatórios finais de Lighthouse, revisão e release estão em `/workspace/work/final/`.
