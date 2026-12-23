import { apiClient } from './client';
import type { BorrowingRequestDto, BorrowingResponseDto } from '../types/api';

export const borrowingsApi = {
  getAll: async (): Promise<BorrowingResponseDto[]> => {
    const { data } = await apiClient.get<BorrowingResponseDto[]>('/borrowings');
    return data;
  },
  getById: async (id: number | string): Promise<BorrowingResponseDto> => {
    const { data } = await apiClient.get<BorrowingResponseDto>(`/borrowings/${id}`);
    return data;
  },
  create: async (payload: BorrowingRequestDto): Promise<BorrowingResponseDto> => {
    // Preserves existing backend keys memberid and bookid
    const { data } = await apiClient.post<BorrowingResponseDto>('/borrowings', payload);
    return data;
  },
  returnBook: async (id: number | string): Promise<BorrowingResponseDto> => {
    const { data } = await apiClient.put<BorrowingResponseDto>(`/borrowings/${id}/return`);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/borrowings/${id}`);
  },
};
