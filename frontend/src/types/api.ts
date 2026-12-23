export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface AuthorSummaryDto {
  id: number;
  name: string;
}

export interface PublisherSummaryDto {
  id: number;
  name: string;
}

export interface GenreSummaryDto {
  id: number;
  name: string;
}

export interface MemberSummaryDto {
  id: number;
  fullName: string;
  email: string;
}

export interface BookSummaryDto {
  id: number;
  title: string;
  isbn: string;
}

export interface AuthorRequestDto {
  name: string;
  email: string;
  nationality?: string;
}

export interface AuthorResponseDto {
  id: number;
  name: string;
  email: string;
  nationality: string | null;
}

export interface PublisherRequestDto {
  name: string;
  city?: string;
}

export interface PublisherResponseDto {
  id: number;
  name: string;
  city: string | null;
}

export interface GenreRequestDto {
  name: string;
}

export interface GenreResponseDto {
  id: number;
  name: string;
}

export interface BookRequestDto {
  title: string;
  isbn: string;
  publishedYear: string;
  author_id: number;
  publisher_id: number;
}

export interface BookResponseDto {
  id: number;
  title: string;
  isbn: string;
  publishedYear: string;
  author: AuthorSummaryDto;
  publisher: PublisherSummaryDto;
  genres: GenreSummaryDto[];
}

export interface MemberRequestDto {
  fullName: string;
  email: string;
  phone: string;
  joinedOn: string;
}

export interface MemberResponseDto {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  joinedOn: string;
}

export interface BorrowingRequestDto {
  memberid: number;
  bookid: number;
}

export interface BorrowingResponseDto {
  id: number;
  member: MemberSummaryDto;
  book: BookSummaryDto;
  borrowedAt: string;
  returnedAt: string | null;
}
