<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Unveränderlich: kein updated_at, kein Rückgängig (F22)
        Schema::create('swipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('adopter_id')->constrained()->cascadeOnDelete();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->string('decision', 10); // like | pass
            $table->timestamp('created_at')->useCurrent();

            $table->unique(['adopter_id', 'animal_id']); // jedes Tier nur einmal pro Person
        });

        // Entsteht automatisch aus einem Like; bearbeitet wird er in TS-M3
        Schema::create('matches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('swipe_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignId('adopter_id')->constrained()->cascadeOnDelete();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->string('status', 20)->default('new'); // new | confirmed | rejected | adopted
            $table->string('rejection_reason', 20)->nullable(); // declined | animal_adopted
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('handled_at')->nullable();
            $table->timestamp('seen_by_adopter_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']); // Personal-Liste „neue Likes“
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('matches');
        Schema::dropIfExists('swipes');
    }
};
