<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Wer sich selbst als Personal registriert, wartet auf Freigabe. Bisherige Konten gelten als freigegeben. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->timestamp('approved_at')->nullable();
        });

        DB::table('users')->update(['approved_at' => now()]);
    }

    /** Ohne die Spalte wären wartende Konten sofort Personal – darum gehen sie vorher. */
    public function down(): void
    {
        DB::table('users')->whereNull('approved_at')->delete();

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('approved_at');
        });
    }
};
