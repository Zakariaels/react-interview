export type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
};

export const PRODUCTS: Product[] = [
  { id: 1, name: 'Notebook', price: 12, category: 'demo' },
  { id: 2, name: 'Pen', price: 3, category: 'demo' },
  { id: 3, name: 'Backpack', price: 89, category: 'demo' },
  { id: 4, name: 'Headphones', price: 199, category: 'demo' },
  { id: 5, name: 'Mug', price: 15, category: 'demo' },
  { id: 6, name: 'Mechanical keyboard', price: 145, category: 'demo' },
  { id: 7, name: 'USB-C hub', price: 49, category: 'demo' },
  { id: 8, name: 'Webcam', price: 79, category: 'demo' },
];
