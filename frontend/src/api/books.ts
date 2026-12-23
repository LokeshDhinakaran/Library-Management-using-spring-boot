import { apiClient } from './client';
import type {
  BookRequestDto,
  BookResponseDto,
  MemberResponseDto,
  PageResponse,
} from '../types/api';

export const booksApi = {
  getAll: async (): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>('/books');
    return data;
  },
  getPage: async (page = 0, size = 10): Promise<PageResponse<BookResponseDto>> => {
    const { data } = await apiClient.get<PageResponse<BookResponseDto>>('/books/page', {
      params: { page, size },
    });
    return data;
  },
  getById: async (id: number | string): Promise<BookResponseDto> => {
    const { data } = await apiClient.get<BookResponseDto>(`/books/${id}`);
    return data;
  },
  create: async (payload: BookRequestDto): Promise<BookResponseDto> => {
    const { data } = await apiClient.post<BookResponseDto>('/books', payload);
    return data;
  },
  update: async (id: number | string, payload: BookRequestDto): Promise<BookResponseDto> => {
    const { data } = await apiClient.put<BookResponseDto>(`/books/${id}`, payload);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/books/${id}`);
  },
  getMembers: async (id: number | string): Promise<MemberResponseDto[]> => {
    const { data } = await apiClient.get<MemberResponseDto[]>(`/books/${id}/members`);
    return data;
  },
  getByAuthor: async (authorId: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/books/author/${authorId}`);
    return data;
  },
  getByPublisher: async (publisherId: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/books/publisher/${publisherId}`);
    return data;
  },
  getByGenre: async (genreId: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/books/genre/${genreId}`);
    return data;
  },
  search: async (keyword: string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>('/books/search', {
      params: { keyword },
    });
    return data;
  },
  addGenre: async (bookId: number | string, genreId: number | string): Promise<BookResponseDto> => {
    const { data } = await apiClient.post<BookResponseDto>(`/books/${bookId}/genres/${genreId}`);
    return data;
  },
  removeGenre: async (bookId: number | string, genreId: number | string): Promise<void> => {
    await apiClient.delete(`/books/${bookId}/genres/${genreId}`);
  },
};
