<?php

return [
    // Token (Bearer) authentication only - no cookie/SPA stateful domains needed.
    'stateful' => [],

    'guard' => [],

    // Tokens do not expire by default; set a number of minutes to enforce expiry.
    'expiration' => null,

    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),

    'middleware' => [
        'authenticate_session' => Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
        'encrypt_cookies' => Illuminate\Cookie\Middleware\EncryptCookies::class,
        'validate_csrf_token' => Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ],
];
