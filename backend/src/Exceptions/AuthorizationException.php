<?php

namespace NccLoan\Exceptions;

class AuthorizationException extends \Exception
{
    public function __construct(string $message = 'Access denied', int $code = 403)
    {
        parent::__construct($message, $code);
    }
}