export interface ILoginRequestDTO {
  email: string;
  senha:  string;
}

export interface ILoginResponseDTO {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    cpf: string;
    username?: string;
  };
}
