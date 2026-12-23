package com.example.Repository;

import com.example.Entity.Book;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    boolean existsByIsbnIgnoreCase(String isbn);

    boolean existsByIsbnIgnoreCaseAndIdNot(String isbn, Long id);

    boolean existsByTitleIgnoreCase(String title);

    boolean existsByTitleIgnoreCaseAndIdNot(String title, Long id);

    List<Book> findByAuthorId(Long authorId);

    List<Book> findByPublisherId(Long publisherId);

    List<Book> findByGenresId(Long genreId);

    boolean existsByAuthorId(Long authorId);

    boolean existsByPublisherId(Long publisherId);

    // Fetch book with related entities
    @EntityGraph(attributePaths = {"author", "publisher", "genres"})
    Optional<Book> findWithDetailsById(Long id);

    List<Book> findByTitleIgnoreCase(String title);

    List<Book> findByTitleContainingIgnoreCase(String title);
}