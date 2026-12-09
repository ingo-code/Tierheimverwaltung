<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Inkrement 05: Gewicht ist Grundlage für den Trinkwasserbedarf – optional, Bestandstiere bleiben leer
        Schema::table('animals', function (Blueprint $table) {
            $table->decimal('weight_kg', 5, 2)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropColumn('weight_kg');
        });
    }
};
