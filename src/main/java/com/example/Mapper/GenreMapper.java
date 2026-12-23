package com.example.Mapper;

import com.example.Dto.RequestDto.GenreRequestDto;
import com.example.Dto.ResponseDto.GenreResponseDto;
import com.example.Dto.SummaryDto.GenreSummaryDto;
import com.example.Entity.Genre;

import org.springframework.stereotype.Component;

@Component
public class GenreMapper {

    public Genre toEntity(GenreRequestDto dto) {

        Genre genre = new Genre();

        genre.setName(dto.getName());

        return genre;
    }

    public GenreResponseDto toResponse(Genre genre) {

        GenreResponseDto dto = new GenreResponseDto();

        dto.setId(genre.getId());
        dto.setName(genre.getName());

        return dto;
    }

    public GenreSummaryDto toSummary(Genre genre) {

        GenreSummaryDto dto = new GenreSummaryDto();

        dto.setId(genre.getId());
        dto.setName(genre.getName());

        return dto;
    }
}