import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel';
import { supabase } from '../config/supabaseClient';
import { error } from 'node:console';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, senha, username } = req.body;

    if((!username && !senha) || (!senha && !email)){
      res.status(400).json({ status: 'error', message: 'Informe seu e-mail ou nome de usuÃ¡rio e a sua senha' });
      return;
    }

    let user = null;

    if(email){
      user = await User.findByEmail(email);
    }else if(username){
      user = await User.findByUsername(username);
    }

    if (!user) {
      res.status(401).json({ status: 'error', message: 'Credenciais incorretas' });
      return;
    }

    if (!user.senha) {
      res.status(400).json({ status: 'error', message: 'Senha nÃƒÂ£o cadastrada para este usuÃƒÂ¡rio.' });
      return;
    }

    const passwordMatched = await bcrypt.compare(senha, user.senha);

    if (!passwordMatched) {
      res.status(401).json({ status: 'error', message: 'E-mail ou senha incorretos.' });
      return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is missing.');
    }

    const token = jwt.sign(
      { id: user.id, sub: user.id, email: user.email },
      secret,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        username: user.username,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try{
    const {email, username, senha, name, cpf, fone, profilePhoto, bornDate} = req.body;

    if(!email || !senha || !name || !cpf || !bornDate || !username){
      res.status(400).json({error: 'HÃƒÂ¡ dados faltando!'})
    }

    if(!profilePhoto){
      res.status(400).json({error: 'Foto de perfil ÃƒÂ© obrigatÃƒÂ³ria'})
    }

    if(await User.findByEmail(email)){
      res.status(400).json({error: 'E-mail jÃƒÂ¡ cadastrado'})
    }
    if(await User.findByUsername(username)){
      res.status(400).json({error: 'Nome de usuÃƒÂ¡rio jÃƒÂ¡ cadastrado'})
    }
    if(await User.findByCPF(cpf)){
      res.status(400).json({error: 'CPF jÃƒÂ¡ cadastrado'})
    }

    const {data: authData, error: authError} = await supabase.auth.admin.createUser({
      email: email,
      password: senha,
      email_confirm: true,
    });

    if(authError){
      res.status(400).json({ status: 'error', erro: authError.message });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const senhaCriptografada = await bcrypt.hash(senha, salt);

    const {data: userData, error: dbError} = await supabase
      .from('User')
      .insert([
        {
          user_id: authData.user.id,
          email: email,
          username: username,
          senha: senhaCriptografada,
          name: name,
          cpf: cpf,
          born_date: bornDate,
          fone: fone,
          profile_photo: profilePhoto,
        }
      ])
      .select();
    
    if (dbError){
      res.status(400).json({ status: 'error', erro: dbError.message});
      return;
    }

    const newuser = userData[0];

    res.status(201).json({
      status: 'success',
      message: 'UsuÃƒÂ¡rio cadastrado com sucesso!',
      user:{
        id: newuser.user_id,
        name: newuser.name,
      }
    });

  }catch (error) {
    next(error);
  }
}
