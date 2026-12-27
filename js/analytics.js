/* Consent-gated, custom-event-only PostHog transport. No third-party SDK or replay. */
(() => {
  'use strict';
  const config = window.VITAL_ANALYTICS_CONFIG;
  const hosts = ['https://us.i.posthog.com', 'https://eu.i.posthog.com'];
  if (!config || !/^phc_[A-Za-z0-9_-]+$/.test(config.token) || !hosts.includes(config.host) ||
      window.location.hostname !== 'vital-alugueis.netlify.app' || !window.crypto?.randomUUID) return;

  const preference = 'vital.analytics.preference.v1';
  const visitKey = 'vital.analytics.visit.v1';
  const visitSourceKey = 'vital.analytics.source.v1';
  const panel = document.getElementById('analytics-consent');
  const settings = document.getElementById('analytics-preferences');
  const allow = document.getElementById('analytics-accept');
  const reject = document.getElementById('analytics-reject');
  if (!panel || !settings || !allow || !reject) return;

  function read(store, key) { try { return window[store].getItem(key); } catch { return null; } }
  function write(store, key, value) { try { window[store].setItem(key, value); } catch {} }
  function remove(store, key) { try { window[store].removeItem(key); } catch {} }

  const names = new Set(['page_viewed','equipment_viewed','equipment_page_clicked','quote_equipment_selected',
    'quote_navigation_clicked','quote_form_started','quote_form_submitted','whatsapp_clicked',
    'phone_clicked','google_profile_clicked','maps_clicked','faq_expanded']);
  const equipment = new Set(['Andaimes','Betoneiras','Escoramentos','Mais de um equipamento','Outro / consultar']);
  const sources = new Set(['google','google_business','bing','instagram','facebook','whatsapp','direct','referral','other','internal']);
  const sections = new Set(['inicio','equipamentos','como-alugar','orcamento','localizacao','duvidas',
    'orientacoes','confianca','outros-equipamentos','trust_quick','equipment_strip','footer','floating','header']);
  const path = window.location.pathname.replace(/\/?$/, '/');
  if (!['/','/andaimes/','/betoneiras/','/escoramentos/'].includes(path)) return;

  let choice = read('localStorage', preference);
  if (!['accepted','rejected'].includes(choice)) choice = null;
  let visit = null, visitSource = null, currentPage = null, pageSent = false;

  function clean(detail) {
    if (!detail || !names.has(detail.name)) return null;
    const props = { page:path, source:sources.has(detail.source) ? detail.source : 'other' };
    if (equipment.has(detail.equipment)) props.equipment = detail.equipment;
    if (sections.has(detail.section)) props.section = detail.section;
    if (['direct','form'].includes(detail.method)) props.method = detail.method;
    if (detail.name === 'whatsapp_clicked' && detail.purpose === 'equipment_photos') props.purpose = 'equipment_photos';
    if (detail.name === 'quote_form_submitted' && ['basico','completo'].includes(detail.detail_level)) props.detail_level = detail.detail_level;
    if (Number.isInteger(detail.question_index) && detail.question_index >= 0 && detail.question_index < 50) {
      props.question_index = detail.question_index;
    }
    return { name:detail.name, props };
  }

  function ensureVisit(source) {
    if (!visit) {
      const existing = read('sessionStorage', visitKey);
      visit = /^[a-f0-9-]{36}$/i.test(existing || '') ? existing : window.crypto.randomUUID();
      write('sessionStorage', visitKey, visit);
      const previous = read('sessionStorage', visitSourceKey);
      visitSource = sources.has(previous) ? previous : source === 'internal' ? 'other' : source;
      write('sessionStorage', visitSourceKey, visitSource);
    }
  }

  function capture(name, props) {
    if (choice !== 'accepted') return;
    try {
      ensureVisit(props.source);
      const payload = {
        api_key:config.token, event:name, distinct_id:visit,
        properties:{ ...props, visit_source:visitSource, $process_person_profile:false, $geoip_disable:true }
      };
      // Do not send full URLs/referrers, form values, or identifiers other than the random visit ID.
      // keepalive is best-effort during navigation; do not delay or interrupt contact.
      window.fetch(config.host + '/i/v0/e', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload),
        credentials:'omit', referrerPolicy:'no-referrer', keepalive:true
      }).catch(() => {});
    } catch {}
  }

  function sendPage() {
    if (choice === 'accepted' && currentPage && !pageSent) {
      pageSent = true;
      capture('page_viewed', currentPage.props);
    }
  }

  function applyChoice(value, save = true) {
    choice = value;
    if (save) write('localStorage', preference, value);
    panel.hidden = true;
    if (value === 'accepted') sendPage();
    else {
      visit = visitSource = null;
      pageSent = false;
      remove('sessionStorage', visitKey);
      remove('sessionStorage', visitSourceKey);
    }
  }
  settings.hidden = false;
  panel.hidden = choice !== null;
  settings.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) reject.focus(); });
  allow.addEventListener('click', () => { applyChoice('accepted'); settings.focus({preventScroll:true}); });
  reject.addEventListener('click', () => { applyChoice('rejected'); settings.focus({preventScroll:true}); });
  window.addEventListener('storage', event => {
    if (event.key !== preference && event.key !== null) return;
    const latest = read('localStorage', preference);
    if (latest === 'accepted' || latest === 'rejected') applyChoice(latest,false);
    else { applyChoice(null,false); panel.hidden = false; }
  });

  document.addEventListener('vital:conversion', event => {
    const cleanEvent = clean(event.detail);
    if (!cleanEvent) return;
    const {name, props} = cleanEvent;
    if (name === 'page_viewed') { currentPage = cleanEvent; sendPage(); return; }
    if (choice !== 'accepted') return;
    capture(name, props);
    // A submitted form already emits whatsapp_clicked(method:form).
    // Only actual CTA navigation emits the unified proxy for conversion.
    if (name === 'whatsapp_clicked' || name === 'phone_clicked') {
      capture('contact_intent', {...props, channel:name === 'whatsapp_clicked' ? 'whatsapp' : 'phone'});
    }
  });
})();
