package com.example.Dto.SummaryDto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class MemberSummaryDto {

    private Long id;

    private String fullName;

    private String email;
}