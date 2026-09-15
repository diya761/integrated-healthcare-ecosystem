package com.healthcare.backend.common.exception;

public class RequiredIdentifierMissingException extends RuntimeException {

    public RequiredIdentifierMissingException(String message){
        super(message);
    }
}
