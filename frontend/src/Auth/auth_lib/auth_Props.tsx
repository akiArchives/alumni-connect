export interface LoginFormProps {
  email: string;
  password: string;
  remember: boolean;
}

export interface SignupFormProps {
  first_name: string;
  last_name: string;
  id_num: string;
  year_grad: string;
  program_code: string;
  email: string;
  verified: boolean;
  password: string;
  password2: string;
  admin: boolean;
}

export interface SignUpMessageProps {
  msg?: string;
  error?: string;
  idError?: string;
}

export interface LoginResponse {
  msg?: string;
  email?: string;
  password?: string;
}

export interface User {
  name: string;
  email: string;
  id_num: string;
  year_grad: string;
  first_name: string;
  last_name: string;
  program_code: string;
  status: "unverified" | "verified" | "admin";
  is_admin: boolean;
  date_created: string;
}
