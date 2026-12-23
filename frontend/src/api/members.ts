import { apiClient } from './client';
import type {
  BookResponseDto,
  MemberRequestDto,
  MemberResponseDto,
  PageResponse,
} from '../types/api';

export const membersApi = {
  getAll: async (): Promise<MemberResponseDto[]> => {
    const { data } = await apiClient.get<MemberResponseDto[]>('/members');
    return data;
  },
  getPage: async (page = 0, size = 10): Promise<PageResponse<MemberResponseDto>> => {
    const { data } = await apiClient.get<PageResponse<MemberResponseDto>>('/members/page', {
      params: { page, size },
    });
    return data;
  },
  getById: async (id: number | string): Promise<MemberResponseDto> => {
    const { data } = await apiClient.get<MemberResponseDto>(`/members/${id}`);
    return data;
  },
  getByEmail: async (email: string): Promise<MemberResponseDto> => {
    const { data } = await apiClient.get<MemberResponseDto>('/members/contact', {
      params: { email },
    });
    return data;
  },
  create: async (payload: MemberRequestDto): Promise<MemberResponseDto> => {
    const { data } = await apiClient.post<MemberResponseDto>('/members', payload);
    return data;
  },
  update: async (id: number | string, payload: MemberRequestDto): Promise<MemberResponseDto> => {
    const { data } = await apiClient.put<MemberResponseDto>(`/members/${id}`, payload);
    return data;
  },
  remove: async (id: number | string): Promise<void> => {
    await apiClient.delete(`/members/${id}`);
  },
  getActiveBooks: async (id: number | string): Promise<BookResponseDto[]> => {
    const { data } = await apiClient.get<BookResponseDto[]>(`/members/${id}/books`);
    return data;
  },
};
