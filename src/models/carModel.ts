import { randomUUID } from 'crypto';
import { supabase } from '../config/supabaseClient';

export interface ICarAttributes {
  carId: string;
  carName?: string;
  maxPassengers?: number;
  plate: string;
  driverId: string;
  crlv?: string;
  kmPerL?: number;
}

export class Car implements ICarAttributes {
  public readonly carId: string;
  public readonly carName?: string;
  public readonly maxPassengers?: number;
  public readonly plate: string;
  public readonly driverId: string;
  public readonly crlv?: string;
  public readonly kmPerL?: number;

  constructor(props: ICarAttributes) {
    this.carId = props.carId;
    this.carName = props.carName;
    this.maxPassengers = props.maxPassengers;
    this.plate = props.plate;
    this.driverId = props.driverId;
    this.crlv = props.crlv;
    this.kmPerL = props.kmPerL;
  }

  public static async findByPlate(plate: string): Promise<Car | null> {
    const { data, error } = await supabase.from('carro').select('*').eq('plate', plate).maybeSingle();
    return error || !data ? null : Car.fromData(data);
  }

  public static async create(props: Omit<ICarAttributes, 'carId'>): Promise<Car> {
    const { data, error } = await supabase.from('carro').insert({
      car_id: randomUUID(),
      car_name: props.carName,
      max_passengers: props.maxPassengers,
      plate: props.plate,
      driver_id: props.driverId,
      crlv: props.crlv,
      km_per_l: props.kmPerL,
    }).select().single();

    if (error) throw error;
    return Car.fromData(data);
  }

  public static async findById(carId: string): Promise<Car | null> {
    const { data, error } = await supabase.from('carro').select('*').eq('car_id', carId).maybeSingle();
    return error || !data ? null : Car.fromData(data);
  }

  private static fromData(data: any): Car {
    return new Car({
      carId: data.car_id,
      carName: data.car_name,
      maxPassengers: data.max_passengers,
      plate: data.plate,
      driverId: data.driver_id,
      crlv: data.crlv,
      kmPerL: data.km_per_l,
    });
  }
}
