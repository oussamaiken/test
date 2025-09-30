export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category: string;
  inStock: boolean;
  variants?: Variant[];
}

export interface Variant {
  id: number;
  name: string;
  value: string;
}