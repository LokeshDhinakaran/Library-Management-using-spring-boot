package com.example.Dto.RequestDto;


import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@NoArgsConstructor
public class PublisherRequestDto {
    @NotBlank
    @Size(min = 2 , max = 120)
    private String name;

    @Size(max = 80)
    private String city;

}
