<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreExpenseRequest;
use App\Http\Resources\ExpenseResource;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    use ApiResponse;

    /**
     * List all expenses belonging strictly to the authenticated user, newest date first.
     */
    public function index(Request $request): JsonResponse
    {
        $expenses = $request->user()->expenses()->latest('date')->get();

        return $this->successResponse(
            ExpenseResource::collection($expenses),
            'Expenses retrieved successfully.',
            200,
        );
    }

    /**
     * Store a new expense scoped strictly to the authenticated user.
     */
    public function store(StoreExpenseRequest $request): JsonResponse
    {
        $expense = $request->user()->expenses()->create($request->validated());

        return $this->successResponse(
            new ExpenseResource($expense),
            'Expense created successfully.',
            201,
        );
    }
}
