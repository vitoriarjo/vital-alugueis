# Sprint 06 — Analytics & Funnel

## Métricas
North Star: locações fechadas originadas no site (registro comercial, não clique).
Funil digital: page_viewed → equipment_viewed / equipment_page_clicked → quote_form_started / quote_navigation_clicked → whatsapp_clicked / phone_clicked. Formulário enviado significa redirecionamento, não mensagem recebida. Caminhos diretos não precisam passar pelo formulário.
Funil comercial: contato recebido → lead qualificado → orçamento enviado → locação fechada. Registrar data, categoria, origem, status e valor da locação em controle comercial restrito.
Taxas: sessões com contato iniciado / sessões; leads qualificados / contatos recebidos; locações / orçamentos enviados. Não somar cliques como pessoas únicas.

## Eventos e privacidade
Eventos locais via vital:conversion; propriedades permitidas: nome, caminho, origem categórica, seção, equipamento, método e índice de FAQ. Não incluir nome, bairro, texto de mensagem, URL completa ou parâmetros livres. Origem é por página, não atribuição persistente. Nenhum SDK remoto ativado. Para integração real, selecionar projeto exclusivo da Vital, configurar consentimento e política de privacidade, desativar autocapture e replay, validar eventos em preview e só então ativar produção.

## QA
Validar origem direta, Google, referência externa e interna, categoria por URL, cliques diretos, formulário e ausência de PII nos eventos. Confirmar que nenhum evento é enviado à rede. Baseline e dashboard dependem de integração real e dados comerciais.
