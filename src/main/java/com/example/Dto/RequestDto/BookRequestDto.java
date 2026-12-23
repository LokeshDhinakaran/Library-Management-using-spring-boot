package com.example.Dto.RequestDto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class BookRequestDto {

    @NotBlank
    @Size(min = 2, max = 200)
    private String title;

    @NotBlank
    @Size(min = 10, max = 200)
    private String isbn;

    @NotNull
    @PastOrPresent
    private LocalDate publishedYear;

    @NotNull
    private Long author_id;

    @NotNull
    private Long publisher_id;
}
