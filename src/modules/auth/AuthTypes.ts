export type LoginRequestDTO = {
  username: string;
  password: string;
};

export type LoginResponseDTO = {
  token: string;
  user: {
    username?: string;
    name?: string;
    email?: string;
    department?: string;
    title?: string;
    company?: string;
    groups: string[];
  };
};