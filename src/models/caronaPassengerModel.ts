import { supabase } from '../config/supabaseClient';

export interface ICaronaPassengerAttributes {
  caronaId: number;
  passengerId: number;
}

export class CaronaPassenger implements ICaronaPassengerAttributes {
  public readonly caronaId: number;
  public readonly passengerId: number;

  constructor(props: ICaronaPassengerAttributes) {
    this.caronaId = props.caronaId;
    this.passengerId = props.passengerId;
  }

  public static async find(caronaId: number, passengerId: number): Promise<CaronaPassenger | null> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .select('*')
      .eq('carona_id', caronaId)
      .eq('passenger_id', passengerId)
      .maybeSingle();

    return error || !data ? null : CaronaPassenger.fromData(data);
  }

  public static async create(caronaId: number, passengerId: number): Promise<CaronaPassenger> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .insert({ carona_id: caronaId, passenger_id: passengerId })
      .select()
      .single();

    if (error) throw error;
    return CaronaPassenger.fromData(data);
  }

  public static async listByCarona(caronaId: number): Promise<CaronaPassenger[]> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .select('*')
      .eq('carona_id', caronaId);

    if (error) throw error;
    return (data ?? []).map(CaronaPassenger.fromData);
  }

  private static fromData(data: any): CaronaPassenger {
    return new CaronaPassenger({
      caronaId: Number(data.carona_id),
      passengerId: Number(data.passenger_id),
    });
  }
}