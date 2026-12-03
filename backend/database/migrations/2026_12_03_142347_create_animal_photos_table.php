<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animal_photos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->string('path');
            $table->unsignedSmallInteger('width');
            $table->unsignedSmallInteger('height');
            $table->unsignedInteger('size_bytes');
            $table->boolean('is_primary')->default(false);
            $table->unsignedSmallInteger('sort_order');
            $table->timestamps();
        });

        // Partial Unique Index: höchstens EIN Hauptfoto pro Tier
        DB::statement('CREATE UNIQUE INDEX animal_photos_one_primary ON animal_photos (animal_id) WHERE is_primary');
    }

    public function down(): void
    {
        Schema::dropIfExists('animal_photos');
    }
};
