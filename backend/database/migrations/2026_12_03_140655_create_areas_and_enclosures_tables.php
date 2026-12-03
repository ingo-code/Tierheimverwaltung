<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('areas', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->timestamps();
        });

        Schema::create('enclosures', function (Blueprint $table) {
            $table->id();
            $table->foreignId('area_id')->constrained()->restrictOnDelete();
            $table->string('code', 20)->unique();
            $table->unsignedSmallInteger('capacity');
            $table->timestamps();
        });

        // Laravel kennt keinen Check-Constraint im Schema-Builder → direkt in SQL (Postgres)
        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_capacity_positive CHECK (capacity >= 1)');
    }

    public function down(): void
    {
        Schema::dropIfExists('enclosures');
        Schema::dropIfExists('areas');
    }
};
