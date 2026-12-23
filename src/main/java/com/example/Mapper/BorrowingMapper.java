package com.example.Mapper;

import com.example.Dto.RequestDto.BorrowingRequestDto;
import com.example.Dto.ResponseDto.BorrowingResponseDto;
import com.example.Dto.SummaryDto.BorrowingSummaryDto;
import com.example.Entity.Borrowing;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class BorrowingMapper {

    private final MemberMapper memberMapper;
    private final BookMapper bookMapper;

    public Borrowing toEntity(BorrowingRequestDto dto) {

        Borrowing borrowing = new Borrowing();

        return borrowing;
    }

    public BorrowingResponseDto toResponse(Borrowing borrowing) {

        BorrowingResponseDto dto = new BorrowingResponseDto();

        dto.setId(borrowing.getId());
        dto.setBorrowedAt(borrowing.getBorrowedAt());
        dto.setReturnedAt(borrowing.getReturnedAt());

        if (borrowing.getMember() != null) {
            dto.setMember(
                    memberMapper.toSummary(borrowing.getMember())
            );
        }

        if (borrowing.getBook() != null) {
            dto.setBook(
                    bookMapper.toSummary(borrowing.getBook())
            );
        }

        return dto;
    }

    public BorrowingSummaryDto toSummary(Borrowing borrowing) {

        BorrowingSummaryDto dto = new BorrowingSummaryDto();

        if (borrowing.getMember() != null) {
            dto.setMemberid(
                    borrowing.getMember().getId()
            );
        }

        if (borrowing.getBook() != null) {
            dto.setBookid(
                    borrowing.getBook().getId()
            );
        }

        return dto;
    }
}