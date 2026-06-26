import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel';
import { Driver } from '../models/driverModel';
import { Car } from '../models/carModel';
import { supabase } from '../config/supabaseClient';

async function getDriverSession(userId: string) {
  const driver = await Driver.findByUserId(userId);

  if (!driver) {
    return { driver: undefined, car: undefined };
  }

  const car = driver.carId ? await Car.findById(driver.carId) : null;
  return { driver, car: car ?? undefined };
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, senha, username } = req.body;

    if(!senha || (!username && !email)){
      res.status(400).json({ status: 'error', message: 'Informe seu e-mail ou nome de usuário e a sua senha' });
      return;
    }

    const user = email ? await User.findByEmail(email) : await User.findByUsername(username);

    if (!user) {
      res.status(401).json({ status: 'error', message: 'Credenciais incorretas.' });
      return;
    }

    if (!user.senha) {
      res.status(400).json({ status: 'error', message: 'Senha nao cadastrada para este usuario.' });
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
      { expiresIn: '1d' },
    );

    const { driver, car } = await getDriverSession(user.id);

    res.status(200).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        cpf: user.cpf,
        username: user.username,
        fone: user.fone,
        profilePhoto: user.profilePhoto,
      },
      driver,
      car,
    });
  } catch (error) {
    next(error);
  }
}

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, username, senha, name, cpf, fone, profilePhoto, bornDate } = req.body;

    if (!email || !senha || !name || !cpf || !bornDate || !username) {
      res.status(400).json({ status: 'error', message: 'Ha dados faltando.' });
      return;
    }

    if (!profilePhoto) {
      res.status(400).json({ status: 'error', message: 'Foto de perfil e obrigatoria.' });
      return;
    }

    if (await User.findByEmail(email)) {
      res.status(400).json({ status: 'error', message: 'E-mail ja cadastrado.' });
      return;
    }

    if (await User.findByUsername(username)) {
      res.status(400).json({ status: 'error', message: 'Nome de usuario ja cadastrado.' });
      return;
    }

    if (await User.findByCPF(cpf)) {
      res.status(400).json({ status: 'error', message: 'CPF ja cadastrado.' });
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    });

    if (authError) {
      res.status(400).json({ status: 'error', message: authError.message });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const senhaCriptografada = await bcrypt.hash(senha, salt);

    const { data: userData, error: dbError } = await supabase
      .from('User')
      .insert([
        {
          user_id: authData.user.id,
          email,
          username,
          senha: senhaCriptografada,
          name,
          cpf,
          born_date: bornDate,
          fone,
          profile_photo: profilePhoto,
        },
      ])
      .select();

    if (dbError) {
      res.status(400).json({ status: 'error', message: dbError.message });
      return;
    }

    const newUser = userData[0];

    res.status(201).json({
      status: 'success',
      message: 'Usuario cadastrado com sucesso!',
      user: {
        id: newUser.user_id,
        name: newUser.name,
      },
    });
    return;
  } catch (error) {
    next(error);
  }
}