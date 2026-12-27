// WhatsApp comercial e telefone de ligação são canais distintos.
const PHONE = '5585996892438';
const form = document.querySelector('#quote-form');
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();
const equipmentField = document.querySelector('#equipment');
const allowedEquipment = ['Andaimes','Betoneiras','Escoramentos'];
const selectedEquipment = new URLSearchParams(window.location.search).get('equipamento');
if (equipmentField && allowedEquipment.includes(selectedEquipment)) equipmentField.value = selectedEquipment;
const campaignParams = new URLSearchParams(window.location.search);
const allowedSources = new Set(['google','google_business','bing','instagram','facebook','whatsapp','direct','referral','other']);
const rawSource = (campaignParams.get('utm_source') || '').toLowerCase();
let acquisitionSource = allowedSources.has(rawSource) ? rawSource : rawSource ? 'other' : 'direct';
if (!rawSource && document.referrer) {
  try {
    const ref = new URL(document.referrer);
    if (ref.origin !== window.location.origin) acquisitionSource = /(^|\.)google\.[a-z.]+$/.test(ref.hostname) ? 'google' : /(^|\.)bing\.com$/.test(ref.hostname) ? 'bing' : 'referral';
    else acquisitionSource = 'internal';
  } catch {}
}
const pageEquipment = {'/andaimes/':'Andaimes','/betoneiras/':'Betoneiras','/escoramentos/':'Escoramentos'}[window.location.pathname.replace(/\/?$/, '/')];

