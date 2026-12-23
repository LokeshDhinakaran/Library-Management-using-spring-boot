import { apiClient } from './client';
import type {
  AuthorRequestDto,
  AuthorResponseDto,
  BookResponseDto,
  PageResponse,
} from '../types/api';

export const authorsApi = {
  getAll: async (): Promise<AuthorResponseDto[]> => {
    const { data } = await apiClient.get<AuthorResponseDto[]>('/authors');
    return data;
  },
  getPage: async (page = 0, size = 10): Promise<PageResponse<AuthorResponseDto>> => {
    const { data } = await apiClient.get<PageResponse<AuthorResponseDto>>('/authors/page', {
      params: { page, size },
    });
    return data;
  },
  getById: async (id: number | string): Promise<AuthorResponseDto> => {
    const { data } = await apiClient.get<AuthorResponseDto>(`/authors/${id}`);
    return data;
  },
  create: async (payload: AuthorRequestDto): Promise<AuthorResponseDto> => {
    // Preserves existing backend route POST /authors/create
    const { data } = await apiClient.post<AuthorResponseDto>('/authors/create', payload);
    return data;
  },
  update: async (id: number | string, payload: AuthorRequestDto): Promise<AuthorResponseDto> => {
    const { data } = await apiClient.put<AuthorResponseDto>(`/authors/${id}`, payload);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/authors/${id}`);
  },
  getBooks: async (id: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/authors/${id}/books`);
    return data;
  },
};
