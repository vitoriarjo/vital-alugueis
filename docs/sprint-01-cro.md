# Sprint 01 — Conversion & Growth

## Métrica
Locações fechadas originadas pelo site; registrar contatos recebidos, orçamentos enviados e contratos fechados no atendimento. Clique não equivale a lead. As mensagens incluem a origem site.

## Eventos
O DOM emite `vital:conversion` com `detail.name` e propriedades categóricas: `equipment_viewed`, `whatsapp_clicked`, `phone_clicked`, `maps_clicked`, `quote_form_started`, `quote_form_submitted`, `faq_expanded`. Sem envio remoto, cookies ou armazenamento. Integrar fornecedor aprovado e consentimento aplicável antes de coleta; não enviar nome, telefone, endereço, texto de mensagem ou detalhes da obra. Não habilitar gravação de campos sem mascaramento.

## Linha de base
Registrar sessões, cliques únicos por sessão, leads recebidos, orçamentos, locações e receita por semana, separando canais e dispositivos quando disponíveis. Comparar períodos equivalentes antes/depois; controlar origem e sazonalidade. Não há dados históricos fornecidos.

## QA antes do merge
- Abrir preview em 320, 375, 768 e 1440 px; conferir ausência de overflow e sobreposição da barra fixa.
- Testar teclado e foco, links diretos por categoria, telefone, rota e formulário mínimo (equipamento obrigatório), detalhes opcionais e mensagens no WhatsApp sem enviá-las.
- Verificar eventos no console com `document.addEventListener('vital:conversion', e => console.log(e.detail))`; confirmar ausência de dados pessoais e evento único por ação.
- Validar Netlify preview e Lighthouse; verificar integração analytics e configuração de privacidade antes de ativar coleta.

## Fora do escopo
Fotos reais, avaliações, páginas SEO individuais e campanhas ficam para próximas sprints. Nenhuma alteração de número comercial ou promessa de estoque/preço.
