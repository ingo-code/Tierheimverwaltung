<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            // Liste der Tierarten, die der Bereich aufnimmt; bestehende Bereiche nehmen zunächst alle auf
            $table->jsonb('allowed_species')->default('["dog","cat"]');
        });
    }

    public function down(): void
    {
        Schema::table('areas', function (Blueprint $table) {
            $table->dropColumn('allowed_species');
        });
    }
};
