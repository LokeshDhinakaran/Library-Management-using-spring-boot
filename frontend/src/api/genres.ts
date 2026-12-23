import { apiClient } from './client';
import type { BookResponseDto, GenreRequestDto, GenreResponseDto } from '../types/api';

export const genresApi = {
  getAll: async (): Promise<GenreResponseDto[]> => {
    const { data } = await apiClient.get<GenreResponseDto[]>('/genres');
    return data;
  },
  getById: async (id: number | string): Promise<GenreResponseDto> => {
    const { data } = await apiClient.get<GenreResponseDto>(`/genres/${id}`);
    return data;
  },
  create: async (payload: GenreRequestDto): Promise<GenreResponseDto> => {
    const { data } = await apiClient.post<GenreResponseDto>('/genres', payload);
    return data;
  },
  update: async (id: number | string, payload: GenreRequestDto): Promise<GenreResponseDto> => {
    const { data } = await apiClient.put<GenreResponseDto>(`/genres/${id}`, payload);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/genres/${id}`);
  },
  getBooks: async (id: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/genres/${id}/books`);
    return data;
  },
};
