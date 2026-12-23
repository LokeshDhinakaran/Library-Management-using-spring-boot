package com.example.Mapper;

import com.example.Dto.RequestDto.BookRequestDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Dto.SummaryDto.BookSummaryDto;
import com.example.Entity.Book;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
public class BookMapper {

    private final AuthorMapper authorMapper;
    private final PublisherMapper publisherMapper;
    private final GenreMapper genreMapper;

    public Book toEntity(BookRequestDto dto) {

        Book book = new Book();

        book.setTitle(dto.getTitle());
        book.setIsbn(dto.getIsbn());
        book.setPublishedYear(dto.getPublishedYear());

        return book;
    }

    public BookResponseDto toResponse(Book book) {

        BookResponseDto dto = new BookResponseDto();

        dto.setId(book.getId());
        dto.setTitle(book.getTitle());
        dto.setIsbn(book.getIsbn());
        dto.setPublishedYear(book.getPublishedYear());

        if (book.getAuthor() != null) {
            dto.setAuthor(
                    authorMapper.toSummary(book.getAuthor())
            );
        }

        if (book.getPublisher() != null) {
            dto.setPublisher(
                    publisherMapper.toSummary(book.getPublisher())
            );
        }

        if (book.getGenres() != null) {
            dto.setGenres(
                    book.getGenres()
                            .stream()
                            .map(genreMapper::toSummary)
                            .collect(Collectors.toSet())
            );
        }

        return dto;
    }

    public BookSummaryDto toSummary(Book book) {

        BookSummaryDto dto = new BookSummaryDto();

        dto.setId(book.getId());
        dto.setTitle(book.getTitle());
        dto.setIsbn(book.getIsbn());

        return dto;
    }
}