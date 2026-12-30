import { productApi } from "@/lib/axios";
import type { ProductDto } from "../types";

export async function fetchProducts(): Promise<ProductDto[]> {
  const { data } = await productApi.get<ProductDto[]>("/api/products");
  return data;
}

export async function fetchProductById(id: string): Promise<ProductDto> {
  const { data } = await productApi.get<ProductDto>(`/api/products/${id}`);
  return data;
}
