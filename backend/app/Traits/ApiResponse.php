<?php

namespace App\Traits;

use App\Support\ApiResponseBuilder;
use Illuminate\Http\JsonResponse;

trait ApiResponse
{
    /**
     * Return a unified success JSON response.
     *
     * @param  array<string, string>  $headers
     */
    protected function successResponse(
        mixed $data = null,
        string $message = 'Success',
        int $status = 200,
        array $headers = [],
    ): JsonResponse {
        return ApiResponseBuilder::success($data, $message, $status, $headers);
    }

    /**
     * Return a unified error JSON response.
     *
     * @param  array<string, mixed>  $errors
     * @param  array<string, string>  $headers
     */
    protected function errorResponse(
        string $message,
        array $errors = [],
        int $status = 400,
        array $headers = [],
    ): JsonResponse {
        return ApiResponseBuilder::error($message, $errors, $status, $headers);
    }
}
