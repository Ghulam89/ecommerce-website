export interface ProductProps {
  _id: number;
  title: string;
  description: string;
  oldPrice: number;
  price: number;
  image: string;
  brand: string;
  category: string;
  isNew: boolean;
}

export interface StoreProduct extends ProductProps {
  quantity: number;
}

export interface stateProps {
  next: {
    productData: StoreProduct[];
    favoriteData: StoreProduct[];
    allProducts: ProductProps[];
    userInfo: {
      name: string;
      email: string;
      image: string;
    } | null;
  };
}
