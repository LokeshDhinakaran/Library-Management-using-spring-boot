package com.example.Dto.RequestDto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.NonNull;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class BorrowingRequestDto {
    @NotNull
    private Long memberid;
    @NotNull
    private Long bookid;
}
