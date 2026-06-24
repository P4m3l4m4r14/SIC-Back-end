import { randomUUID } from 'crypto';
import { supabase } from '../config/supabaseClient';

export interface ICaronaAtributos {
  idCarona?: string;
  idMotorista: string;
  idCarro: string;
  status?: string;
  avaliacaoPassageiro?: number;
  avaliacaoMotorista?: number;
  valorPorPassageiro?: number;
  kmRodados?: number;
  maxPassageiros?: number;
  cepInicial?: string;
  cepFinal?: string;
  dataCarona?: string;
  horaCarona?: string;
}

export interface ICaronaFilters {
  origem?: string;
  destino?: string;
  data?: string;
  status?: string;
  driverId?: string;
}

export class Carona implements ICaronaAtributos {
  public readonly idCarona?: string;
  public readonly idMotorista: string;
  public readonly idCarro: string;
  public readonly status?: string;
  public readonly avaliacaoPassageiro?: number;
  public readonly avaliacaoMotorista?: number;
  public readonly valorPorPassageiro?: number;
  public readonly kmRodados?: number;
  public readonly maxPassageiros?: number;
  public readonly cepInicial?: string;
  public readonly cepFinal?: string;
  public readonly dataCarona?: string;
  public readonly horaCarona?: string;

  constructor(props: ICaronaAtributos) {
    this.idCarona = props.idCarona;
    this.idMotorista = props.idMotorista;
    this.idCarro = props.idCarro;
    this.status = props.status;
    this.avaliacaoPassageiro = props.avaliacaoPassageiro;
    this.avaliacaoMotorista = props.avaliacaoMotorista;
    this.valorPorPassageiro = props.valorPorPassageiro;
    this.kmRodados = props.kmRodados;
    this.maxPassageiros = props.maxPassageiros;
    this.cepInicial = props.cepInicial;
    this.cepFinal = props.cepFinal;
    this.dataCarona = props.dataCarona;
    this.horaCarona = props.horaCarona;
  }

  public static async findById(idCarona: string): Promise<Carona | null> {
    const { data, error } = await supabase
      .from('carona')
      .select('*')
      .eq('carona_id', idCarona)
      .maybeSingle();

    return error || !data ? null : Carona.fromData(data);
  }

  public static async list(filters: ICaronaFilters = {}): Promise<Carona[]> {
    let query = supabase
      .from('carona')
      .select('*')
      .order('date', { ascending: true })
      .order('hour', { ascending: true });

    const status = filters.status?.trim();
    if (status && status !== 'all' && status !== 'todas') {
      query = query.eq('status', status);
    } else if (!status) {
      query = query.eq('status', 'pendente');
    }

    if (filters.origem?.trim()) {
      query = query.ilike('cep_inicial', `%${filters.origem.trim()}%`);
    }

    if (filters.destino?.trim()) {
      query = query.ilike('cep_final', `%${filters.destino.trim()}%`);
    }

    if (filters.data?.trim()) {
      query = query.eq('date', filters.data.trim());
    }

    if (filters.driverId?.trim()) {
      query = query.eq('driver_id', filters.driverId.trim());
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return (data || []).map(Carona.fromData);
  }

  public static async create(props: Omit<ICaronaAtributos, 'idCarona'>): Promise<Carona> {
    const { data, error } = await supabase
      .from('carona')
      .insert({
        carona_id: randomUUID(),
        driver_id: props.idMotorista,
        car_id: props.idCarro,
        status: props.status || 'pendente',
        value_per_passenger: props.valorPorPassageiro,
        km_rodados: props.kmRodados,
        max_passengers: props.maxPassageiros,
        cep_inicial: props.cepInicial,
        cep_final: props.cepFinal,
        date: props.dataCarona,
        hour: props.horaCarona,
      })
      .select()
      .single();

    if (error) throw error;
    return Carona.fromData(data);
  }

  public static async updateStatus(idCarona: string, status: string): Promise<Carona> {
    const { data, error } = await supabase
      .from('carona')
      .update({ status })
      .eq('carona_id', idCarona)
      .select()
      .single();

    if (error) throw error;
    return Carona.fromData(data);
  }

  private static fromData(data: any): Carona {
    return new Carona({
      idCarona: data.carona_id,
      idMotorista: data.driver_id,
      idCarro: data.car_id,
      status: data.status,
      avaliacaoPassageiro: data.evaluation_passenger ? Number(data.evaluation_passenger) : undefined,
      avaliacaoMotorista: data.evaluation_driver ? Number(data.evaluation_driver) : undefined,
      valorPorPassageiro: data.value_per_passenger ? Number(data.value_per_passenger) : undefined,
      kmRodados: data.km_rodados ? Number(data.km_rodados) : undefined,
      maxPassageiros: data.max_passengers !== null && data.max_passengers !== undefined ? Number(data.max_passengers) : undefined,
      cepInicial: data.cep_inicial,
      cepFinal: data.cep_final,
      dataCarona: data.date,
      horaCarona: data.hour,
    });
  }
}
