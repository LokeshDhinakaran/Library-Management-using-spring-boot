package com.example.Service;

import com.example.Dto.RequestDto.GenreRequestDto;
import com.example.Dto.ResponseDto.GenreResponseDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Entity.Genre;
import com.example.Entity.Book;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.GenreMapper;
import com.example.Mapper.BookMapper;
import com.example.Repository.GenreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GenreService {

    private final GenreRepository genreRepository;
    private final GenreMapper genreMapper;
    private final BookMapper bookMapper;

    @Transactional
    public GenreResponseDto createGenre(GenreRequestDto dto) {

        if (genreRepository.existsByNameIgnoreCase(dto.getName())) {
            throw new ConflictException(
                    "Genre already exists: " + dto.getName()
            );
        }

        Genre genre = genreMapper.toEntity(dto);

        Genre savedGenre = genreRepository.save(genre);

        return genreMapper.toResponse(savedGenre);
    }

    @Transactional(readOnly = true)
    public List<GenreResponseDto> getGenres() {

        List<Genre> genres = genreRepository.findAll();

        List<GenreResponseDto> genreResponseDtos = new ArrayList<>();

        for (Genre genre : genres) {
            genreResponseDtos.add(
                    genreMapper.toResponse(genre)
            );
        }

        return genreResponseDtos;
    }

    @Transactional(readOnly = true)
    public GenreResponseDto getGenreById(Long id) {

        Genre genre = genreRepository.findById(id).orElse(null);

        if (genre == null) {
            throw new ResourceNotFoundException(
                    "Genre not found: " + id
            );
        }

        return genreMapper.toResponse(genre);
    }

    @Transactional
    public GenreResponseDto updateGenreById(
            GenreRequestDto dto, Long id) {

        Genre genre = genreRepository.findById(id).orElse(null);

        if (genre == null) {
            throw new ResourceNotFoundException(
                    "Genre not found: " + id
            );
        }

        if (genreRepository.existsByNameIgnoreCaseAndIdNot(
                dto.getName(), id)) {

            throw new ConflictException(
                    "Genre name already exists"
            );
        }

        genre.setName(dto.getName());

        Genre updatedGenre = genreRepository.save(genre);

        return genreMapper.toResponse(updatedGenre);
    }
    @Transactional
    public void deleteGenreById(Long id) {

        Genre genre = genreRepository.findById(id).orElse(null);

        if (genre == null) {
            throw new ResourceNotFoundException(
                    "Genre not found: " + id
            );
        }

        if (!genre.getBooks().isEmpty()) {
            throw new ConflictException(
                    "Cannot delete genre because books are associated with it"
            );
        }

        genreRepository.delete(genre);
    }

    @Transactional(readOnly = true)
    public List<BookResponseDto> getBooksByGenre(Long id) {

        Genre genre = genreRepository.findById(id).orElse(null);

        if (genre == null) {
            throw new ResourceNotFoundException(
                    "Genre not found: " + id
            );
        }

        List<BookResponseDto> bookResponseDtos = new ArrayList<>();

        for (Book book : genre.getBooks()) {
            bookResponseDtos.add(
                    bookMapper.toResponse(book)
            );
        }

        return bookResponseDtos;
    }
}