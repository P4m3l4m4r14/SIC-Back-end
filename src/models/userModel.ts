import { supabase } from "../config/supabaseClient";

export interface IUserAttributes {
  id: string;
  cpf: string;
  name: string;
  email: string;
  senha?: string;
  username?: string;
  subscriptionDate?: Date;
  evaluation?: number;
  evaluationMedia?: number;
  bornDate?: Date;
  age?: number;
  fone?: string;
  profilePhoto?: string;
}

export class User implements IUserAttributes {
  public readonly id: string;
  public readonly cpf: string;
  public readonly name: string;
  public readonly email: string;
  public readonly senha?: string;
  public readonly username?: string;
  public readonly subscriptionDate?: Date;
  public readonly evaluation?: number;
  public readonly evaluationMedia?: number;
  public readonly bornDate?: Date;
  public readonly age?: number;
  public readonly fone?: string;
  public readonly profilePhoto?: string;

  constructor(props: IUserAttributes) {
    this.id = props.id;
    this.cpf = props.cpf;
    this.name = props.name;
    this.email = props.email;
    this.senha = props.senha;
    this.username = props.username;
    this.subscriptionDate = props.subscriptionDate;
    this.evaluation = props.evaluation;
    this.evaluationMedia = props.evaluationMedia;
    this.bornDate = props.bornDate;
    this.age = props.age;
    this.fone = props.fone;
    this.profilePhoto = props.profilePhoto;
  }

  public static async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('User')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return User.fromData(data);
  }

  public static async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('User')
      .select('*')
      .eq('user_id', id)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return User.fromData(data);
  }

  public static async findByUsername(username: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('User')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return User.fromData(data);
  }

  public static async findByCPF(cpf: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('User')
      .select('*')
      .eq('cpf', cpf)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return User.fromData(data);
  }

  private static fromData(data: any): User {
    return new User({
      id: data.user_id ?? data.id,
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
      profilePhoto: data.profile_photo,
    });
  }
}

export { supabase };
