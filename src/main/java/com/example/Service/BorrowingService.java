package com.example.Service;

import com.example.Dto.RequestDto.BorrowingRequestDto;
import com.example.Dto.ResponseDto.BorrowingResponseDto;
import com.example.Entity.Book;
import com.example.Entity.Borrowing;
import com.example.Entity.Member;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.BorrowingMapper;
import com.example.Repository.BookRepository;
import com.example.Repository.BorrowingRepository;
import com.example.Repository.MemberRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BorrowingService {

    private final BorrowingRepository borrowingRepository;
    private final MemberRepository memberRepository;
    private final BookRepository bookRepository;
    private final BorrowingMapper borrowingMapper;

    @Transactional
    public BorrowingResponseDto createBorrowing(
            BorrowingRequestDto dto) {

        Member member = memberRepository.findById(dto.getMemberid())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Member not found: " + dto.getMemberid()
                        )
                );

        Book book = bookRepository.findById(dto.getBookid())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book not found: " + dto.getBookid()
                        )
                );

        if (borrowingRepository.existsByBookIdAndReturnedAtIsNull(
                dto.getBookid())) {

            throw new ConflictException("Book is already borrowed");
        }

        Borrowing borrowing = borrowingMapper.toEntity(dto);

        borrowing.setMember(member);
        borrowing.setBook(book);
        borrowing.setBorrowedAt(LocalDate.now());
        borrowing.setReturnedAt(null);

        Borrowing savedBorrowing = borrowingRepository.save(borrowing);

        return borrowingMapper.toResponse(savedBorrowing);
    }

    @Transactional(readOnly = true)
    public List<BorrowingResponseDto> getBorrowings() {

        List<BorrowingResponseDto> response = new ArrayList<>();

        List<Borrowing> borrowings = borrowingRepository.findAll();

        for (Borrowing borrowing : borrowings) {
            response.add(borrowingMapper.toResponse(borrowing));
        }

        return response;
    }

    @Transactional(readOnly = true)
    public BorrowingResponseDto getBorrowingById(Long id) {

        Borrowing borrowing = borrowingRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Borrowing not found: " + id
                        )
                );

        return borrowingMapper.toResponse(borrowing);
    }

    @Transactional
    public BorrowingResponseDto returnBook(Long id) {

        Borrowing borrowing = borrowingRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Borrowing not found: " + id
                        )
                );

        if (borrowing.getReturnedAt() != null) {
            throw new ConflictException("Book already returned");
        }

        borrowing.setReturnedAt(LocalDate.now());

        Borrowing updatedBorrowing = borrowingRepository.save(borrowing);

        return borrowingMapper.toResponse(updatedBorrowing);
    }

    @Transactional
    public void deleteBorrowing(Long id) {

        Borrowing borrowing = borrowingRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Borrowing not found: " + id
                        )
                );

        if (borrowing.getReturnedAt() == null) {
            throw new ConflictException(
                    "Cannot delete an active borrowing"
            );
        }

        borrowingRepository.delete(borrowing);
    }
}