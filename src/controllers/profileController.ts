import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/userModel';
import { supabase } from '../config/supabaseClient';
import { CustomRequest } from '../middleware/authMiddleware';

export async function editPassword(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { senhaAntiga, senhaNova } = req.body;
    const userId = req.userId;

    if (!userId) {
      res.status(400).json({ status: 'error', message: 'Informe o ID do usuario.' });
      return;
    }

    const user = await User.findById(userId);
    if (!user || !user.senha) {
      res.status(404).json({ status: 'error', message: 'Usuario nao encontrado.' });
      return;
    }

    if (!senhaAntiga) {
      res.status(400).json({ status: 'error', message: 'A senha atual e obrigatoria.' });
      return;
    }

    const validPassword = await bcrypt.compare(senhaAntiga, user.senha);
    if (!validPassword) {
      res.status(401).json({ status: 'error', message: 'A senha atual esta incorreta.' });
      return;
    }

    if (!senhaNova) {
      res.status(400).json({ status: 'error', message: 'A nova senha e obrigatoria.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(senhaNova, 10);
    const { error } = await supabase
      .from('User')
      .update({ senha: hashedPassword })
      .eq('user_id', userId);

    if (error) {
      throw error;
    }

    res.status(200).json({ status: 'success', message: 'Senha atualizada com sucesso.' });
  } catch (error) {
    next(error);
  }
}

export async function editProfile(req: CustomRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.userId;
    const { fone, profilePhoto, name } = req.body;

    if (!userId) {
      res.status(400).json({ status: 'error', message: 'Informe o ID do usuario.' });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ status: 'error', message: 'Usuario nao encontrado.' });
      return;
    }

    const updateData: Record<string, string> = {};

    if (fone) {
      updateData.fone = fone;
    }

    if (profilePhoto) {
      updateData.profile_photo = profilePhoto;
    }

    if (name) {
      updateData.name = name;
    }

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({ status: 'error', message: 'Informe pelo menos um campo para atualizar.' });
      return;
    }

    const { error } = await supabase
      .from('User')
      .update(updateData)
      .eq('user_id', userId);

    if (error) {
      throw error;
    }

    res.status(200).json({ status: 'success', message: 'Perfil atualizado com sucesso.' });
  } catch (error) {
    next(error);
  }
}