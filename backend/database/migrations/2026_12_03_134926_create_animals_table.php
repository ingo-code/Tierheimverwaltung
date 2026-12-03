<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('animals', function (Blueprint $table) {
            $table->id();
            // Strings statt DB-Enums: neue Werte (z. B. weitere Tierarten) brauchen keine Migration,
            // erlaubte Werte prüfen PHP-Enum + FormRequest.
            $table->string('species', 20);
            $table->string('name', 100);
            $table->string('breed', 100);
            $table->string('sex', 20);
            $table->string('color', 100)->nullable();
            $table->date('birth_date')->nullable();
            $table->boolean('birth_date_estimated')->default(false);
            $table->timestamps();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('animals');
    }
};
