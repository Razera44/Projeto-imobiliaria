# VÉRTICE — Negócios Imobiliários

Plataforma demonstrativa em português brasileiro para explorar 18 imóveis fictícios, compor buscas compartilháveis, salvar favoritos e comparar até três opções. As quatro modalidades de formulário simulam o atendimento em memória.

## Instalação e execução

Use Node.js 24 LTS e npm. Na pasta que contém `package.json`, execute:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

A aplicação de desenvolvimento atende em `http://localhost:3000`. Os valores padrão permitem navegar sem conta, chave ou serviço de mapas.

## Build e servidor de produção

```sh
npm run build
npm start
```

O build verifica os tipos, gera os recursos versionados e pré-renderiza as páginas institucionais, os catálogos e as fichas. A página inicial hidrata o HTML com o catálogo validado durante o build. O servidor Node incluído serve `dist/` com gzip, ETags, CSP e status HTTP 404 para caminhos ausentes. A variável `PORT` permite alterar a porta de produção.

## Rotas

| Área | Caminhos |
| --- | --- |
| Descoberta | `/`, `/imoveis`, `/comprar`, `/alugar` |
| Imóvel | `/imoveis/:slug` |
| Seleção pessoal | `/favoritos`, `/comparar` |
| Institucional | `/sobre`, `/contato`, `/anuncie-seu-imovel` |
| Documentos | `/privacidade`, `/termos` |

A busca preserva os filtros na URL. Por exemplo, `/comprar?tipo=Casa&cidade=Barueri`. As opções de lista, mapa, ordenação e paginação também têm representação na URL. Os marcadores agrupam municípios próximos na visão regional e mostram os imóveis da região selecionada em detalhe. O seletor de bairro permite abrir cada grupo mesmo quando vários marcadores estão próximos.

## Configuração

A identidade e os contatos estão em `src/domain/config.ts`. Configure e-mail, WhatsApp internacional com DDI, CRECI e perfil institucional pelas variáveis de `.env.example`. Links e registros aparecem quando seus valores estão preenchidos. As variáveis com prefixo `VITE_` ficam públicas no navegador.

Defina `SITE_URL` com a origem definitiva para gerar o sitemap, canonicals e imagens sociais absolutos. A Vercel fornece uma origem alternativa por variável de ambiente. A demonstração usa `noindex` e bloqueia robôs. Para indexar um acervo real, defina o domínio e `VITE_INDEXABLE=true` antes de reconstruir. Favoritos, comparação e URLs filtradas continuam fora do índice.

## Testes

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run e2e
```

O Playwright reconhece o Chromium de sistema em Linux. `CHROMIUM_PATH` permite indicar outro executável. Por padrão, o teste inicia o servidor Vite. Para testar o build que já está no ar, use `TEST_URL=http://127.0.0.1:3000 npm run e2e`.

O script `npm run review` captura desktop e celular, verifica overflow nas nove larguras do briefing e utiliza axe nos modelos de página. Defina `REVIEW_URL`, `REVIEW_DIR` e `CHROMIUM_PATH` para o seu ambiente. A pasta de evidências deve ficar fora de `public/`. Em desenvolvimento, `VITE_DEMO_FAIL_ONCE=true` permite inspecionar a recuperação do catálogo. O teste de falha também intercepta a resposta HTTP no próprio navegador.

## Deploy na Vercel

1. Importe a pasta do projeto para a Vercel, com Node.js 24, preset Vite e instalação por `npm ci`.
2. Use `npm run build` como comando de build e `dist` como diretório de saída.
3. Preencha as variáveis institucionais e o domínio no ambiente de destino. Configure a origem pública de dados quando houver integração.
4. Faça o deploy e verifique, por acesso direto, uma ficha, o sitemap e um caminho inexistente. O arquivo `vercel.json` configura cabeçalhos e URLs sem extensão. A página estática `404.html` atende caminhos ausentes.

O servidor Node é uma alternativa de hospedagem local. A Vercel distribui os arquivos estáticos do build.

## Estrutura e manutenção

- `src/pages` reúne os modelos de página. As rotas secundárias são importadas sob demanda.
- `src/components` contém navegação, formulário, diálogos, galeria Embla, mapa Leaflet, apresentação dos imóveis e efeitos de movimento.
- `src/domain` contém contratos, esquema de imóvel, validação de leads, filtros, repositórios, metadados e seleções persistentes.
- `src/style.css` define tokens, tipografia, componentes e estados responsivos. As fontes são distribuídas com a aplicação.
- `src/prerender.tsx` e `scripts/seo.mjs` geram HTML público, metadados, JSON-LD e sitemap no build.
- `public/catalogo.json` contém preços em centavos, áreas em m² e localizações aproximadas. `public/fotos` contém versões locais em WebP e AVIF.
- `tests` contém testes unitários, de componentes e de ponta a ponta. `validation` contém o relatório e as evidências da entrega.

## Integração futura com backend

**Imóveis.** Implemente `PropertyRepository.list(signal)` ou exponha um endpoint GET que retorne uma lista no contrato de `propertyDTO`. A implementação HTTP valida o conteúdo com Zod antes de disponibilizá-lo ao TanStack Query. `VITE_PROPERTIES_URL` seleciona a fonte no navegador e no build. Para uma API em outra origem, configure CORS no servidor e autorize a origem em `connect-src`. As imagens do contrato atual são identificadores do acervo local. Para CDN, adapte a resolução de imagens e a política `img-src`. Atualizações de slugs exigem novo build dos documentos estáticos.

**Leads e visitas.** Substitua a implementação em `leadRepository.ts` por um cliente de API. Inclua o código do imóvel, a finalidade e o consentimento no DTO de envio. A confirmação precisa distinguir recibo de solicitação e reserva efetiva de horário. O servidor deve validar novamente os campos e a disponibilidade, aplicar limites de requisição e garantir idempotência. Atualize o texto demonstrativo somente ao ativar o recebimento real.

**Dados pessoais.** O navegador mantém os campos do formulário em memória. O armazenamento local contém apenas slugs de favoritos e comparação. Para operação comercial, defina controlador, prazos de retenção, canal de atendimento aos titulares e política de exclusão. Credenciais privadas e permissões administrativas pertencem ao servidor.

## Imagens e cartografia

As fotografias do catálogo são ilustrativas. Os identificadores originais e as fontes estão em `CREDITOS.md`. O mapa utiliza limites municipais do IBGE, distribuídos localmente. Seu propósito é situar a região do imóvel.

Consulte `validation/RELATORIO.md` para as condições de teste, resultados medidos e limitações desta versão.