// Eventos locais: o adaptador de analytics (quando habilitado e consentido) filtra e envia apenas dados permitidos.
// Este módulo não envia dados analíticos pela rede nem usa armazenamento.
function vitalEvent(name, detail = {}) {
  document.dispatchEvent(new CustomEvent('vital:conversion', {detail:{name,page:window.location.pathname,source:acquisitionSource,...detail}}));
}
vitalEvent('page_viewed', pageEquipment ? {equipment:pageEquipment} : {});
let started = false;
form?.addEventListener('input', () => {
  if (!started) { started = true; vitalEvent('quote_form_started',{section:'orcamento'}); }
});
const category = () => document.querySelector('#equipment')?.value || '';
const quoteCategories = [...allowedEquipment, 'Mais de um equipamento', 'Outro / consultar'];
const requestLinkOriginals = new WeakMap();
let requestReference = '';
function getRequestReference() {
  // An opaque reference for the conversation, not an authentication token or analytics identifier.
  // Reuse it during the current page so re-opening WhatsApp does not create a new reference.
  if (!requestReference) {
    try {
      if (window.crypto?.randomUUID) requestReference = 'VTL-' + window.crypto.randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase();
    } catch {}
  }
  return requestReference;
}
const sourceNames = {
  google:'Google', google_business:'Perfil da Empresa no Google', bing:'Bing',
  instagram:'Instagram', facebook:'Facebook', whatsapp:'WhatsApp', direct:'Acesso direto',
  referral:'Outro site', other:'Não identificada'
};
function appendCommercialContext(lines, equipment, method) {
  const source = sourceNames[acquisitionSource];
  const reference = getRequestReference();
  lines.push('*Origem:* Site Vital Aluguéis' + (equipment ? ' — ' + equipment : ''));
  lines.push('*Canal:* WhatsApp (' + (method === 'form' ? 'formulário' : 'contato direto') + ')');
  if (source) lines.push('*Acesso nesta página:* ' + source);
  if (reference) lines.push('*Referência:* ' + reference);
}
function prepareDirectContact(link, href) {
  try {
    if (!requestLinkOriginals.has(link)) requestLinkOriginals.set(link, href);
    const original = new URL(requestLinkOriginals.get(link));
    if (original.origin !== 'https://wa.me' || original.pathname !== '/' + PHONE) return;
    const lines = [original.searchParams.get('text') || 'Olá! Vim pelo site da Vital Aluguéis e gostaria de consultar uma locação.'];
    const equipment = allowedEquipment.includes(link.dataset.equipment) ? link.dataset.equipment : pageEquipment;
    appendCommercialContext(lines, equipment, 'direct');
    link.setAttribute('href', 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n')));
  } catch {}
}
form?.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const get = id => (document.getElementById(id)?.value || '').replace(/[\r\n\t]+/g, ' ').trim();
  const equipment = get('equipment');
  if (!quoteCategories.includes(equipment)) return;
  const lines = ['Olá! Vim pelo site da Vital Aluguéis e gostaria de solicitar um orçamento.'];
  if (get('customer')) lines.push('*Nome:* '+get('customer'));
  lines.push('*Equipamento:* '+equipment);
  if (get('quantity')) lines.push('*Quantidade:* '+get('quantity'));
  if (get('duration') && get('duration') !== 'Quero consultar') lines.push('*Período:* '+get('duration'));
  if (get('needed-when')) lines.push('*Quando precisa:* '+get('needed-when'));
  if (get('neighborhood')) lines.push('*Local da obra:* '+get('neighborhood'));
  if (get('details')) lines.push('*Detalhes:* '+get('details'));
  lines.push('Gostaria de confirmar a entrega grátis para o local da obra.');
  appendCommercialContext(lines, allowedEquipment.includes(selectedEquipment) ? selectedEquipment : '', 'form');
  const detailLevel = get('quantity') && get('neighborhood') &&
    (get('needed-when') || (get('duration') && get('duration') !== 'Quero consultar')) ? 'completo' : 'basico';
  const url = 'https://wa.me/'+PHONE+'?text='+encodeURIComponent(lines.join('\n'));
  document.querySelector('#quote-status').textContent = 'Abrindo o WhatsApp para você revisar e enviar a mensagem.';
  vitalEvent('quote_form_submitted',{section:'orcamento',equipment:category(),detail_level:detailLevel});
  vitalEvent('whatsapp_clicked',{section:'orcamento',equipment:category(),method:'form'});
  window.location.assign(url);
});
document.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  const section = link.closest('section')?.id || (link.closest('.trust-quick') ? 'trust_quick' : link.closest('.strip') ? 'equipment_strip' : '') || (link.closest('footer') ? 'footer' : link.classList.contains('float-wa') || link.classList.contains('mobile-phone') ? 'floating' : 'header');
  if (equipmentField && allowedEquipment.includes(link.dataset.quoteEquipment)) {
    equipmentField.value = link.dataset.quoteEquipment;
    vitalEvent('quote_equipment_selected',{section,equipment:equipmentField.value});
  }
  if (link.classList.contains('hero-quote-link')) vitalEvent('quote_navigation_clicked',{section,equipment:pageEquipment});
  if (link.dataset.productLink) vitalEvent('equipment_page_clicked',{section,equipment:link.dataset.productLink});
  if (href.startsWith('https://wa.me/')) {
    prepareDirectContact(link, href);
    vitalEvent('whatsapp_clicked',{section, ...((link.dataset.equipment || pageEquipment) ? {equipment:link.dataset.equipment || pageEquipment} : {}),method:'direct',...(link.dataset.contactPurpose === 'equipment_photos' ? {purpose:'equipment_photos'} : {})});
  }
  else if (href.startsWith('tel:')) vitalEvent('phone_clicked',{section,...(pageEquipment ? {equipment:pageEquipment} : {})});
  else if (href.startsWith('https://www.google.com/maps/')) vitalEvent(link.dataset.trustLink === 'google' ? 'google_profile_clicked' : 'maps_clicked',{section});
});
document.querySelectorAll('.faq-list details').forEach((item,index) => item.addEventListener('toggle', () => {
  if(item.open) vitalEvent('faq_expanded',{section:'duvidas',question_index:index});
}));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const equipment = entry.target.querySelector('[data-quote-equipment]')?.dataset.quoteEquipment || entry.target.querySelector('[data-equipment]')?.dataset.equipment;
    if (equipment) vitalEvent('equipment_viewed',{section:'equipamentos',equipment});
    observer.unobserve(entry.target);
  }),{threshold:0.5});
  document.querySelectorAll('.service').forEach(item => observer.observe(item));
}
