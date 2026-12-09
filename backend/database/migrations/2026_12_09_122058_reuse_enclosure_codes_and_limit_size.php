<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Box-Management (BX-5): Codes gelöschter Gehege dürfen wieder vergeben werden,
 * Gehegegröße höchstens 99 m².
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE enclosures DROP CONSTRAINT enclosures_code_unique');
        DB::statement('CREATE UNIQUE INDEX enclosures_code_active ON enclosures (code) WHERE deleted_at IS NULL');

        DB::statement('ALTER TABLE enclosures DROP CONSTRAINT enclosures_size_range');
        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_size_range CHECK (size_m2 BETWEEN 1 AND 99)');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE enclosures DROP CONSTRAINT enclosures_size_range');
        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_size_range CHECK (size_m2 BETWEEN 1 AND 999)');

        DB::statement('DROP INDEX enclosures_code_active');
        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_code_unique UNIQUE (code)');
    }
};
