// WhatsApp comercial e telefone de ligação são canais distintos.
const PHONE = '5585996892438';
const form = document.querySelector('#quote-form');
document.querySelector('#year').textContent = new Date().getFullYear();

// Contrato de eventos para integração futura com analytics mediante configuração e consentimento.
// Não coleta dados pessoais, não envia eventos pela rede e não usa armazenamento.
function vitalEvent(name, detail = {}) {
  document.dispatchEvent(new CustomEvent('vital:conversion', {detail:{name,page:window.location.pathname,...detail}}));
}
let started = false;
form?.addEventListener('input', () => {
  if (!started) { started = true; vitalEvent('quote_form_started',{section:'orcamento'}); }
});
const category = () => document.querySelector('#equipment')?.value || '';
form?.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const get = id => document.getElementById(id).value.trim();
  const lines = ['Olá! Vim pelo site da Vital Aluguéis e gostaria de solicitar um orçamento.'];
  if (get('customer')) lines.push('*Nome:* '+get('customer'));
  lines.push('*Equipamento:* '+get('equipment'));
  if (get('quantity')) lines.push('*Quantidade:* '+get('quantity'));
  if (get('duration') !== 'Quero consultar') lines.push('*Período:* '+get('duration'));
  if (get('neighborhood')) lines.push('*Local da obra:* '+get('neighborhood'));
  if (get('details')) lines.push('*Detalhes:* '+get('details'));
  const url = 'https://wa.me/'+PHONE+'?text='+encodeURIComponent(lines.join('\n'));
  document.querySelector('#quote-status').textContent = 'Abrindo o WhatsApp para você revisar e enviar a mensagem.';
  vitalEvent('quote_form_submitted',{section:'orcamento',equipment:category()});
  vitalEvent('whatsapp_clicked',{section:'orcamento',equipment:category(),method:'form'});
  window.location.assign(url);
});
document.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const section = link.closest('section')?.id || (link.closest('footer') ? 'footer' : link.classList.contains('float-wa') || link.classList.contains('mobile-phone') ? 'floating' : 'header');
  if (link.dataset.productLink) vitalEvent('equipment_page_clicked',{section,equipment:link.dataset.productLink});
  if (href.startsWith('https://wa.me/')) vitalEvent('whatsapp_clicked',{section, ...(link.dataset.equipment ? {equipment:link.dataset.equipment} : {}),method:'direct'});
  else if (href.startsWith('tel:')) vitalEvent('phone_clicked',{section});
  else if (href.startsWith('https://www.google.com/maps/')) vitalEvent(section === 'confianca' ? 'google_profile_clicked' : 'maps_clicked',{section});
});
document.querySelectorAll('.faq-list details').forEach((item,index) => item.addEventListener('toggle', () => {
  if(item.open) vitalEvent('faq_expanded',{section:'duvidas',question_index:index,question:item.querySelector('summary').textContent.trim()});
}));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const equipment = entry.target.querySelector('[data-equipment]')?.dataset.equipment;
    if (equipment) vitalEvent('equipment_viewed',{section:'equipamentos',equipment});
    observer.unobserve(entry.target);
  }),{threshold:0.5});
  document.querySelectorAll('.service').forEach(item => observer.observe(item));
}
