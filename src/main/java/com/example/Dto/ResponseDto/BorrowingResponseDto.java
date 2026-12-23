package com.example.Dto.ResponseDto;

import com.example.Dto.SummaryDto.MemberSummaryDto;
import com.example.Dto.SummaryDto.BookSummaryDto;

import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class BorrowingResponseDto {

    private Long id;

    private MemberSummaryDto member;

    private BookSummaryDto book;

    private LocalDate borrowedAt;

    private LocalDate returnedAt;
}