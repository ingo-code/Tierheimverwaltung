<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Gäste geben erst bei Interesse Name und E-Mail an – ohne Passwort, Foto freiwillig.
 * Die E-Mail ist nur noch unter Konten mit Passwort eindeutig: Ein Gast beweist nicht, dass sie ihm gehört,
 * und darf darum weder ein fremdes Konto bekommen noch an ihm scheitern.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('adopters', function (Blueprint $table) {
            $table->dropUnique(['email']);
            $table->string('password')->nullable()->change();
            $table->string('photo_path')->nullable()->change();
        });

        DB::statement('CREATE UNIQUE INDEX adopters_account_email_unique ON adopters (email) WHERE password IS NOT NULL');
    }

    /** Schlägt bewusst fehl, solange es Gäste gibt – sie gehen nicht still verloren. */
    public function down(): void
    {
        DB::statement('DROP INDEX adopters_account_email_unique');

        Schema::table('adopters', function (Blueprint $table) {
            $table->string('password')->nullable(false)->change();
            $table->string('photo_path')->nullable(false)->change();
            $table->unique('email');
        });
    }
};
