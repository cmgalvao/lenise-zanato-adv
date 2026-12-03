/**
 * Consentimento de cookies e Google Analytics 4.
 * O gtag.js só é pedido depois do "Aceitar". Sem o ID (banner ausente), nada acontece.
 */
import { CHAVE_LEAD } from '../lib/lead';
import { lerConsentimento, salvarConsentimento } from '../lib/consentimento';

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: Gtag;
    [chave: string]: unknown;
  }
}

let idAtivo = '';
let gaCarregado = false; // GA ativo (coleta permitida)
let scriptInjetado = false;
let leadEnviado = false;

// Só um envio válido do formulário conta como lead: a marca é lida e apagada ao abrir /obrigado.
// Recarregar, voltar ou abrir /obrigado direto não tem marca e não conta.
const naObrigado = location.pathname.replace(/\/$/, '') === '/obrigado';
let leadPendente = false;
if (naObrigado) {
  try {
    leadPendente = sessionStorage.getItem(CHAVE_LEAD) === '1';
    sessionStorage.removeItem(CHAVE_LEAD);
  } catch {
    leadPendente = false;
  }
}

function iniciarGtag(): void {
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      // O gtag.js exige o objeto `arguments`, não um array.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer.push(arguments);
    };
}

function enviarEvento(nome: string): void {
  if (gaCarregado) window.gtag('event', nome);
}

function enviarLeadSeObrigado(): void {
  if (leadEnviado || !gaCarregado || !leadPendente) return;
  leadEnviado = true;
  enviarEvento('generate_lead');
}

export function carregarGA(id: string): void {
  if (!id) return;
  idAtivo = id;
  window[`ga-disable-${id}`] = false;
  if (scriptInjetado) {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    gaCarregado = true;
    enviarLeadSeObrigado();
    return;
  }
  iniciarGtag();
  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  window.gtag('js', new Date());
  window.gtag('config', id);
  scriptInjetado = true;
  gaCarregado = true;
  enviarLeadSeObrigado();
}

function apagarCookiesGA(): void {
  const host = location.hostname;
  const partes = host.split('.');
  const dominios = new Set<string | undefined>([undefined, host, `.${host}`]);
  if (partes.length > 2) dominios.add(`.${partes.slice(1).join('.')}`);
  if (partes.length >= 2) dominios.add(`.${partes.slice(-2).join('.')}`);
  const nomes = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((n) => n === '_ga' || n.startsWith('_ga_'));
  for (const nome of nomes) {
    for (const dominio of dominios) {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${dominio ? `; domain=${dominio}` : ''}`;
    }
  }
}

function desligarGA(): void {
  if (gaCarregado) {
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
    window[`ga-disable-${idAtivo}`] = true;
    gaCarregado = false;
  }
  apagarCookiesGA();
}

const banner = document.querySelector<HTMLElement>('[data-banner-cookies]');
const id = banner?.dataset.ga4 ?? '';

if (banner && id) {
  let abridor: HTMLElement | null = null;
  let focoAnterior: HTMLElement | null = null;

  const mostrar = (): void => {
    banner.hidden = false;
  };
  const esconder = (): void => {
    banner.hidden = true;
    const destino = abridor ?? focoAnterior ?? document.getElementById('conteudo');
    abridor = null;
    focoAnterior = null;
    if (destino && !destino.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(destino.tagName)) {
      destino.setAttribute('tabindex', '-1');
    }
    destino?.focus({ preventScroll: true });
  };

  // Eventos de clique: um único ouvinte no documento.
  document.addEventListener('click', (evento) => {
    const alvo = (evento.target as Element).closest<HTMLElement>('[data-evento]');
    if (alvo?.dataset.evento) enviarEvento(alvo.dataset.evento);
  });

  banner.querySelector('[data-cookies-aceitar]')?.addEventListener('click', () => {
    salvarConsentimento(localStorage, 'aceito');
    carregarGA(id);
    esconder();
  });
  banner.querySelector('[data-cookies-recusar]')?.addEventListener('click', () => {
    salvarConsentimento(localStorage, 'recusado');
    desligarGA();
    esconder();
  });
  document.querySelectorAll<HTMLElement>('[data-preferencias-cookies]').forEach((botao) =>
    botao.addEventListener('click', () => {
      abridor = botao;
      mostrar();
      banner.focus();
    }),
  );

  const escolha = lerConsentimento(localStorage);
  if (escolha === 'aceito') carregarGA(id);
  else if (escolha === null) {
    // Sem foco no carregamento; só guarda onde o visitante estiver quando decidir.
    mostrar();
    banner.addEventListener('focusin', (e) => {
      if (!banner.contains(e.relatedTarget as Node) && e.relatedTarget instanceof HTMLElement) focoAnterior = e.relatedTarget;
    });
  }
}
