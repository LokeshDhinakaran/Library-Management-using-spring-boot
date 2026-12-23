package com.example.Controller;

import com.example.Dto.RequestDto.MemberRequestDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Dto.ResponseDto.MemberResponseDto;
import com.example.Exception.BadRequestException;
import com.example.Service.MemberService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @PostMapping
    public ResponseEntity<MemberResponseDto> createMember(
            @Valid @RequestBody MemberRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(memberService.createMember(dto));
    }

    @GetMapping
    public ResponseEntity<List<MemberResponseDto>> getMembers() {

        return ResponseEntity.ok(
                memberService.getMembers()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<MemberResponseDto> getMemberById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                memberService.getById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<MemberResponseDto> updateMember(
            @PathVariable Long id,
            @Valid @RequestBody MemberRequestDto dto) {

        return ResponseEntity.ok(
                memberService.updateById(dto, id)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMember(
            @PathVariable Long id) {

        memberService.deleteById(id);

        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/books")
    public ResponseEntity<List<BookResponseDto>> getBooksByMember(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                memberService.getBookByMember(id)
        );
    }

    @GetMapping("/contact")
    public ResponseEntity<MemberResponseDto> getMemberByEmail(
            @RequestParam("email") String email) {

        return ResponseEntity.ok(
                memberService.getMemberByEmail(email)
        );
    }

    @GetMapping("/page")
    public ResponseEntity<Page<MemberResponseDto>> getMembersPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size <= 0 || size > 100) {
            throw new BadRequestException(
                    "Page must be >= 0 and size must be between 1 and 100"
            );
        }

       Pageable pageable = PageRequest.of(page , size , Sort.by("id").descending());
        return ResponseEntity.ok(memberService.getMemberByPage(pageable));
    }
}