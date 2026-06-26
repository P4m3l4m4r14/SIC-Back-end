import { Request, Response, NextFunction } from 'express';
import { createMocks } from 'node-mocks-http';
import { describe, expect, it, jest } from '@jest/globals';
import { register, login } from '../src/controllers/userController'; 
import { supabase, User } from '../src/models/userModel';
import bcrypt from 'bcryptjs';

jest.mock('../src/models/userModel', () => ({
  supabase: {
    auth: {
      admin: { createUser: jest.fn() },
      signInWithPassword: jest.fn()
    },
    from: jest.fn().mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockResolvedValue({ data: [{}], error: null } as never)
      }),
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: null, error: null } as never)
        })
      })
    })
  },
  User: {
    findByEmail: jest.fn(),
    findByUsername: jest.fn(),
    findByCPF: jest.fn()
  }
}));

jest.mock('bcryptjs', () => ({
  compare: jest.fn()
}));

describe('Testes Unitários do Controller de Usuário - Cadastro', () => {
  // dados faltando
  it('Deve retornar Status 400 se dados obrigatórios estiverem faltando', async () => {
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: 'teste@sic.com',
        name: 'Maria Silva',
        cpf: '111.222.333-44',
        fone: '88999999999'
      }
    });
    const next = jest.fn() as NextFunction;

    await register(req, res, next); 

    expect(res.statusCode).toBe(400);
    
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });

  it('Deve retornar Status 400 se o CPF não for informado', async () => {
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: 'teste@sic.com',
        name: 'Teste testado',
        fone: '88999999999',
        senha: 'senha123',
        bornDate: "2002-10-10",
        profilePhoto: "https://example.com/profile.jpg"
      }
    });
    const next = jest.fn() as NextFunction;

    await register(req, res, next);

    expect(res.statusCode).toBe(400);
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });

  it('Deve retornar Status 400 se o nome de usuário não for informado', async () => {
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: 'teste@sic.com',
        name: 'Teste testado',
        cpf: '111.222.333-44',
        fone: '88999999999',
        senha: 'senha123',
        bornDate: "2002-10-10",
        profilePhoto: "https://example.com/profile.jpg"
      }
    });
    const next = jest.fn() as NextFunction;

    await register(req, res, next);

    expect(res.statusCode).toBe(400);
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });

  // informações repetidas
  it('Deve retornar Status 400 se o CPF já estiver cadastrado', async () => {
    (supabase.auth.admin.createUser as jest.Mock<any>).mockResolvedValueOnce({
      data: { user: null },
      error: { 
        message: 'CPF ja cadastrado.',
        status: 400 
      } 
    });
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: 'teste@sic.com',
        name: 'Maria Silva',
        cpf: '111.222.333-44',
        fone: '88999999999',
        senha: 'senha123',
        username: "pessoa01",
        bornDate: "2002-10-10",
        profilePhoto: "https://example.com/profile.jpg"
      }
    });

    const next = jest.fn() as NextFunction;

    await register(req, res, next); 

    expect(res.statusCode).toBe(400);

    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');

  });

  it('Deve retornar Status 400 se o e-mail já estiver cadastrado', async () => {
    (supabase.auth.admin.createUser as jest.Mock<any>).mockResolvedValueOnce({
      data: { user: null },
      error: { 
        message: 'E-mail ja cadastrado.',
        status: 400 
      } 
    });

    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: 'teste@sic.com',
        name: 'Maria Silva',
        cpf: '111.222.333-44',
        fone: '88999999999',
        senha: 'senha123',
        username: "mariasilva",
        bornDate: "2002-10-10",
        profilePhoto: "https://example.com/profile.jpg"
      }
    });
    const next = jest.fn() as NextFunction;

    await register(req, res, next);

    expect(res.statusCode).toBe(400);

    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });

  it('Deve retornar Status 400 se o nome de usuário já estiver cadastrado', async () => {
    (supabase.auth.admin.createUser as jest.Mock<any>).mockResolvedValueOnce({
      data: { user: null },
      error: { 
        message: 'Nome de usuario ja cadastrado.',
        status: 400 
      }
    });
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: "pessoa01@sic.com",
        senha: "senha",
        name: "Pessoa01",
        username: "pessoa01",
        cpf: "000.457.788-10",
        bornDate: "2002-10-10",
        fone: "88999989999",
        profilePhoto: "https://example.com/profile.jpg"
      }
    });
    const next = jest.fn() as NextFunction;

    await register(req, res, next);

    expect(res.statusCode).toBe(400);
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');

  });

});

describe('Testes Unitários do Controller de Usuário - Login', () => {
  it('Deve retornar Status 200 se o login por e-mail for bem-sucedido', async () => {
    (User.findByEmail as jest.Mock<any>).mockResolvedValueOnce({
      id: 1,
      email: 'teste@sic.com',
      username: 'testeuser',
      senha: 'hash_seguro_do_banco'
    });

    (bcrypt.compare as jest.Mock<any>).mockResolvedValueOnce(true);

    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        email: "teste@sic.com",
        senha: "senha123"
      }
    });

    const next = jest.fn() as NextFunction;
    await login(req, res, next);

    expect(res.statusCode).toBe(200);
  });

  it('Deve retornar Status 200 se o login por username for bem-sucedido', async () => {
    (User.findByUsername as jest.Mock<any>).mockResolvedValueOnce({
      id: 1,
      email: 'teste@sic.com',
      username: 'testeuser',
      senha: 'hash_seguro_do_banco'
    });

    (bcrypt.compare as jest.Mock<any>).mockResolvedValueOnce(true);

    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        username: "testeuser",
        senha: "senha123"
      }
    });

    const next = jest.fn() as NextFunction;
    await login(req, res, next);

    expect(res.statusCode).toBe(200);
  });

  it('Deve retornar Status 401 se não for a senha correta', async () => {
    (supabase.auth.admin.createUser as jest.Mock<any>).mockResolvedValueOnce({
       data: { user: { 
        id: 'uuid-falso-123',
        email: 'teste@sic.com',
        username: 'testeuser',
        senha: 'senha1234'
      } }, 
      error: null 
    });
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        username: "testeuser",
        senha: "senha123"
      }
    });

    const next = jest.fn() as NextFunction;

    await login(req, res, next);

    expect(res.statusCode).toBe(401);
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });

  it('Deve retornar Status 400 se o e-mail ou nome de usuário não for informado', async () => {
    const { req, res } = createMocks<Request, Response>({
      method: 'POST',
      body: {
        senha: "senha123"
      }
    });

    const next = jest.fn() as NextFunction;

    await login(req, res, next);

    expect(res.statusCode).toBe(400);
    const responseData = res._getJSONData();
    expect(responseData.status).toBe('error');
  });
});