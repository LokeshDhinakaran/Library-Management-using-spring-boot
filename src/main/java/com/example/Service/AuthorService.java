package com.example.Service;

import com.example.Dto.RequestDto.AuthorRequestDto;
import com.example.Dto.ResponseDto.AuthorResponseDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Entity.Author;
import com.example.Entity.Book;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.AuthorMapper;
import com.example.Mapper.BookMapper;
import com.example.Repository.AuthorRepository;
import com.example.Repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthorService {
    private final AuthorRepository authorRepository;
    private final AuthorMapper authorMapper;
    private final BookMapper bookMapper;
    private final BookRepository bookRepository;

    @Transactional
    public AuthorResponseDto createAuthor(AuthorRequestDto authorRequestDto){
        if(authorRepository.existsByEmailIgnoreCase(authorRequestDto.getEmail())){
            throw new ConflictException("Author email already exists");
        }
        Author author  = authorMapper.toEntity(authorRequestDto);
        Author author1 = authorRepository.save(author);
        AuthorResponseDto authorResponseDto = authorMapper.toResponse(author1);
        return authorResponseDto;
    }

    public List<AuthorResponseDto> getAuthors(){
        List<AuthorResponseDto> authorResponseDtos = new ArrayList<>();
        List<Author> authors = authorRepository.findAll();
        for(Author a : authors){
            authorResponseDtos.add(authorMapper.toResponse(a));
        }
        return authorResponseDtos;
    }

    public AuthorResponseDto getAuthorById(Long id){
        Author author = authorRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("The requested id is not present"+id));
        AuthorResponseDto authorResponseDto = authorMapper.toResponse(author);
        return authorResponseDto;
    }

    public AuthorResponseDto updateById(AuthorRequestDto authorRequestDto , Long id){
        Author author = authorRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("The requested id is not present"+id));
        if(authorRepository.existsByEmailIgnoreCaseAndIdNot(authorRequestDto.getEmail(),id)){

            throw new ConflictException("Author email already exists");
        }
        author.setEmail(authorRequestDto.getEmail());
        author.setNationality(authorRequestDto.getNationality());
        author.setName(authorRequestDto.getName());

        Author updatedAuthor = new Author();
        updatedAuthor=authorRepository.save(author);
        AuthorResponseDto authorResponseDto =  authorMapper.toResponse(updatedAuthor);
        return authorResponseDto;
    }

    @Transactional
    public void deleteById(Long id){
        Author author = authorRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("The requested id is not present"+id));
        if(bookRepository.existsByAuthorId(id)){
            throw new ConflictException("Cannot delete author because books are associated with it");
        }
        authorRepository.delete(author);
    }

    @Transactional(readOnly = true)
    public Page<AuthorResponseDto> getAllAuthorByPage(Pageable pageable){
        Page<Author> authors =authorRepository.findAll(pageable);
        return authors.map(authorMapper::toResponse);

    }

    @Transactional(readOnly = true)
    public List<BookResponseDto> findBookByAuthorId(Long id){
        Author author = authorRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("The requested id is not present"+id));
        List<BookResponseDto> bookResponseDtos = new ArrayList<>();
        for(Book books: author.getBooks()){
            bookResponseDtos.add(bookMapper.toResponse(books));
        }
        return bookResponseDtos;
    }
}
