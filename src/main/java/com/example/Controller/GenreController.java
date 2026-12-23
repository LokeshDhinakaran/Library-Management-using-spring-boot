package com.example.Controller;

import com.example.Dto.RequestDto.GenreRequestDto;
import com.example.Dto.ResponseDto.GenreResponseDto;
import com.example.Dto.ResponseDto.BookResponseDto;

import com.example.Service.GenreService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/genres")
@RequiredArgsConstructor
public class GenreController {

    private final GenreService genreService;

    @PostMapping
    public ResponseEntity<GenreResponseDto> createGenre(
            @Valid @RequestBody GenreRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(genreService.createGenre(dto));
    }

    @GetMapping
    public ResponseEntity<List<GenreResponseDto>> getGenres() {

        return ResponseEntity.ok(
                genreService.getGenres()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<GenreResponseDto> getGenreById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                genreService.getGenreById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<GenreResponseDto> updateGenre(
            @PathVariable Long id,
            @Valid @RequestBody GenreRequestDto dto) {

        return ResponseEntity.ok(
                genreService.updateGenreById(dto, id)
        );
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGenre(
            @PathVariable Long id) {

        genreService.deleteGenreById(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/books")
    public ResponseEntity<List<BookResponseDto>> getBooksByGenre(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                genreService.getBooksByGenre(id)
        );
    }
}