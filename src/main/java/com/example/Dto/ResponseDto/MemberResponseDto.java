package com.example.Dto.ResponseDto;

import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class MemberResponseDto {

    private Long id;

    private String fullName;

    private String email;

    private String phone;

    private LocalDate joinedOn;
}