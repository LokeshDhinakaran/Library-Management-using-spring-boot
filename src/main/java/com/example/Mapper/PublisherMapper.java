package com.example.Mapper;

import com.example.Dto.RequestDto.PublisherRequestDto;
import com.example.Dto.ResponseDto.PublisherResponseDto;
import com.example.Dto.SummaryDto.PublisherSummaryDto;
import com.example.Entity.Publisher;

import org.springframework.stereotype.Component;

@Component
public class PublisherMapper {

    public Publisher toEntity(PublisherRequestDto dto) {

        Publisher publisher = new Publisher();

        publisher.setName(dto.getName());
        publisher.setCity(dto.getCity());

        return publisher;
    }

    public PublisherResponseDto toResponse(Publisher publisher) {

        PublisherResponseDto dto = new PublisherResponseDto();

        dto.setId(publisher.getId());
        dto.setName(publisher.getName());
        dto.setCity(publisher.getCity());

        return dto;
    }

    public PublisherSummaryDto toSummary(Publisher publisher) {

        PublisherSummaryDto dto = new PublisherSummaryDto();

        dto.setId(publisher.getId());
        dto.setName(publisher.getName());

        return dto;
    }
}