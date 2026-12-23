package com.example.Mapper;

import com.example.Dto.RequestDto.MemberRequestDto;
import com.example.Dto.ResponseDto.MemberResponseDto;
import com.example.Dto.SummaryDto.MemberSummaryDto;
import com.example.Entity.Member;

import org.springframework.stereotype.Component;

@Component
public class MemberMapper {

    public Member toEntity(MemberRequestDto dto) {

        Member member = new Member();

        member.setFullName(dto.getFullName());
        member.setEmail(dto.getEmail());
        member.setPhone(dto.getPhone());
        member.setJoinedOn(dto.getJoinedOn());

        return member;
    }

    public MemberResponseDto toResponse(Member member) {

        MemberResponseDto dto = new MemberResponseDto();

        dto.setId(member.getId());
        dto.setFullName(member.getFullName());
        dto.setEmail(member.getEmail());
        dto.setPhone(member.getPhone());
        dto.setJoinedOn(member.getJoinedOn());

        return dto;
    }

    public MemberSummaryDto toSummary(Member member) {

        MemberSummaryDto dto = new MemberSummaryDto();

        dto.setId(member.getId());
        dto.setFullName(member.getFullName());
        dto.setEmail(member.getEmail());

        return dto;
    }
}