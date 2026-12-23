package com.example.Controller;

import com.example.Dto.RequestDto.BorrowingRequestDto;
import com.example.Dto.ResponseDto.BorrowingResponseDto;
import com.example.Service.BorrowingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/borrowings")
@RequiredArgsConstructor
public class BorrowingController {

    private final BorrowingService borrowingService;

    @PostMapping
    public ResponseEntity<BorrowingResponseDto> createBorrowing(
            @Valid @RequestBody BorrowingRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(borrowingService.createBorrowing(dto));
    }

    @GetMapping
    public ResponseEntity<List<BorrowingResponseDto>> getBorrowings() {

        return ResponseEntity.ok(
                borrowingService.getBorrowings()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<BorrowingResponseDto> getBorrowingById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                borrowingService.getBorrowingById(id)
        );
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<BorrowingResponseDto> returnBook(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                borrowingService.returnBook(id)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBorrowing(
            @PathVariable Long id) {

        borrowingService.deleteBorrowing(id);

        return ResponseEntity.noContent().build();
    }
}