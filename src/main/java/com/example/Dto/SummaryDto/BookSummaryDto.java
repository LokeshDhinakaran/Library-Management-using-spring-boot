package com.example.Dto.SummaryDto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class BookSummaryDto {

    private Long id;

    private String title;

    private String isbn;
}