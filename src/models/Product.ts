export interface Product {
  id: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  image?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateProductData {
  name: string;
  description?: string;
  price: number;
  stock: number;
  image?: string;
}