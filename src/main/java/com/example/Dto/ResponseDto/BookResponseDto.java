package com.example.Dto.ResponseDto;

import com.example.Dto.SummaryDto.AuthorSummaryDto;
import com.example.Dto.SummaryDto.PublisherSummaryDto;
import com.example.Dto.SummaryDto.GenreSummaryDto;

import java.time.LocalDate;
import java.util.Set;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class BookResponseDto {

    private Long id;

    private String title;

    private String isbn;

    private LocalDate publishedYear;

    private AuthorSummaryDto author;

    private PublisherSummaryDto publisher;

    private Set<GenreSummaryDto> genres;
}