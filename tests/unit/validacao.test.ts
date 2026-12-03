import { describe, expect, it } from 'vitest';
import { telefoneValido, validarFormulario } from '../../src/lib/validacao';

describe('telefoneValido', () => {
  it.each(['(55) 99188-8782', '55991888782', '+55 55 99188-8782', '5599188878'])('aceita %s', (v) => {
    expect(telefoneValido(v)).toBe(true);
  });
  it.each(['0 55 99188-8782', '055991888782', '0 (55) 9188-8782'])('aceita o 0 inicial em %s', (v) => {
    expect(telefoneValido(v)).toBe(true);
  });
  it.each(['123', 'abc', ''])('recusa %j', (v) => {
    expect(telefoneValido(v)).toBe(false);
  });
});

describe('validarFormulario', () => {
  it('aponta nome, telefone e aceite', () => {
    const erros = validarFormulario({ nome: '', telefone: '1', area: '', mensagem: '', aceite: false });
    expect(Object.keys(erros).sort()).toEqual(['aceite', 'nome', 'telefone']);
    expect(erros.nome).toBe('Escreva seu nome.');
    expect(erros.telefone).toBe('Informe um telefone com DDD.');
    expect(erros.aceite).toBe('Marque que leu a política de privacidade.');
  });
  it('não aponta nada quando está tudo certo', () => {
    expect(
      validarFormulario({ nome: 'Ana', telefone: '(55) 99188-8782', area: '', mensagem: '', aceite: true }),
    ).toEqual({});
  });
  it('trata nome só com espaços como vazio', () => {
    expect(validarFormulario({ nome: '   ', telefone: '55991888782', area: '', mensagem: '', aceite: true })).toHaveProperty('nome');
  });
});
