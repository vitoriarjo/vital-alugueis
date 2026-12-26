# Sprint 13 — Funil Comercial

## Objetivo
Transformar contatos recebidos em locações confirmadas, mantendo a jornada curta e mensurando etapas comerciais sem tratar um clique como uma venda.

### O que muda no site
- Só equipamento é obrigatório. Quantidade, bairro, duração e quando precisa (opcional) ajudam a equipe a preparar a cotação; nome e detalhes continuam opcionais.
- WhatsApp direto e formulário preparam a mensagem com contexto, canal, origem no site, categoria de acesso **na página atual** quando conhecida e referência comercial aleatória `VTL-...`. A referência é reutilizada durante o carregamento da página, não é credencial, não é um cadastro nem identifica uma pessoa. Está no texto revisável pelo cliente. Recarregar ou trocar de página pode gerar outro código; o comercial pode agrupar contatos do mesmo pedido após confirmação humana.
- O formulário não salva dados em banco, não envia mensagens automaticamente e não garante que o cliente enviou a solicitação. Em navegadores sem suporte a UUID o contato abre normalmente sem referência; o atendimento pode criar a própria.
- Nenhum código de referência, nome, endereço, quantidade, prazo ou texto do cliente é enviado ao PostHog. O único dado adicional do formulário no analytics consentido é `detail_level` (`basico` ou `completo`): completo quando tem quantidade + local + pelo menos duração ou previsão de necessidade. É completude de campos, não qualificação comercial. Coleta desativada até configuração aprovada.
- O acesso categorizado do texto não é atribuição de primeira visita: em navegação interna ele pode não aparecer. A categoria consentida `visit_source` da Sprint 11/12 é independente e não deve ser reconciliada com a referência do WhatsApp.

## Processo operacional proposto
| Etapa | Critério para avançar | Ação recomendada |
|---|---|---|
| Recebido | Mensagem de WhatsApp recebida ou ligação realmente atendida | Registrar oportunidade, origem site se confirmada e referência, se disponível |
| Qualificado | Tipo, quantidade/medidas, prazo, bairro e disponibilidade/condição confirmáveis | Confirmar requisitos que faltam; não prometer disponibilidade sem checagem |
| Orçamento enviado | Cotação de valor, período, condições e transporte/retirada efetivamente enviada | Registrar horário e valor; esclarecer condições e validade |
| Negociação | Cliente respondeu ou solicitou ajuste | Atualizar próximo retorno e responsável |
| Locação confirmada | Contratação validada pelo comercial | Registrar data e valor final; contar uma locação pelo identificador da operação |
| Perdido | Oportunidade encerrada sem contratação | Registrar motivo; evitar excesso de cobranças |

Sugestão inicial (a validar com o negócio): responder no mesmo turno de funcionamento; acompanhar propostas abertas no próximo dia útil se o cliente tiver autorizado contato. Não há mensagens automáticas nem compromisso público de SLA.

## Registro mínimo (modelo para copiar ao CRM ou planilha **privada**)
Uma linha por oportunidade comercial, não por clique, e um identificador de locação por contrato. O responsável pelo atendimento mantém os dados nas ferramentas privadas da empresa — nunca no GitHub, docs publicados, PostHog ou arquivos públicos do Netlify.

| Campo | Regra |
|---|---|
| ID da oportunidade | Identificador interno único |
| Referência site | VTL-... se recebida; não obrigatória |
| Data/hora de recebimento | Só após mensagem/ligação realmente recebida |
| Origem | Site, indicação, loja, desconhecida; distinguir confirmação de inferência |
| Canal e equipamento | WhatsApp/telefone/outro; categoria |
| Data/hora primeira resposta | Atendimento humano efetivo |
| Data/hora qualificação | Quando requisitos essenciais estiverem confirmados |
| Data/hora cotação | Quando orçamento efetivamente enviado |
| Status atual | Recebido, Qualificado, Orçamento enviado, Negociação, Locação confirmada, Perdido |
| Próxima ação e data | Apenas quando houver acompanhamento combinado |
| ID da locação / data de fechamento | Somente se confirmada |
| Valor final (R$) | Valor contratado, não estimado |
| Motivo da perda | Preço, disponibilidade, prazo, região, desistência, outro, sem informação |

Não registre duas oportunidades apenas porque o cliente clicou duas vezes; reconcilie pelo contexto do atendimento. Se há mais de uma contratação efetiva para a mesma oportunidade, registre cada ID de locação separadamente no sistema comercial. Valores, horários e disponibilidade são confirmados internamente. O registro acima é um modelo operacional, não um CRM instalado ou integrado.

## Métricas
- North Star: locações distintas com origem site confirmada e data de fechamento no mês (não usar volume de cliques ou ID de referência como contador de contratos).
- Contatos reais: oportunidades únicas recebidas no período com origem confirmada.
- Taxa de qualificação: oportunidades recebidas na coorte que chegaram a Qualificado / oportunidades recebidas nessa coorte.
- Taxa de orçamento: oportunidades dessa coorte com cotação efetivamente enviada / recebidas.
- Taxa de fechamento: oportunidades dessa coorte com pelo menos uma locação confirmada / recebidas. Avaliar a coorte após tempo suficiente de maturação.
- Tempo até primeira resposta: mediana da diferença entre primeira resposta e recebimento entre oportunidades respondidas.
- Perdas por motivo, receita contratada confirmada, oportunidades abertas e próximos retornos. Não calcular percentual quando o denominador está vazio.
- Funil digital em separado: page_viewed → quote_form_started → quote_form_submitted → whatsapp_clicked (form) / contact_intent. `quote_form_submitted.detail_level` permite avaliar completude de solicitações sem expor conteúdo. PostHog não sabe se a mensagem chegou ou a venda ocorreu.

## Respostas rápidas (modelos, não enviados)
**Primeiro contato:** Olá! Obrigado pelo contato com a Vital Aluguéis. Para confirmar o equipamento e o valor, pode informar a quantidade, o bairro da obra e por quanto tempo pretende alugar?
**Orçamento:** Segue a cotação solicitada: [equipamento/quantidade], [período], [valor], [condições e validade], [entrega/retirada confirmadas]. Posso esclarecer alguma dúvida?
**Acompanhamento:** Olá! Tudo bem? Gostaria de confirmar se ainda precisa da locação ou se ficou alguma dúvida sobre a cotação. Caso não precise mais, fique à vontade para nos avisar.

## Validação
Antes de produção: testar formulário básico e completo nas quatro rotas, WhatsApp direto, cliques repetidos, navegador sem UUID, e revisão visual mobile/desktop. Não enviar mensagens ou ligar para o atendimento durante QA. Confirmar se o time comercial aceita o registro e as etapas sugeridas. Integração com CRM/planilha compartilhada depende da escolha de ferramenta e permissões da Vital.
