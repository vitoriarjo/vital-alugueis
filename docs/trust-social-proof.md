# Sprint 14 — Confiança e prova social

## Evidências verificadas e limites
- Em 27/12/2026, foi localizado o perfil público da Vital Aluguéis no Google, place ID `ChIJZTPDt9m0wAcRFWy_YRw72tQ`, correspondente ao endereço Rua São Thomáz de Aquino, 42, Novo Pabussu, Caucaia, CE e telefone de ligação (85) 98833-3415. O WhatsApp comercial do site permanece (85) 99689-2438.
- Perfil: https://www.google.com/maps/search/?api=1&query=Vital%20Alugu%C3%A9is%2C%20Rua%20S%C3%A3o%20Thom%C3%A1z%20de%20Aquino%2C%2042%2C%20Novo%20Pabussu%2C%20Caucaia%20-%20CE&query_place_id=ChIJZTPDt9m0wAcRFWy_YRw72tQ
- Não foram encontradas avaliações textuais ou nota média verificáveis naquela consulta (contagem retornada: zero). Não exibir estrelas, nota, número de clientes, anos de experiência, selos ou depoimentos sem comprovação. A propriedade/gestão do perfil ainda não foi validada; não se confunde com a existência pública da ficha.
- Diretórios de terceiros exibiram CEP e horários divergentes. Mantido o CEP da ficha Google e do site (61600-560); não publicamos horário sem confirmação da empresa. Verificar dados com o responsável comercial antes de alterar.
- Imagens atuais do site são ilustrativas, não fotografias do estoque/loja. Não publicar como fotos reais.

## Entrega no site
- Link explícito para o perfil público em todas as páginas, associado à entidade LocalBusiness (hasMap e sameAs).
- Link para traçar rota na home, distinto do perfil. Ambos usam Maps URLs oficiais e o mesmo place ID, sem precisar de chave de API.
- Solicitação de fotos atuais e disponibilidade pelo WhatsApp em todas as páginas. A FAQ explica o caráter ilustrativo das imagens, sem prometer envio imediato ou estoque confirmado.
- Formulário, contatos, SEO e consentimento preservados. Eventos `google_profile_clicked` e `maps_clicked` distinguem abertura de perfil e rota. Em `whatsapp_clicked` e `contact_intent`, `purpose=equipment_photos` permite contar a intenção de pedir fotos, apenas após consentimento. Não confirma fotos recebidas, avaliação escrita ou contratação.

## Evidência real: ações do time
1. Confirmar o Perfil da Empresa com o Google, horários, cobertura, endereço, contatos e categoria. Não criar ficha duplicada.
2. Fotografar os equipamentos e a fachada/estoque próprios: imagens atuais e autorizadas, sem dados de clientes visíveis. Catalogar equipamento, data e autorização de publicação. Mostrar fotos reais e específicas do modelo somente quando corresponderem ao acervo; evitar revelar endereços de obras ou rostos sem autorização.
3. No Perfil da Empresa, abrir Avaliações → Receber mais avaliações e copiar o link ou QR Code oficial gerado para a ficha da Vital. Não adivinhar links de avaliação.
4. Depois da conclusão da locação e quando o contato for autorizado, convidar todos os clientes reais a dar opinião espontânea. Sem incentivo, desconto, condição de nota alta ou seleção apenas de clientes satisfeitos. Responder com respeito sem expor dados de contratação. Não disparar automaticamente.
5. Somente com evidências e autorização de uso, incluir no site uma seção de relatos que reproduza com fidelidade a experiência, data e fonte/link. Não copiar avaliações de terceiros indiscriminadamente; proteger identidade e observar permissões. Manter o link para a fonte, sem inventar prova social.

### Mensagem sugerida (não enviada)
Olá! Obrigado por alugar com a Vital Aluguéis. Se quiser compartilhar sua experiência, sua avaliação nos ajuda a melhorar o atendimento. Você pode deixar sua opinião aqui: [link oficial do Google]. Fique à vontade para avaliar de forma sincera.

## Métricas
- Visualizações do perfil e cliques de rota: indicadores de busca de confiança, não provas de visitas físicas.
- Intenções de contato para fotos: `contact_intent` com `purpose=equipment_photos`, quando analytics estiver configurado e consentido.
- Avaliações reais recebidas no período, origem e temas recorrentes; solicitações e respostas acompanhadas de forma agregada.
- Locações efetivadas: somente registro comercial, conforme Sprint 13.
- Nenhum resultado de conversão ou avaliação foi gerado artificialmente.

## Validação antes de publicar
Testar links para perfil e rota, foto solicitada por WhatsApp (sem enviar), layout dos botões e FAQ no mobile, dados estruturados e regressões de contato. Confirmar com o responsável as informações pendentes. QA de código não comprova funcionamento de conta Google ou vendas.

Referências oficiais:
- https://developers.google.com/maps/documentation/urls/get-started
- https://support.google.com/business/answer/16816815
- https://support.google.com/business/answer/3474050
