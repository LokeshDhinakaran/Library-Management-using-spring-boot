package com.example.Repository;

import com.example.Entity.Borrowing;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BorrowingRepository extends JpaRepository<Borrowing, Long> {

    boolean existsByBookId(Long bookId);

    boolean existsByMemberId(Long memberId);

    boolean existsByBookIdAndReturnedAtIsNull(Long bookId);

    List<Borrowing> findByMemberId(Long memberId);

    List<Borrowing> findByBookId(Long bookId);

    // Fetch borrowing with member and book
    @EntityGraph(attributePaths = {"member", "book"})
    Optional<Borrowing> findWithDetailsById(Long id);

    boolean existsByMemberIdAndReturnedAtIsNull(Long id);
}