<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Minimaler Tier-Status (TS-M3): in_shelter | adopted – Inkrement 06 erweitert ihn
        Schema::table('animals', function (Blueprint $table) {
            $table->string('status', 20)->default('in_shelter')->index();
        });
    }

    public function down(): void
    {
        Schema::table('animals', function (Blueprint $table) {
            $table->dropColumn('status');
        });
    }
};
