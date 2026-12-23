package com.example.Mapper;

import com.example.Dto.RequestDto.AuthorRequestDto;
import com.example.Dto.ResponseDto.AuthorResponseDto;
import com.example.Dto.SummaryDto.AuthorSummaryDto;
import com.example.Entity.Author;

import org.springframework.stereotype.Component;

@Component
public class AuthorMapper {

    public Author toEntity(AuthorRequestDto dto) {

        Author author = new Author();

        author.setName(dto.getName());
        author.setEmail(dto.getEmail());
        author.setNationality(dto.getNationality());

        return author;
    }

    public AuthorResponseDto toResponse(Author author) {

        AuthorResponseDto dto = new AuthorResponseDto();

        dto.setId(author.getId());
        dto.setName(author.getName());
        dto.setEmail(author.getEmail());
        dto.setNationality(author.getNationality());

        return dto;
    }

    public AuthorSummaryDto toSummary(Author author) {

        AuthorSummaryDto dto = new AuthorSummaryDto();

        dto.setId(author.getId());
        dto.setName(author.getName());

        return dto;
    }
}