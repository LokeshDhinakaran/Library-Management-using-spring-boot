package com.example.Dto.RequestDto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class GenreRequestDto {
    @NotBlank
    @Size(min = 2 , max = 80)
    private String name;
}
