<?php

use Illuminate\Support\Facades\Route;

// Serve the React single-page app for every non-API route.
Route::view('/{any?}', 'app')->where('any', '^(?!api).*$');
