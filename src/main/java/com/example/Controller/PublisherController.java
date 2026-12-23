package com.example.Controller;

import com.example.Dto.RequestDto.PublisherRequestDto;
import com.example.Dto.ResponseDto.AuthorResponseDto;
import com.example.Dto.ResponseDto.PublisherResponseDto;
import com.example.Exception.BadRequestException;
import com.example.Service.PublisherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/publishers")
@RequiredArgsConstructor
public class PublisherController {

    private final PublisherService publisherService;

    @PostMapping
    public ResponseEntity<PublisherResponseDto> createPublisher(
            @Valid @RequestBody PublisherRequestDto dto) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(publisherService.createPublisher(dto));
    }

    @GetMapping
    public ResponseEntity<List<PublisherResponseDto>> getPublishers() {

        return ResponseEntity.ok(
                publisherService.getPublishers()
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<PublisherResponseDto> getPublisherById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                publisherService.getPublisherById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<PublisherResponseDto> updatePublisher(
            @PathVariable Long id,
            @Valid @RequestBody PublisherRequestDto dto) {

        return ResponseEntity.ok(
                publisherService.updatePublisherById(dto, id)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePublisher(
            @PathVariable Long id) {

        publisherService.deletePublisherById(id);

        return ResponseEntity.noContent().build();
    }
    @GetMapping("/page")
    public ResponseEntity<Page<PublisherResponseDto>> getPublisherPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        if (page < 0 || size <= 0 || size > 100) {
            throw new BadRequestException("Invalid pagination parameters");
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());

        return ResponseEntity.ok(
                publisherService.getAllPublisherByPage(pageable)
        );
    }

}