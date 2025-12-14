export interface LoginFormProps {
    email: string;
    password: string;
    remember: boolean
};

export interface SignupFormProps {
    first_name: string;
    last_name: string;
    id_num: string;
    year_grad: string;
    email: string;
    verified: boolean
    password: string;
    password2: string;
    admin: boolean;
};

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