package com.example.Service;

import com.example.Dto.RequestDto.PublisherRequestDto;
import com.example.Dto.ResponseDto.AuthorResponseDto;
import com.example.Dto.ResponseDto.PublisherResponseDto;
import com.example.Entity.Author;
import com.example.Entity.Publisher;
import com.example.Exception.ConflictException;
import com.example.Exception.ResourceNotFoundException;
import com.example.Mapper.PublisherMapper;
import com.example.Repository.BookRepository;
import com.example.Repository.PublisherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PublisherService {

    private final PublisherRepository publisherRepository;
    private final PublisherMapper publisherMapper;
    private final BookRepository bookRepository;

    public PublisherResponseDto createPublisher(
            PublisherRequestDto dto) {

        if (publisherRepository.existsByNameIgnoreCase(dto.getName())) {
            throw new ConflictException("Publisher name already exists");
        }

        Publisher publisher = publisherMapper.toEntity(dto);
        Publisher savedPublisher = publisherRepository.save(publisher);

        return publisherMapper.toResponse(savedPublisher);
    }

    public List<PublisherResponseDto> getPublishers() {

        List<PublisherResponseDto> response = new ArrayList<>();

        List<Publisher> publishers = publisherRepository.findAll();

        for (Publisher publisher : publishers) {
            response.add(publisherMapper.toResponse(publisher));
        }

        return response;
    }

    public PublisherResponseDto getPublisherById(Long id) {

        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Publisher not found: " + id
                        )
                );

        return publisherMapper.toResponse(publisher);
    }

    @Transactional
    public PublisherResponseDto updatePublisherById(
            PublisherRequestDto dto, Long id) {

        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Publisher not found: " + id
                        )
                );

        if (publisherRepository.existsByNameIgnoreCaseAndIdNot(
                dto.getName(), id)) {

            throw new ConflictException("Publisher name already exists");
        }

        publisher.setName(dto.getName());
        publisher.setCity(dto.getCity());

        Publisher updatedPublisher = publisherRepository.save(publisher);

        return publisherMapper.toResponse(updatedPublisher);
    }

    @Transactional(readOnly = true)
    public Page<PublisherResponseDto> getAllPublisherByPage(Pageable pageable){
        Page<Publisher> publishers =publisherRepository.findAll(pageable);
        return publishers.map(publisherMapper::toResponse);

    }

    @Transactional
    public void deletePublisherById(Long id) {

        Publisher publisher = publisherRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Publisher not found: " + id
                        )
                );

        if (bookRepository.existsByPublisherId(id)) {
            throw new ConflictException(
                    "Cannot delete publisher because books are associated with it"
            );
        }

        publisherRepository.delete(publisher);
    }
}