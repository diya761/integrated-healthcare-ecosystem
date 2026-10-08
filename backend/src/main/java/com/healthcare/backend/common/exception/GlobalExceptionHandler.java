package com.healthcare.backend.common.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.healthcare.backend.common.dto.ExceptionResponseDto;
import com.healthcare.backend.common.dto.ValidationExceptionResponseDto;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

        @ExceptionHandler(AuthorizationDeniedException.class)
        public ResponseEntity<ExceptionResponseDto> handleAuthorizationDeniedException(AuthorizationDeniedException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.FORBIDDEN.value(),
                                HttpStatus.FORBIDDEN.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.FORBIDDEN)
                                .body(resp);
        }

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ValidationExceptionResponseDto> handleMethodArgumentNotValidException(
                        MethodArgumentNotValidException ex, HttpServletRequest request) {

                Map<String, String> fieldErrors = new HashMap<>();

                ex.getBindingResult().getFieldErrors()
                                .forEach(error -> fieldErrors.put(error.getField(), error.getDefaultMessage()));

                ValidationExceptionResponseDto resp = new ValidationExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.BAD_REQUEST.value(),
                                HttpStatus.BAD_REQUEST.getReasonPhrase(),
                                "Validation failed",
                                request.getRequestURI(),
                                fieldErrors);

                return ResponseEntity
                                .status(HttpStatus.BAD_REQUEST)
                                .body(resp);
        }

        @ExceptionHandler(DuplicateResourceException.class)
        public ResponseEntity<ExceptionResponseDto> handleDuplicateResourceException(
                        DuplicateResourceException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                HttpStatus.CONFLICT.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.CONFLICT)
                                .body(resp);
        }

        @ExceptionHandler(InsufficientStockException.class)
        public ResponseEntity<ExceptionResponseDto> InsufficientStockException(
                        InsufficientStockException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                HttpStatus.CONFLICT.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.CONFLICT)
                                .body(resp);
        }

        @ExceptionHandler(RequiredIdentifierMissingException.class)
        public ResponseEntity<ExceptionResponseDto> RequiredIdentifierMissingException(
                        RequiredIdentifierMissingException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.BAD_REQUEST.value(),
                                HttpStatus.BAD_REQUEST.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.BAD_REQUEST)
                                .body(resp);
        }

        @ExceptionHandler(UnauthorizedActionException.class)
        public ResponseEntity<ExceptionResponseDto> UnauthorizedActionException(
                        UnauthorizedActionException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.UNAUTHORIZED.value(),
                                HttpStatus.UNAUTHORIZED.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.UNAUTHORIZED)
                                .body(resp);
        }

        @ExceptionHandler(ResourceNotFoundException.class)
        public ResponseEntity<ExceptionResponseDto> handleResourceNotFoundException(ResourceNotFoundException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.NOT_FOUND.value(),
                                HttpStatus.NOT_FOUND.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.NOT_FOUND)
                                .body(resp);
        }

        @ExceptionHandler(RuntimeException.class)
        public ResponseEntity<ExceptionResponseDto> handleRuntimeException(RuntimeException ex,
                        HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body(resp);
        }

        @ExceptionHandler(Exception.class)
        public ResponseEntity<ExceptionResponseDto> handleGenericException(Exception ex, HttpServletRequest request) {

                ExceptionResponseDto resp = new ExceptionResponseDto(
                                LocalDateTime.now(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
                                ex.getMessage(),
                                request.getRequestURI());

                return ResponseEntity
                                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body(resp);
        }

}
