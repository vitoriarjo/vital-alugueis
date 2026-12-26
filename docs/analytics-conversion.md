# Sprint 11 — Analytics & Conversion

Projeto identificado: **Vital Analytics** (PostHog, ID 767858). A coleta está desativada por padrão; o projeto não tinha eventos ingeridos no momento da preparação.

## Ativação em Netlify (somente quando aprovada)
1. Em PostHog > Project settings, copie o **Project API Token** público (phc_...) e o **ingestion API host** da região do projeto.
2. No projeto correto do Netlify, em Environment variables, configure `VITAL_POSTHOG_TOKEN`, `VITAL_POSTHOG_HOST` (https://us.i.posthog.com ou https://eu.i.posthog.com, conforme o projeto) e `VITAL_ANALYTICS_ENABLED=true` no contexto Production, escopo Builds.
3. Após revisar privacidade e aprovar publicação, dispare novo deploy. O build gera js/analytics-config.js. Preview, local, outros hosts ou flag ausente não enviam dados. Para desligar, remova/altere a flag e faça novo deploy. Nunca use uma chave pessoal phx_... ou um token de outro projeto.
4. Acesse o site publicado, recuse e confirme que não há requests ao PostHog; permita e confirme que page_viewed chega em Activity; navegue até produto, clique em CTA sem enviar mensagem/ligar; confirme um contact_intent e revogue a escolha. Verifique requisições segundo DevTools, e não envie solicitações de teste aos atendentes. A validação real da rede e UI permanece pendente.

## Eventos e funil (custom events)
- page_viewed: página e origem categorizada.
- equipment_viewed: impressão de cartão (50% visível), uma vez por cartão por carregamento.
- equipment_page_clicked, quote_equipment_selected, quote_navigation_clicked: interesse e navegação.
- quote_form_started / quote_form_submitted: interação e formulário válido, não entrega de mensagem.
- whatsapp_clicked / phone_clicked: abertura ou intenção de abrir canal; não envio de WhatsApp ou ligação atendida.
- contact_intent: evento consolidado emitido somente a partir de WhatsApp/telefone; o formulário gera whatsapp_clicked(method:form), portanto não se soma quote_form_submitted como outra conversão.
- google_profile_clicked / maps_clicked / faq_expanded: interesse complementar.
- Propriedades permitidas: page, source, visit_source, equipment, section, method, question_index e channel (contact_intent). URL completa, texto do formulário, nome, endereço, telefone, localização precisa e referrer bruto não são enviados. Identificador aleatório por sessão da aba (sessionStorage após aceite), sem perfil pessoal. GeoIP desabilitado no payload; o provedor de rede pode processar IP tecnicamente.
- Consentimento opcional, recusa com o mesmo destaque, alteração permanente pelo rodapé. Sem aceite, apenas o page_viewed sanitizado da página atual fica em memória para envio após aceite; não há fila de interações anteriores. Preferência fica em localStorage. Revogação interrompe futuros envios e limpa sessão; não apaga eventos já enviados. Não há replay ou autocapture.
- Transporte HTTP manual, sem carregar SDK; keepalive best-effort. Não é garantia de entrega em navegação, rede offline ou bloqueadores. Documentação: https://posthog.com/docs/api/capture e https://posthog.com/docs/product-analytics/capture-events.

## Indicadores e acompanhamento
North Star: **locações fechadas por mês originadas pelo site**, confirmadas pelo comercial. O site não sabe se o contato gerou uma venda.
Proxy principal: taxa de intenção de contato = visitas consentidas com contact_intent / visitas consentidas com page_viewed, em janela equivalente. Configurar funil de eventos exatamente nessa ordem e contagem por distinct_id (visita por aba, não pessoa única). Segmentar por visit_source, equipment e channel. Outros indicadores: formulário iniciado → submetido → WhatsApp; volume de intenções; locações confirmadas e taxa de qualificação registrada comercialmente. A amostra consentida pode não representar todo o tráfego. Não somar cliques e formulários como leads únicos.
Revisar semanalmente volume, sinais de duplicidade, amostra, custos/cotas no projeto e divergência do comercial. Não presumir custo zero. Dashboard/funil em PostHog deve ser configurado e validado após receber eventos reais; não há dados de conversão comprovados neste PR.

## QA
Testes automatizados simulam desativação, recusa, aceite, revogação, continuidade de visita, saneamento e uma intenção por envio válido do formulário. Testes de navegação e telefone existentes permanecem. Antes de ativar produção, revisão visual/teclado em mobile/desktop, teste da build Netlify e confirmação de ingestão real são obrigatórios.
