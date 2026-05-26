export class User {
  public readonly id: number;
  public readonly cpf: string;
  public readonly name: string;
  public readonly email: string;
  public readonly senha?: string; // Optional if we don't want to expose it everywhere
  public readonly username?: string;
  public readonly subscriptionDate?: Date;
  public readonly evaluation?: number;
  public readonly evaluationMedia?: number;
  public readonly bornDate?: Date;
  public readonly age?: number;
  public readonly fone?: string;

  constructor(props: Omit<User, 'id'> & { id: number }) {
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
  }
}
