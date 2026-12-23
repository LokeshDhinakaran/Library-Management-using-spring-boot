package com.example.Dto.ResponseDto;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class AuthorResponseDto {

    private Long id;

    private String name;

    private String email;

    private String nationality;
}