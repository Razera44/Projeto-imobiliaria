# Relatório de validação da Vértice

## Verificações

- TypeScript em modo estrito, ESLint e build de produção passaram.
- Vitest e React Testing Library passaram em 10 testes. Playwright passou em 28 cenários contra o build de produção em Chromium.
- Duas revisões visuais com capturas a 1440 e 390 px cobriram 30 URLs. O conjunto inclui 18 fichas e uma página ausente.
- As verificações a 320, 375, 390, 430, 768, 1024, 1280, 1440 e 1920 px não encontraram overflow horizontal. O axe não reportou violações nos modelos avaliados. O axe também avaliou, a 390 px, os estados abertos do menu, filtros, galeria e mapa. Foram verificados o skip link, o Escape e o retorno do foco.
- O servidor de produção respondeu corretamente para 29 rotas públicas e 76 destinos internos encontrados no HTML. Um caminho ausente respondeu com HTTP 404. A última rodada de interações gravada não registrou erros de console.
- Após corrigir uma condição de corrida na desmontagem do Leaflet, dez ciclos de montagem/desmontagem mantiveram a contagem de nós e listeners estável nas três amostras forçadas por coleta de lixo. O heap subiu de 7,2 para 7,7 MB nesse ensaio curto. A amostra não caracteriza sessões longas.
- A auditoria npm completa apontou zero avisos de vulnerabilidade na árvore final.

## Lighthouse da página inicial

Medição local em Chromium headless, Lighthouse 13, perfil móvel simulado com CPU 4× mais lenta, RTT de 150 ms e vazão de 1,6 Mbps. A execução usou a compilação de produção com a política de segurança ativa.

| Métrica | Resultado |
| --- | --- |
| Desempenho | 99/100 |
| Acessibilidade | 100/100 |
| Boas práticas | 100/100 |
| SEO | 69/100 |
| LCP | 2,0 s |
| CLS | 0,02 |
| TBT | 90 ms |

O teste de indexabilidade reduziu a nota de SEO. A demonstração bloqueia rastreamento e indexação para evitar a publicação de anúncios fictícios. A configuração de produção está documentada no README. O resultado do Lighthouse é de laboratório. INP de campo, taxa de quadros em hardware intermediário e auditoria integral com leitor de tela permanecem sem verificação.

## Limites desta entrega

Os 18 imóveis, preços e horários são demonstrativos. As fotografias são ilustrativas. A captação em memória valida os campos e simula o recebimento. Agenda, CRM, servidor de leads e dados comerciais reais dependem da futura integração. WhatsApp, CRECI, e-mail e redes aparecem quando configurados. O mapa usa limites municipais locais e coordenadas aproximadas. A configuração Vercel foi preparada e o build estático foi testado localmente. A publicação externa na Vercel permanece sem execução.
