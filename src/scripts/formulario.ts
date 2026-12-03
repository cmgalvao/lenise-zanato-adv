/** Validação do formulário de contato no navegador. Sem JavaScript valem os `required` do HTML. */
import { CHAVE_LEAD } from '../lib/lead';
import { mensagensErro, validarFormulario } from '../lib/validacao';

const form = document.querySelector<HTMLFormElement>('form[data-formulario]');

if (form) {
  form.noValidate = true;

  const campo = (nome: string) => form.elements.namedItem(nome) as HTMLInputElement | HTMLTextAreaElement | null;
  const nome = campo('nome')!;
  const telefone = campo('telefone')!;
  const aceite = campo('aceite') as HTMLInputElement;
  const mensagem = campo('mensagem')!;
  const area = campo('area')!;
  const ordem: Record<string, HTMLInputElement | HTMLTextAreaElement> = { nome, telefone, aceite };

  function limpar(chave: string): void {
    const el = ordem[chave];
    const erro = form!.querySelector<HTMLElement>(`#erro-${chave}`);
    if (!erro) return;
    erro.hidden = true;
    erro.textContent = '';
    el.removeAttribute('aria-invalid');
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter((i) => i && i !== erro.id);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  }

  function mostrar(chave: string, texto: string): void {
    const el = ordem[chave];
    const erro = form!.querySelector<HTMLElement>(`#erro-${chave}`)!;
    erro.textContent = texto;
    erro.hidden = false;
    el.setAttribute('aria-invalid', 'true');
    const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
    if (!ids.includes(erro.id)) el.setAttribute('aria-describedby', [...ids, erro.id].join(' '));
  }

  form.addEventListener('submit', (evento) => {
    const erros = validarFormulario({
      nome: nome.value,
      telefone: telefone.value,
      area: area.value,
      mensagem: mensagem.value,
      aceite: aceite.checked,
    });
    for (const chave of Object.keys(ordem)) limpar(chave);
    const chaves = Object.keys(ordem).filter((c) => c in erros);
    if (!chaves.length) {
      // Tudo certo: o POST acontece normalmente. A marca diz à página /obrigado que houve um envio.
      try {
        sessionStorage.setItem(CHAVE_LEAD, '1');
      } catch {
        // Sem sessionStorage, o evento simplesmente não é enviado.
      }
      return;
    }
    evento.preventDefault();
    for (const c of chaves) mostrar(c, erros[c] ?? mensagensErro[c as keyof typeof mensagensErro]);
    ordem[chaves[0]!]!.focus();
  });

  // Quem corrige o campo vê o aviso sair.
  for (const chave of Object.keys(ordem)) {
    ordem[chave]!.addEventListener(chave === 'aceite' ? 'change' : 'input', () => limpar(chave));
  }

  // Máscara leve: (DD) 9XXXX-XXXX. Um 0 no começo é retirado, e um 55 de país no começo, com 12 ou 13 dígitos, é retirado.
  telefone.addEventListener('input', () => {
    let d = telefone.value.replace(/\D/g, '').replace(/^0/, '');
    if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
    d = d.slice(0, 11);
    let saida = d;
    if (d.length > 10) saida = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    else if (d.length > 6) saida = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    else if (d.length > 2) saida = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else if (d.length > 0) saida = `(${d}`;
    telefone.value = saida;
  });

  // Contador de caracteres da mensagem (só existe com JavaScript).
  const contador = form.querySelector<HTMLElement>('[data-contador]');
  if (contador) {
    const limite = (mensagem as HTMLTextAreaElement).maxLength;
    const atualizar = () => {
      contador.textContent = `${mensagem.value.length}/${limite}`;
    };
    contador.hidden = false;
    mensagem.addEventListener('input', atualizar);
    atualizar();
  }
}
