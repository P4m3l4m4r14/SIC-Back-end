import { randomUUID } from 'crypto';
import { supabase } from '../config/supabaseClient';

export type CaronaPassengerStatus = 'pendente' | 'aceito' | 'recusado';

export interface ICaronaPassengerAttributes {
  id?: string;
  caronaId: string;
  passengerId: string;
  status?: CaronaPassengerStatus;
}

export class CaronaPassenger implements ICaronaPassengerAttributes {
  public readonly id?: string;
  public readonly caronaId: string;
  public readonly passengerId: string;
  public readonly status?: CaronaPassengerStatus;

  constructor(props: ICaronaPassengerAttributes) {
    this.id = props.id;
    this.caronaId = props.caronaId;
    this.passengerId = props.passengerId;
    this.status = props.status;
  }

  public static async find(caronaId: string, passengerId: string): Promise<CaronaPassenger | null> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .select('*')
      .eq('carona_id', caronaId)
      .eq('passenger_id', passengerId)
      .maybeSingle();

    return error || !data ? null : CaronaPassenger.fromData(data);
  }

  public static async create(caronaId: string, passengerId: string): Promise<CaronaPassenger> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .insert({ carona_passengers_id: randomUUID(), carona_id: caronaId, passenger_id: passengerId })
      .select()
      .single();

    if (error) throw error;
    return CaronaPassenger.fromData(data);
  }

  public static async updateStatus(caronaId: string, passengerId: string, status: CaronaPassengerStatus): Promise<CaronaPassenger> {
    const existing = await CaronaPassenger.find(caronaId, passengerId);

    if (!existing) {
      throw new Error('Solicitacao nao encontrada.');
    }

    if (status === 'recusado') {
      const { error } = await supabase
        .from('carona_passengers')
        .delete()
        .eq('carona_id', caronaId)
        .eq('passenger_id', passengerId);

      if (error) throw error;

      return new CaronaPassenger({
        id: existing.id,
        caronaId: existing.caronaId,
        passengerId: existing.passengerId,
        status,
      });
    }

    return new CaronaPassenger({
      id: existing.id,
      caronaId: existing.caronaId,
      passengerId: existing.passengerId,
      status,
    });
  }

  public static async listByCarona(caronaId: string): Promise<CaronaPassenger[]> {
    const { data, error } = await supabase
      .from('carona_passengers')
      .select('*')
      .eq('carona_id', caronaId);

    if (error) throw error;
    return (data ?? []).map(CaronaPassenger.fromData);
  }

  private static fromData(data: any): CaronaPassenger {
    return new CaronaPassenger({
      id: data.carona_passengers_id ?? data.id,
      caronaId: data.carona_id,
      passengerId: data.passenger_id,
      status: data.status,
    });
  }
}