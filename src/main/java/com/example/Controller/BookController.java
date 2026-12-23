package com.example.Controller;

import com.example.Dto.RequestDto.BookRequestDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Dto.ResponseDto.MemberResponseDto;
import com.example.Exception.BadRequestException;
import com.example.Service.BookService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;

    // 1. CREATE BOOK
    @PostMapping
    public ResponseEntity<BookResponseDto> createBook(
            @Valid @RequestBody BookRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookService.createBook(dto));
    }

    // 2. GET ALL BOOKS
    @GetMapping
    public ResponseEntity<List<BookResponseDto>> getBooks() {

        return ResponseEntity.ok(
                bookService.getBooks()
        );
    }

    // 3. GET BOOK BY ID
    @GetMapping("/{id}")
    public ResponseEntity<BookResponseDto> getBookById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                bookService.getBookById(id)
        );
    }

    // 4. UPDATE BOOK
    @PutMapping("/{id}")
    public ResponseEntity<BookResponseDto> updateBook(
            @PathVariable Long id,
            @Valid @RequestBody BookRequestDto dto) {

        return ResponseEntity.ok(
                bookService.updateById(id, dto)
        );
    }

    // 5. DELETE BOOK
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(
            @PathVariable Long id) {

        bookService.deleteBookById(id);

        return ResponseEntity.noContent().build();
    }

    // 6. GET MEMBERS WHO BORROWED A BOOK
    @GetMapping("/{id}/members")
    public ResponseEntity<List<MemberResponseDto>> getMembersByBook(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                bookService.getMembersByBook(id)
        );
    }

    // 7. GET BOOKS BY AUTHOR
    @GetMapping("/author/{authorId}")
    public ResponseEntity<List<BookResponseDto>> getBooksByAuthor(
            @PathVariable Long authorId) {

        return ResponseEntity.ok(
                bookService.findBookByAuthorId(authorId)
        );
    }

    // 8. GET BOOKS BY PUBLISHER
    @GetMapping("/publisher/{publisherId}")
    public ResponseEntity<List<BookResponseDto>> getBooksByPublisher(
            @PathVariable Long publisherId) {

        return ResponseEntity.ok(
                bookService.findBookByPublisherId(publisherId)
        );
    }

    // 9. GET BOOKS BY GENRE
    @GetMapping("/genre/{genreId}")
    public ResponseEntity<List<BookResponseDto>> getBooksByGenre(
            @PathVariable Long genreId) {

        return ResponseEntity.ok(
                bookService.findBookByGenreId(genreId)
        );
    }

    // 10. PAGINATION
    @GetMapping("/page")
    public ResponseEntity<Page<BookResponseDto>> getBooksPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size <= 0 || size > 100) {
            throw new BadRequestException(
                    "Invalid pagination parameters"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("id").ascending()
        );

        return ResponseEntity.ok(
                bookService.findBookByPage(pageable)
        );
    }

    // 11. SEARCH BOOKS BY TITLE
    @GetMapping("/search")
    public ResponseEntity<List<BookResponseDto>> searchBooks(
            @RequestParam("keyword") String keyword) {

        return ResponseEntity.ok(
                bookService.searchByTitle(keyword)
        );
    }

    // 12. ADD GENRE TO BOOK
    @PostMapping("/{bookId}/genres/{genreId}")
    public ResponseEntity<BookResponseDto> addGenreToBook(
            @PathVariable Long bookId,
            @PathVariable Long genreId) {

        return ResponseEntity.ok(
                bookService.addGenreToBook(bookId, genreId)
        );
    }

    // 13. REMOVE GENRE FROM BOOK
    @DeleteMapping("/{bookId}/genres/{genreId}")
    public ResponseEntity<Void> removeGenreFromBook(
            @PathVariable Long bookId,
            @PathVariable Long genreId) {

        bookService.removeGenreFromBook(bookId, genreId);

        return ResponseEntity.noContent().build();
    }
}