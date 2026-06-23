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
  cepInicial?: string;
  cepFinal?: string;
  dataCarona?: string;
  horaCarona?: string;
  maxPassageiros?: number;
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
  public readonly cepInicial?: string;
  public readonly cepFinal?: string;
  public readonly dataCarona?: string;
  public readonly horaCarona?: string;
  public readonly maxPassageiros?: number;

  constructor(props: ICaronaAtributos) {
    this.idCarona = props.idCarona;
    this.idMotorista = props.idMotorista;
    this.idCarro = props.idCarro;
    this.status = props.status;
    this.avaliacaoPassageiro = props.avaliacaoPassageiro;
    this.avaliacaoMotorista = props.avaliacaoMotorista;
    this.valorPorPassageiro = props.valorPorPassageiro;
    this.kmRodados = props.kmRodados;
    this.cepInicial = props.cepInicial;
    this.cepFinal = props.cepFinal;
    this.dataCarona = props.dataCarona;
    this.horaCarona = props.horaCarona;
    this.maxPassageiros = props.maxPassageiros;
  }

  public static async findById(idCarona: string): Promise<Carona | null> {
    const { data, error } = await supabase
      .from('carona')
      .select('*')
      .eq('carona_id', idCarona)
      .maybeSingle();

    return error || !data ? null : Carona.fromData(data);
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
        cep_inicial: props.cepInicial,
        cep_final: props.cepFinal,
        date: props.dataCarona,
        hour: props.horaCarona,
        max_passengers: props.maxPassageiros,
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
      cepInicial: data.cep_inicial,
      cepFinal: data.cep_final,
      dataCarona: data.date,
      horaCarona: data.hour,
      maxPassageiros: data.max_passengers,
    });
  }
}