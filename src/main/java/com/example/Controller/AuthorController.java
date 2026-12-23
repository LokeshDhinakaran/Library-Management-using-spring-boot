package com.example.Controller;


import com.example.Dto.RequestDto.AuthorRequestDto;
import com.example.Dto.ResponseDto.AuthorResponseDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Exception.BadRequestException;
import com.example.Service.AuthorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.http.HttpResponse;
import java.util.List;

@RestController
@RequestMapping("/authors")
@RequiredArgsConstructor
public class AuthorController {
    private final AuthorService authorService;
    @PostMapping("/create")
    public ResponseEntity<AuthorResponseDto> createAuthor(@Valid  @RequestBody AuthorRequestDto authorRequestDto){
        AuthorResponseDto authorResponseDto = authorService.createAuthor(authorRequestDto);
        return ResponseEntity.status(HttpStatus.CREATED).body(authorResponseDto);
    }

    @GetMapping
    public ResponseEntity<List<AuthorResponseDto>> getAll(){
        List<AuthorResponseDto> authorResponseDtos = authorService.getAuthors();
        return ResponseEntity.status(HttpStatus.OK).body(authorResponseDtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AuthorResponseDto> getById(@PathVariable Long id){
        AuthorResponseDto authorResponseDto = authorService.getAuthorById(id);
        return ResponseEntity.status(HttpStatus.OK).body(authorResponseDto);
    }

    @PutMapping("/{id}")
    public  ResponseEntity<AuthorResponseDto> updateById(@Valid @RequestBody AuthorRequestDto authorRequestDto , @PathVariable Long id){
        AuthorResponseDto authorResponseDto = authorService.updateById(authorRequestDto,id);
        return ResponseEntity.status(HttpStatus.OK).body(authorResponseDto);
    }

    @DeleteMapping("/{id}")
    public  ResponseEntity deleteById(@PathVariable Long id){
        authorService.deleteById(id);
        return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
    }

    @GetMapping("/{id}/books")
    public ResponseEntity<List<BookResponseDto>> getAuthorByBook(@PathVariable Long id){
        List<BookResponseDto> bookResponseDtos = authorService.findBookByAuthorId(id);
        return ResponseEntity.status(HttpStatus.OK).body(bookResponseDtos);
    }

    @GetMapping("/page")
    public ResponseEntity<Page<AuthorResponseDto>> getAuthorsPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size <= 0 || size > 100) {
            throw new BadRequestException("Invalid pagination parameters");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());

        return ResponseEntity.ok(
                authorService.getAllAuthorByPage(pageable)
        );
    }

}
