package com.example.Service;

import com.example.Dto.RequestDto.BookRequestDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Dto.ResponseDto.MemberResponseDto;
import com.example.Entity.*;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.BookMapper;
import com.example.Mapper.MemberMapper;
import com.example.Repository.*;
import lombok.RequiredArgsConstructor;
import org.hibernate.boot.registry.internal.BootstrapServiceRegistryImpl;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookService {
    private final BookRepository bookRepository;
    private final BookMapper bookMapper;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final BorrowingRepository borrowingRepository;
    private final MemberMapper memberMapper;
    private final GenreRepository genreRepository;
    @Transactional
    public BookResponseDto createBook(BookRequestDto bookRequestDto){
        Author author = authorRepository.findById(bookRequestDto.getAuthor_id()).orElseThrow(()->new ResourceNotFoundException("The author id does not exist"+bookRequestDto.getAuthor_id()));
        Publisher publisher = publisherRepository.findById(bookRequestDto.getPublisher_id()).orElseThrow(()-> new ResourceNotFoundException("The publisher does not exist"+bookRequestDto.getPublisher_id()));
        if(bookRepository.existsByIsbnIgnoreCase(bookRequestDto.getIsbn())) throw new ConflictException("The isbn already exists");
        if(bookRepository.existsByTitleIgnoreCase(bookRequestDto.getTitle())) throw new ConflictException("The title already exists");
        Book book = bookMapper.toEntity(bookRequestDto);
        book.setAuthor(author);
        book.setPublisher(publisher);
        Book savedBook = bookRepository.save(book);
        return bookMapper.toResponse(savedBook);

    }
    @Transactional(readOnly = true)
    public List<BookResponseDto> getBooks() {

        List<Book> books = bookRepository.findAll();

        List<BookResponseDto> bookResponseDtos = new ArrayList<>();

        for (Book book : books) {
            bookResponseDtos.add(bookMapper.toResponse(book));
        }

        return bookResponseDtos;
    }

    @Transactional(readOnly = true)
    public BookResponseDto getBookById(Long id) {

        Book book = bookRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book not found: " + id
                        )
                );

        return bookMapper.toResponse(book);
    }
    @Transactional
    public  BookResponseDto updateById(Long id , BookRequestDto bookRequestDto){
        Book book = bookRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("No such id found"+id));
        if(bookRepository.existsByIsbnIgnoreCaseAndIdNot(bookRequestDto.getIsbn(),book.getId())) throw new ConflictException("The isbn already exists"+bookRequestDto.getIsbn());
        if(bookRepository.existsByTitleIgnoreCaseAndIdNot(bookRequestDto.getTitle(),book.getId())) throw new ConflictException("The title already exists: "+bookRequestDto.getTitle());
        Author author = authorRepository.findById(bookRequestDto.getAuthor_id()).orElseThrow(()->new ResourceNotFoundException("The author id does not exist"+bookRequestDto.getAuthor_id()));
        Publisher publisher = publisherRepository.findById(bookRequestDto.getPublisher_id()).orElseThrow(()->new ResourceNotFoundException("The publisher id does not exist"+bookRequestDto.getPublisher_id()));
        book.setPublisher(publisher);
        book.setAuthor(author);
        book.setTitle(bookRequestDto.getTitle());
        book.setIsbn(bookRequestDto.getIsbn());
        book.setPublishedYear(bookRequestDto.getPublishedYear());
        Book book1 = bookRepository.save(book);
        return bookMapper.toResponse(book1);
    }

    @Transactional
    public void deleteBookById(Long id) {

        Book book = bookRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Book not found: " + id
                        )
                );

        if (borrowingRepository.existsByBookId(id)) {
            throw new ConflictException(
                    "Cannot delete book with borrowing history"
            );
        }

        bookRepository.delete(book);
    }

    @Transactional(readOnly = true)
    public List<MemberResponseDto> getMembersByBook(Long id){
        Book book = bookRepository.findById(id).orElseThrow(()->new ResourceNotFoundException("No such id found"+id));
        List<Borrowing> borrowings = book.getBorrowings();
        List<MemberResponseDto> members = new ArrayList<>();
        for(Borrowing borrowing : borrowings){
            members.add(memberMapper.toResponse(borrowing.getMember()));
        }
        return members;
    }

    @Transactional(readOnly = true)
    public List<BookResponseDto> findBookByAuthorId(Long id){
        if(!authorRepository.existsById(id)){
            throw new ResourceNotFoundException("Author not found: " + id);
        }
        List<BookResponseDto> bookResponseDtos = new ArrayList<>();
        List<Book>  books = bookRepository.findByAuthorId(id);
        for(Book book : books){
            bookResponseDtos.add(bookMapper.toResponse(book));
        }
        return bookResponseDtos;
    }
    @Transactional(readOnly = true)
    public List<BookResponseDto> findBookByGenreId(Long id){
        if(!genreRepository.existsById(id)){
            throw new ResourceNotFoundException("Genre not found: " + id);
        }
        List<BookResponseDto> bookResponseDtos = new ArrayList<>();
        List<Book>  books = bookRepository.findByGenresId(id);
        for(Book book : books){
            bookResponseDtos.add(bookMapper.toResponse(book));
        }
        return bookResponseDtos;
    }
    @Transactional(readOnly = true)
    public Page<BookResponseDto> findBookByPage(Pageable pageable){
        Page<Book> page= bookRepository.findAll(pageable);
        return page.map(bookMapper::toResponse);
    }

    @Transactional
    public BookResponseDto addGenreToBook(Long bookId , Long genreId){
        Book book = bookRepository.findById(bookId).orElseThrow(()->new ResourceNotFoundException("No such id found"+bookId));
        Genre genre = genreRepository.findById(genreId).orElseThrow(()->new ResourceNotFoundException("No such id found"+genreId));
        for (Genre g : book.getGenres()) {
            if (g.getId().equals(genreId)) {
                throw new ConflictException("Genre already assigned");
            }
        }

        book.getGenres().add(genre);

        Book updatedBook = bookRepository.save(book);

        return bookMapper.toResponse(updatedBook);
    }
    @Transactional
    public void removeGenreFromBook(Long bookId , Long genreId){
        Book book = bookRepository.findById(bookId).orElseThrow(()->new ResourceNotFoundException("No such id found"+bookId));
        Genre genre = genreRepository.findById(genreId).orElseThrow(()->new ResourceNotFoundException("No such id found"+genreId));
        Genre genreToRemove = null;
        for(Genre g : book.getGenres()){
            if(g.getId().equals(genreId)) genreToRemove= g;
        }
        if(genreToRemove ==null)   throw new ConflictException("Genre not assigned to this book");
        book.getGenres().remove(genreToRemove);
        bookRepository.save(book);
    }

    @Transactional(readOnly = true)
    public List<BookResponseDto> searchByTitle(String title){
        List<Book> books = bookRepository.findByTitleContainingIgnoreCase(title);
        List<BookResponseDto> bookResponseDtos  = new ArrayList<>();
        for(Book book : books){
            bookResponseDtos.add(bookMapper.toResponse(book));
        }
        return bookResponseDtos;

    }

    @Transactional(readOnly = true)
    public List<BookResponseDto> findBookByPublisherId(Long id) {
        if(!publisherRepository.existsById(id)){
            throw new ResourceNotFoundException("Publisher not found: " + id);
        }

        List<Book> books = bookRepository.findByPublisherId(id);

        List<BookResponseDto> bookResponseDtos = new ArrayList<>();

        for (Book book : books) {
            bookResponseDtos.add(bookMapper.toResponse(book));
        }

        return bookResponseDtos;
    }

}
