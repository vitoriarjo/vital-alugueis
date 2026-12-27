# Sprint 15 — Performance, acessibilidade e identidade

## Entregas
- Identidade original: monograma V formado por duas peças estruturais e assinatura VITAL ALUGUÉIS. Aplicação no cabeçalho, rodapé e favicon das quatro páginas. Não representa alteração do nome comercial.
- Legenda sem sobreposição, no fluxo normal de cada figure logo abaixo da imagem. Retirada da caixa promocional redundante sobre a foto da home e da numeração decorativa dos produtos.
- Foto principal visível também em mobile, abaixo dos contatos. Dimensões intrínsecas correspondentes aos arquivos WebP; prioridade de carregamento para a primeira foto de cada rota, lazy loading mantido nos cards abaixo da dobra.
- Uma única família variável Manrope em vez de duas famílias e vários pesos estáticos. Mantido fallback Arial.
- Menu em duas colunas no celular sem rolagem horizontal; cabeçalho não fixo nesse breakpoint, contatos fixos separados e sem mudança de destinos.
- Legibilidade das tags e do botão WhatsApp; foco visível e preferência de redução de movimento.

## QA e critérios de aceite
- `node --test tests/site.test.mjs`: integridade de contatos, formulários, SEO, consentimento, confiança, marca e media.
- `node --test tests/browser.test.mjs`: Chromium, 320/375/768/1024/1440px, quatro rotas, ausência de overflow, legendas no fluxo, imagens, botões e formulário. Dependência de teste Playwright instalada no CI. Serviços externos são bloqueados durante este teste para evitar rastreamento e dependências de rede.
- Em preview, conferir visualmente a identidade, hierarquia e legibilidade das fotos; não enviar orçamento de teste pelo WhatsApp.
- Core Web Vitals (LCP, INP e CLS): a mudança define melhorias técnicas, porém não estabelece pontuações nem comprova ganhos numéricos. Medir em produção com PageSpeed Insights e dados reais quando houver volume suficiente.
- Não publicar antes de QA e aprovação da nova identidade.
