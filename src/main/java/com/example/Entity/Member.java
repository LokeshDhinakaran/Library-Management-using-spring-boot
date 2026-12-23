package com.example.Entity;


import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "Member")
public class Member {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Size(min=2, max = 120)
    @Column(nullable = false , unique = false)
    private String fullName;

    @NotBlank
    @Email
    @Column(nullable = false , unique = true)
    private String email;

    @NotBlank
    @Size(min=7,max = 150)
    @Column(nullable = false , unique = true)
    private String phone;

    @NotNull
    private LocalDate joinedOn = LocalDate.now();

    @OneToMany(mappedBy = "member")
    private List<Borrowing> borrowings = new ArrayList<>();





}
