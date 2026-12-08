import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const params = vi.hoisted(() => ({ valor: new URLSearchParams() }));
const servicos = vi.hoisted(() => ({
  entrarComSenha: vi.fn(),
  enviarLinkMagico: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useSearchParams: () => params.valor,
}));
vi.mock('@/services/auth', () => servicos);

import LoginPage from './page';

const assign = vi.fn();

function preencher() {
  fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@b.com' } });
  fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'segredo' } });
}

describe('página de login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    params.valor = new URLSearchParams();
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...window.location, assign },
    });
  });

  it('mostra o erro quando a senha está errada', async () => {
    servicos.entrarComSenha.mockRejectedValue(new Error('E-mail ou senha inválidos.'));
    render(<LoginPage />);
    preencher();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com senha' }));
    expect((await screen.findByRole('alert')).textContent).toBe('E-mail ou senha inválidos.');
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Entrar com senha' })).toBeTruthy();
  });

  it('mostra mensagem genérica se a exceção não for um Error', async () => {
    servicos.entrarComSenha.mockRejectedValue('boom');
    render(<LoginPage />);
    preencher();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com senha' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Não foi possível entrar.');
  });

  it('mostra estado de carregando e redireciona para o next', async () => {
    params.valor = new URLSearchParams('next=/tarefas');
    let resolver: () => void = () => {};
    servicos.entrarComSenha.mockReturnValue(
      new Promise<void>((r) => {
        resolver = r;
      }),
    );
    render(<LoginPage />);
    preencher();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com senha' }));
    expect(await screen.findByRole('button', { name: 'Entrando…' })).toBeTruthy();
    resolver();
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/tarefas'));
  });

  it('sem next válido vai para o destino padrão', async () => {
    servicos.entrarComSenha.mockResolvedValue(undefined);
    render(<LoginPage />);
    preencher();
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com senha' }));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/docs'));
  });

  it('link mágico: pede e-mail e mostra erro do serviço', async () => {
    servicos.enviarLinkMagico.mockRejectedValue(new Error('Muitas tentativas.'));
    render(<LoginPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Receber link mágico' }));
    expect((await screen.findByRole('alert')).textContent).toBe('Informe seu e-mail primeiro.');
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'a@b.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Receber link mágico' }));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Muitas tentativas.'));
  });
});
