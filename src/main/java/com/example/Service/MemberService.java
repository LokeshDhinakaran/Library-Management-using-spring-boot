package com.example.Service;

import com.example.Dto.RequestDto.MemberRequestDto;
import com.example.Dto.ResponseDto.BookResponseDto;
import com.example.Dto.ResponseDto.MemberResponseDto;
import com.example.Entity.Borrowing;
import com.example.Entity.Member;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.BookMapper;
import com.example.Mapper.MemberMapper;
import com.example.Repository.BookRepository;
import com.example.Repository.BorrowingRepository;
import com.example.Repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MemberService {
    private final MemberRepository memberRepository;
    private final MemberMapper memberMapper;
    private final BookMapper bookMapper;
    private final BookRepository bookRepository;
    private final BorrowingRepository borrowingRepository;
    @Transactional
    public MemberResponseDto createMember(MemberRequestDto memberRequestDto){

        Member member = memberMapper.toEntity(memberRequestDto);

        if (memberRepository.existsByEmailIgnoreCase(memberRequestDto.getEmail())) {
            throw new ConflictException("Member email already exists");
        }

        if (memberRepository.existsByPhone(memberRequestDto.getPhone())) {
            throw new ConflictException("Member phone already exists");
        }
        Member member1 = memberRepository.save(member);
        return memberMapper.toResponse(member1);
    }

    @Transactional(readOnly = true)
    public List<MemberResponseDto> getMembers(){
        List<Member> members = memberRepository.findAll();
        List<MemberResponseDto> memberResponseDtos = new ArrayList<>();
        for(Member member : members) {
            memberResponseDtos.add(memberMapper.toResponse(member));
        }
        return memberResponseDtos;
    }

    @Transactional(readOnly = true)
    public MemberResponseDto getById(Long id){
        Member member = memberRepository.findById(id).orElseThrow(()-> new ResourceNotFoundException("The id does not exists"+id));
        return memberMapper.toResponse(member);
    }

    @Transactional
    public MemberResponseDto updateById(MemberRequestDto memberRequestDto,Long id){
        Member member = memberRepository.findById(id).orElseThrow(()-> new ResourceNotFoundException("The id does not exists"+id));
        if(memberRepository.existsByEmailIgnoreCaseAndIdNot(memberRequestDto.getEmail(),id)) throw new ConflictException("The email already exists"+memberRequestDto.getEmail());
        if (memberRepository.existsByPhoneAndIdNot(memberRequestDto.getPhone(), id)) throw new ConflictException("Member phone already exists");

        member.setFullName(memberRequestDto.getFullName());
        member.setEmail(memberRequestDto.getEmail());
        member.setPhone(memberRequestDto.getPhone());
        member.setJoinedOn(memberRequestDto.getJoinedOn());

        Member updatedMember = memberRepository.save(member);

        return memberMapper.toResponse(updatedMember);
    }


    @Transactional
    public void deleteById(Long id){
        Member member = memberRepository.findById(id).orElseThrow(()-> new ResourceNotFoundException("The id does not exists"+id));
        if (borrowingRepository.existsByMemberIdAndReturnedAtIsNull(id)) {
            throw new ConflictException(
                    "Cannot delete member with active borrowings"
            );
        }
        memberRepository.deleteById(id);
    }


    @Transactional(readOnly = true)
    public List<BookResponseDto> getBookByMember(Long id){
        Member member = memberRepository.findById(id).orElseThrow(()-> new ResourceNotFoundException("The id does not exists"+id));
        List<Borrowing> borrowings = member.getBorrowings();
        List<BookResponseDto> bookResponseDtos = new ArrayList<>();
        for(Borrowing borrowing:borrowings){
            if(borrowing.getReturnedAt()==null) bookResponseDtos.add(bookMapper.toResponse(borrowing.getBook()));
        }
        return bookResponseDtos;
    }

    @Transactional(readOnly = true)
    public Page<MemberResponseDto> getMemberByPage(Pageable pageable){
        Page<Member> page = memberRepository.findAll(pageable);
        return page.map(memberMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public MemberResponseDto getMemberByEmail(String email){
        Member member = memberRepository.findByEmailIgnoreCase(email).orElseThrow(()->new ResourceNotFoundException("The email doesnt exist"+email));
        return memberMapper.toResponse(member);
    }


}
