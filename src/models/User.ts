export interface User {
  id: number;
  username: string;
  password: string;
  email: string;
  first_name: string;
  last_name: string;
  gender?: 'male' | 'female';
  image?: string;
  created_at: Date;
  updated_at: Date;
}

export interface SafeUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: 'male' | 'female';
  image?: string;
}

export interface CreateUserData {
  username: string;
  password: string;
  email: string;
  first_name: string;
  last_name: string;
  gender?: 'male' | 'female';
  image?: string;
}