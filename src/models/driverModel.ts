import { supabase } from '../config/supabaseClient';

export class Cnh {
  public static async findByNumber(cnhNumber: string): Promise<unknown | null> {
    const { data, error } = await supabase.from('cnh').select('*').eq('cnh_number', cnhNumber).maybeSingle();
    return error ? null : data;
  }

  public static async create(cnhNumber: string, picFront?: string, picBack?: string, expiredDate?: string): Promise<void> {
    const { error } = await supabase.from('cnh').insert({ cnh_number: cnhNumber, pic_front: picFront, pic_back: picBack, expired_date: expiredDate });
    if (error) throw error;
  }
}

export interface IDriverAttributes {
  id: string;
  userId: string;
  cnhNumber: string;
  carId?: number;
}

export class Driver implements IDriverAttributes {
  public readonly id: string;
  public readonly userId: string;
  public readonly cnhNumber: string;
  public readonly carId?: number;

  constructor(props: IDriverAttributes) {
    this.id = props.id;
    this.userId = props.userId;
    this.cnhNumber = props.cnhNumber;
    this.carId = props.carId;
  }

  public static async findById(id: string): Promise<Driver | null> {
    const { data, error } = await supabase.from('driver').select('*').eq('id', id).maybeSingle();
    return error || !data ? null : new Driver({ id: data.id, userId: data.user_id, cnhNumber: data.cnh_number, carId: data.car_id });
  }

  public static async findByUserId(userId: string): Promise<Driver | null> {
    const { data, error } = await supabase.from('driver').select('*').eq('user_id', userId).maybeSingle();
    return error || !data ? null : new Driver({ id: data.id, userId: data.user_id, cnhNumber: data.cnh_number, carId: data.car_id });
  }

  public static async create(userId: string, cnhNumber: string): Promise<Driver> {
    const { data, error } = await supabase.from('driver').insert({ user_id: userId, cnh_number: cnhNumber }).select().single();
    if (error) throw error;
    return new Driver({ id: data.id, userId: data.user_id, cnhNumber: data.cnh_number, carId: data.car_id });
  }

  public static async updateCarId(id: string, carId: number): Promise<void> {
    const { error } = await supabase.from('driver').update({ car_id: carId }).eq('id', id);
    if (error) throw error;
  }
}
