<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;

final class ApiResponseBuilder
{
    /**
     * Build a unified success JSON response.
     */
    public static function success(
        mixed $data = null,
        string $message = 'Success',
        int $status = 200,
        array $headers = [],
    ): JsonResponse {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data' => $data,
        ], $status, $headers);
    }

    /**
     * Build a unified error JSON response.
     *
     * @param  array<string, mixed>  $errors
     * @param  array<string, string>  $headers
     */
    public static function error(
        string $message,
        array $errors = [],
        int $status = 400,
        array $headers = [],
    ): JsonResponse {
        return response()->json([
            'success' => false,
            'message' => $message,
            'errors' => $errors === [] ? (object) [] : $errors,
        ], $status, $headers);
    }
}
