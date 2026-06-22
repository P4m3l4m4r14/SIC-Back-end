import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/userModel';
import { supabase } from '../config/supabaseClient';


export async function editPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
  try{
    const {senhaAntiga, senhaNova, userId} = req.body;
    let user = null;

    if(userId){
      user = await User.findById(userId);
      if(!user || !user.senha){
        res.status(400).json({error: 'Usuário não encontrado'})
        return;
        }
    }else{
        res.status(400).json({error: 'Informe o ID do usuário'})
        return;
    }
    
    if (!senhaAntiga) {
        res.status(400).json({ status: 'error', message: 'A senha atual é obrigatória.' });
        return;
    }
    const validPassword = await bcrypt.compare(senhaAntiga, user.senha);
    if (!validPassword) {
        res.status(401).json({ status: 'error', message: 'A senha atual está incorreta.' });
        return;
    }

    if (!senhaNova) {
        res.status(400).json({ status: 'error', message: 'A nova senha é obrigatória.' });
        return;
    }

    try{
        const hashedPassword = await bcrypt.hash(senhaNova, 10);

        const { data, error } = await supabase
            .from('User')
            .update({ senha: hashedPassword })
            .eq('id', userId);
        
        if (error) {
            console.error('Erro ao atualizar a senha:', error);
            res.status(500).json({status: 'error', message: 'Erro interno ao atualizar a senha.'});
            return;
        }

        res.status(200).json({status: 'success', message: 'Senha atualizada com sucesso.'});
        return;
    }catch (error) {
    console.error("Erro no servidor:", error);
    res.status(500).json({ status: 'error', message: 'Ocorreu um erro inesperado.' });
    return;
    }
  }catch (error) {
    next(error);
  }
}

export async function editProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try{
    const {fone, profilePhoto, userId} = req.body;

    
  }catch (error) {
    next(error);
  }
}