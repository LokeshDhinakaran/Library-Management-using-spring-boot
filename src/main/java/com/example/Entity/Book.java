package com.example.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "Book")
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(min = 2, max = 200)
    @Column(nullable = false, unique = true)
    private String title;

    @NotBlank
    @Size(min = 10, max = 200)
    @Column(nullable = false, unique = true)
    private String isbn;

    @NotNull
    @PastOrPresent
    @Column(name = "published_year")
    private LocalDate publishedYear;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "author_id",nullable = false)
    private  Author author;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "publisher_id" ,nullable = false)
    private Publisher publisher;

    @ManyToMany
    @JoinTable(name = "book_genre")
    private Set<Genre> genres;

    @OneToMany(mappedBy = "book")
    private List<Borrowing> borrowings;


}
