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

export interface ICaronaDetalhada extends ICaronaAtributos {
  driverName?: string;
  carName?: string;
  plate?: string;
  requestedPassengers: number;
  acceptedPassengers: number;
  availableSeats: number;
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

  public static async listDetailed(filters: ICaronaFilters = {}): Promise<ICaronaDetalhada[]> {
    const caronas = await Carona.list(filters);
    return Carona.enrich(caronas);
  }

  public static async listDetailedByIds(ids: string[]): Promise<ICaronaDetalhada[]> {
    const uniqueIds = [...new Set(ids.filter(Boolean))];

    if (uniqueIds.length === 0) {
      return [];
    }

    const { data, error } = await supabase
      .from('carona')
      .select('*')
      .in('carona_id', uniqueIds)
      .order('date', { ascending: true })
      .order('hour', { ascending: true });

    if (error) {
      throw error;
    }

    return Carona.enrich((data || []).map(Carona.fromData));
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

  private static async enrich(caronas: Carona[]): Promise<ICaronaDetalhada[]> {
    if (caronas.length === 0) {
      return [];
    }

    const driverIds = [...new Set(caronas.map((carona) => carona.idMotorista).filter(Boolean))];
    const carIds = [...new Set(caronas.map((carona) => carona.idCarro).filter(Boolean))];
    const caronaIds = [...new Set(caronas.map((carona) => carona.idCarona).filter(Boolean))] as string[];

    const [driversResult, carsResult, requestsResult] = await Promise.all([
      driverIds.length
        ? supabase.from('driver').select('driver_id, user_id').in('driver_id', driverIds)
        : Promise.resolve({ data: [], error: null }),
      carIds.length
        ? supabase.from('carro').select('car_id, car_name, plate').in('car_id', carIds)
        : Promise.resolve({ data: [], error: null }),
      caronaIds.length
        ? supabase.from('carona_passengers').select('*').in('carona_id', caronaIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (driversResult.error) throw driversResult.error;
    if (carsResult.error) throw carsResult.error;
    if (requestsResult.error) throw requestsResult.error;

    const drivers = driversResult.data ?? [];
    const userIds = [...new Set(drivers.map((driver: any) => driver.user_id).filter(Boolean))];
    const usersResult = userIds.length
      ? await supabase.from('User').select('user_id, name').in('user_id', userIds)
      : { data: [], error: null };

    if (usersResult.error) throw usersResult.error;

    const driversById = new Map(drivers.map((driver: any) => [driver.driver_id, driver]));
    const usersById = new Map((usersResult.data ?? []).map((user: any) => [user.user_id, user]));
    const carsById = new Map((carsResult.data ?? []).map((car: any) => [car.car_id, car]));
    const requestStatsByCarona = new Map<string, { requested: number; accepted: number }>();

    for (const request of requestsResult.data ?? []) {
      const caronaId = request.carona_id;
      const requestStatus = request.status ?? 'pendente';
      const stats = requestStatsByCarona.get(caronaId) ?? { requested: 0, accepted: 0 };

      if (requestStatus !== 'recusado') {
        stats.requested += 1;
      }

      if (requestStatus === 'aceito') {
        stats.accepted += 1;
      }

      requestStatsByCarona.set(caronaId, stats);
    }

    return caronas.map((carona) => {
      const driver = driversById.get(carona.idMotorista);
      const user = driver ? usersById.get(driver.user_id) : undefined;
      const car = carsById.get(carona.idCarro);
      const stats = carona.idCarona ? requestStatsByCarona.get(carona.idCarona) : undefined;
      const totalSeats = carona.maxPassageiros ?? 4;
      const acceptedPassengers = stats?.accepted ?? 0;

      return {
        idCarona: carona.idCarona,
        idMotorista: carona.idMotorista,
        idCarro: carona.idCarro,
        status: carona.status,
        avaliacaoPassageiro: carona.avaliacaoPassageiro,
        avaliacaoMotorista: carona.avaliacaoMotorista,
        valorPorPassageiro: carona.valorPorPassageiro,
        kmRodados: carona.kmRodados,
        maxPassageiros: totalSeats,
        cepInicial: carona.cepInicial,
        cepFinal: carona.cepFinal,
        dataCarona: carona.dataCarona,
        horaCarona: carona.horaCarona,
        driverName: user?.name,
        carName: car?.car_name,
        plate: car?.plate,
        requestedPassengers: stats?.requested ?? 0,
        acceptedPassengers,
        availableSeats: Math.max(totalSeats - acceptedPassengers, 0),
      };
    });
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