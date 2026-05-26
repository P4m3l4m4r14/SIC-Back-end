import { IUserRepository } from '../../../../domain/repositories/IUserRepository';
import { User } from '../../../../domain/entities/User';
import { supabase } from '../supabaseClient';

export class SupabaseUserRepository implements IUserRepository {
  public async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('User')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return new User({
      id: data.user_id,
      cpf: data.cpf,
      name: data.name,
      email: data.email,
      senha: data.senha,
      username: data.username,
      subscriptionDate: data.subscription_date ? new Date(data.subscription_date) : undefined,
      evaluation: data.evaluation ? Number(data.evaluation) : undefined,
      evaluationMedia: data.evaluation_media ? Number(data.evaluation_media) : undefined,
      bornDate: data.born_date ? new Date(data.born_date) : undefined,
      age: data.age,
      fone: data.fone,
    });
  }
}
