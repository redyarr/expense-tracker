<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with two isolated test users and realistic expenses.
     */
    public function run(): void
    {
        $user1 = User::query()->updateOrCreate(
            ['email' => 'user1@example.com'],
            [
                'name' => 'Alex Morgan',
                'password' => 'password123',
            ],
        );

        if ($user1->expenses()->doesntExist()) {
            $user1->expenses()->createMany([
                [
                    'title' => 'Cloud Infrastructure Hosting',
                    'amount' => 149.00,
                    'date' => now()->subDays(1)->toDateString(),
                ],
                [
                    'title' => 'Team Espresso & Pastries',
                    'amount' => 34.50,
                    'date' => now()->subDays(3)->toDateString(),
                ],
                [
                    'title' => 'Annual Domain Renewal',
                    'amount' => 24.99,
                    'date' => now()->subDays(6)->toDateString(),
                ],
                [
                    'title' => 'Ergonomic Aluminum Monitor Stand',
                    'amount' => 128.75,
                    'date' => now()->subDays(10)->toDateString(),
                ],
                [
                    'title' => 'Airport Ride Share',
                    'amount' => 46.20,
                    'date' => now()->subDays(14)->toDateString(),
                ],
            ]);
        }

        $user2 = User::query()->updateOrCreate(
            ['email' => 'user2@example.com'],
            [
                'name' => 'Jordan Lee',
                'password' => 'password123',
            ],
        );

        if ($user2->expenses()->doesntExist()) {
            $user2->expenses()->createMany([
                [
                    'title' => 'Coworking Space Day Pass',
                    'amount' => 45.00,
                    'date' => now()->subDays(2)->toDateString(),
                ],
                [
                    'title' => 'Design Tooling Subscription',
                    'amount' => 15.00,
                    'date' => now()->subDays(5)->toDateString(),
                ],
                [
                    'title' => 'Client Strategy Lunch',
                    'amount' => 86.40,
                    'date' => now()->subDays(9)->toDateString(),
                ],
                [
                    'title' => 'USB-C Docking Station',
                    'amount' => 179.99,
                    'date' => now()->subDays(12)->toDateString(),
                ],
            ]);
        }
    }
}
