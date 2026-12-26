# Sprint 12 — SEO Local & Aquisição

## Entrega técnica
- Metadados únicos por URL, com descrições orientadas às consultas locais e à intenção de locação, sem afirmar estoque, preço ou bairros não confirmados.
- Dados estruturados consistentes: LocalBusiness com endereço e contatos existentes; WebSite na home, WebPage em cada rota; Service e BreadcrumbList nas páginas de locação.
- Links internos descritivos, metadados de compartilhamento (imagens WebP ilustrativas já utilizadas nas páginas) e sitemap com as quatro URLs canônicas. Não usar imagens ilustrativas como fotografias reais da empresa no Perfil do Google.
- Build: indexação permitida em produção; meta noindex em previews/branch builds. Canonicals continuam apontando para URLs de produção. Metatag de verificação do Search Console opcional, somente na home em produção.
- Origem categorizada `google_business` para links do Perfil da Empresa, sem armazenar/enviar UTM bruto. A coleta continua desabilitada até ativação autorizada do PostHog.
- Sem páginas artificiais por bairro ou município, avaliações fictícias, disponibilidade falsa ou promessa de posição na busca.

## Search Console — ações de quem administra a conta Google
1. Acesse https://search.google.com/search-console e configure a propriedade de prefixo de URL `https://vital-alugueis.netlify.app/`.
2. Se precisar verificar por tag HTML, copie **somente o value de content** da metatag Google. No Netlify, adicione a variável `GOOGLE_SITE_VERIFICATION` (Production, Builds). Não é chave de API ou segredo. Reimplante o site após o PR ser publicado. Caso a propriedade já esteja verificada por outro método, não altere a verificação existente.
3. No Google, confirme a propriedade. Abra o relatório Sitemaps e envie `sitemap.xml`; verifique o status em https://vital-alugueis.netlify.app/sitemap.xml.
4. Inspecione as quatro URLs canônicas e solicite indexação caso necessário. Acompanhe erros, páginas excluídas e canonical selecionada; sitemap não garante indexação.

## Perfil da Empresa no Google
Somente o proprietário/gestor autorizado deve editar o perfil existente. Confirme nome comercial, endereço, telefone principal, horários reais, área atendida, categoria compatível com locação de equipamentos e serviços disponíveis. Não crie perfil duplicado; não invente horário ou cobertura. Use fotos próprias atuais do acervo. O telefone de ligação do site e o WhatsApp comercial são canais diferentes.
- Website recomendado: https://vital-alugueis.netlify.app/?utm_source=google_business&utm_medium=organic&utm_campaign=perfil_empresa
- Serviço: locação de andaimes → https://vital-alugueis.netlify.app/andaimes/
- Serviço: locação de betoneiras → https://vital-alugueis.netlify.app/betoneiras/
- Serviço: locação de escoramentos → https://vital-alugueis.netlify.app/escoramentos/
- Mantenha coerência com o nome/endereço/telefone do site e solicite comentários espontâneos de clientes reais, sem incentivos ou avaliações inventadas.

## Mapa de intenção
| Consulta alvo (hipótese, não volume de busca medido) | Landing page |
| --- | --- |
| aluguel de equipamentos para obras em Caucaia | / |
| aluguel de andaimes em Caucaia | /andaimes/ |
| aluguel de betoneiras em Caucaia | /betoneiras/ |
| aluguel de escoras / escoramentos em Caucaia | /escoramentos/ |

## Baseline e acompanhamento
Após conectar as contas: guardar 28 dias de cliques, impressões, CTR e posição média por página e consulta no Search Console; comparar com janelas equivalentes. No perfil, acompanhar cliques no site, chamadas e rotas (sem tratá-los como locações fechadas). Quando PostHog estiver ativo, acompanhar page_viewed e contact_intent de google_business separados de google, lembrando que sessões consentidas e cliques de busca são medidas distintas. Confirmar comercialmente origens e locações. Nenhum dado real de ranking, tráfego ou conversão foi apurado neste PR.

## QA pendente de ambiente real
- Validar URLs, robots.txt, sitemap, tags canônicas, metadados de compartilhamento e JSON-LD no site efetivamente publicado.
- Testar preview como noindex e produção como index, sem bloqueio acidental em robots.txt. Noindex não é proteção de acesso.
- Verificar páginas com Rich Results Test / validador Schema.org. WebSite e Service não garantem aparência especial; os ativos WebP podem não ser exibidos em todos os aplicativos sociais, testar prévia real.
- Confirmar Search Console/Perfil da Empresa e PostHog após QA. Nenhum cadastro, edição de perfil ou indexação foi executado sem o acesso/autorização correspondente.

## Referências oficiais
- https://developers.google.com/search/docs/appearance/site-names
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl
- https://support.google.com/webmasters/answer/9008080
- https://support.google.com/business/answer/7091
- https://docs.netlify.com/deploy/deploy-overview/
