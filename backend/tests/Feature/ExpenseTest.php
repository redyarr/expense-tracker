<?php

namespace Tests\Feature;

use App\Models\Expense;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExpenseTest extends TestCase
{
    use RefreshDatabase;

    public function test_unauthenticated_user_cannot_access_expenses_endpoints(): void
    {
        $this->getJson('/api/expenses')
            ->assertStatus(401)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors']);

        $this->postJson('/api/expenses', [
            'title' => 'Unauthorized Expense',
            'amount' => 25.00,
            'date' => '2026-12-20',
        ])
            ->assertStatus(401)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors']);
    }

    public function test_user_only_sees_their_own_expenses_sorted_by_latest_date(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        Expense::factory()->for($userA)->create([
            'title' => 'Older Expense',
            'amount' => 19.50,
            'date' => '2026-12-01',
        ]);

        Expense::factory()->for($userA)->create([
            'title' => 'Newer Expense',
            'amount' => 89.00,
            'date' => '2026-12-15',
        ]);

        Expense::factory()->for($userB)->create([
            'title' => 'User B Secret Expense',
            'amount' => 999.99,
            'date' => '2026-12-20',
        ]);

        Sanctum::actingAs($userA);

        $response = $this->getJson('/api/expenses');

        $response
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.title', 'Newer Expense')
            ->assertJsonPath('data.1.title', 'Older Expense')
            ->assertJsonMissing(['title' => 'User B Secret Expense']);
    }

    public function test_authenticated_user_can_create_an_expense(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/expenses', [
            'title' => 'Cloud Database Backup',
            'amount' => 42.75,
            'date' => '2026-12-28',
        ]);

        $response
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', 'Cloud Database Backup')
            ->assertJsonPath('data.amount', 42.75)
            ->assertJsonPath('data.date', '2026-12-28');

        $this->assertDatabaseHas('expenses', [
            'user_id' => $user->id,
            'title' => 'Cloud Database Backup',
            'amount' => '42.75',
        ]);
    }

    public function test_create_expense_ignores_injected_user_id_from_request(): void
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();

        Sanctum::actingAs($userA);

        $this->postJson('/api/expenses', [
            'user_id' => $userB->id,
            'title' => 'Tenant Isolation Check',
            'amount' => 15.00,
            'date' => '2026-12-28',
        ])->assertStatus(201);

        $this->assertDatabaseHas('expenses', [
            'user_id' => $userA->id,
            'title' => 'Tenant Isolation Check',
        ]);

        $this->assertDatabaseMissing('expenses', [
            'user_id' => $userB->id,
            'title' => 'Tenant Isolation Check',
        ]);
    }

    public function test_create_expense_returns_unified_422_on_validation_failure(): void
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/expenses', [
            'title' => '',
            'amount' => 0,
            'date' => 'not-a-valid-date',
        ]);

        $response
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure([
                'success',
                'message',
                'errors' => ['title', 'amount', 'date'],
            ]);

        $this->postJson('/api/expenses', [
            'title' => 'Negative Amount Test',
            'amount' => -12.5,
            'date' => '2026-12-28',
        ])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['success', 'message', 'errors' => ['amount']]);
    }
}
