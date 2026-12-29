export interface User {
  id: string
  name: string
  email: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  user: User
}

export interface MeData {
  me: User
}

export interface LoginData {
  login: AuthResponse
}

export interface RegisterData {
  register: AuthResponse
}

export interface LogoutData {
  logout: boolean
}