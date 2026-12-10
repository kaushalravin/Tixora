package com.kaushal.tixora.controllers;

import com.kaushal.tixora.domain.dtos.ErrorDto;
import com.kaushal.tixora.domain.entities.TicketType;
import com.kaushal.tixora.exceptions.*;
import jakarta.validation.ConstraintViolationException;
import jdk.jshell.spi.ExecutionControl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(TicketSoldOutException.class)
    public ResponseEntity<ErrorDto> handleQrCodeNotFoundException(
            TicketSoldOutException ex
    ){
        log.error("Ticket sold out exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Ticket sold out");
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(QrCodeNotFoundException.class)
    public ResponseEntity<ErrorDto> handleQrCodeNotFoundException(
            QrCodeNotFoundException ex
    ){
        log.error("Qr code not found exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Qr code not found");
        return new ResponseEntity<>(errorDto,HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @ExceptionHandler(QrCodeGenerationException.class)
    public ResponseEntity<ErrorDto> handleQrCodeGenerationException(
            QrCodeGenerationException ex
    ){
        log.error("Qr code generation exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Unable to generate the Qr code");
        return new ResponseEntity<>(errorDto,HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @ExceptionHandler(EventUpdateException.class)
    public ResponseEntity<ErrorDto> handleUserNotFoundException(
            EventUpdateException ex
    ){
        log.error("Event update exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Unable to update the Event");
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(TicketTypeNotFoundException.class)
    public ResponseEntity<ErrorDto> handleUserNotFoundException(
            TicketTypeNotFoundException ex
    ){
        log.error("Ticket Type not found exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Ticket Type not found ");
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(EventNotFoundException.class)
    public ResponseEntity<ErrorDto> handleUserNotFoundException(
            EventNotFoundException ex
    ){
        log.error("Event not found exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("Event not found ");
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(UserNotFoundException.class)
    public ResponseEntity<ErrorDto> handleUserNotFoundException(
            UserNotFoundException ex
    ){
        log.error("a user not found exception occurred"+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("User not found ");
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorDto> handleMethodArgumentNotValidException(
            MethodArgumentNotValidException ex
    ){
        log.error("A method argument not valid exception occurred "+ex.getMessage());
        BindingResult bindingResult=ex.getBindingResult();
        String message=bindingResult.getFieldErrors()
                .stream()
                .findFirst()
                .map(violation->violation.getField()+":"+violation.getDefaultMessage())
                .orElse("A validation error in the request occurred");

        ErrorDto errorDto=new ErrorDto();
        errorDto.setError(message);
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorDto> handleConstraintViolationException(
            ConstraintViolationException ex
    ){
        log.error("A constraint violation exception occurred"+ex.getMessage());
        String message=ex.getConstraintViolations()
                .stream()
                .findFirst()
                .map(violation-> violation.getPropertyPath() + ":" + violation.getMessage())
                .orElse("A constraint violation occurred");
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError(message);
        return new ResponseEntity<>(errorDto,HttpStatus.BAD_REQUEST);

    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorDto> handleException(Exception ex){
        log.error("an generic exception occurred "+ex.getMessage());
        ErrorDto errorDto=new ErrorDto();
        errorDto.setError("An exception occured in the server");
        return new ResponseEntity<>(errorDto,HttpStatus.INTERNAL_SERVER_ERROR);
    }


}
