<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Box-Management (BX-1): Ein Gehege beherbergt genau ein Tier.
 * Kapazität entfällt, dafür Größe in m² und Soft Delete.
 */
return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE enclosures DROP CONSTRAINT enclosures_capacity_positive');

        Schema::table('enclosures', function (Blueprint $table) {
            $table->dropColumn('capacity');
            // Default nur, damit bestehende Zeilen einen Wert bekommen – wird gleich wieder entfernt
            $table->unsignedSmallInteger('size_m2')->default(10);
            $table->softDeletes();
        });

        DB::statement('ALTER TABLE enclosures ALTER COLUMN size_m2 DROP DEFAULT');
        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_size_range CHECK (size_m2 BETWEEN 1 AND 999)');

        // Höchstens EIN aktuelles Tier pro Gehege – ersetzt den einfachen Index aus TS-S2
        DB::statement('DROP INDEX placements_open_per_enclosure');
        DB::statement('CREATE UNIQUE INDEX placements_one_open_per_enclosure ON placements (enclosure_id) WHERE removed_at IS NULL');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX placements_one_open_per_enclosure');
        DB::statement('CREATE INDEX placements_open_per_enclosure ON placements (enclosure_id) WHERE removed_at IS NULL');

        DB::statement('ALTER TABLE enclosures DROP CONSTRAINT enclosures_size_range');

        Schema::table('enclosures', function (Blueprint $table) {
            $table->dropSoftDeletes();
            $table->dropColumn('size_m2');
            $table->unsignedSmallInteger('capacity')->default(1);
        });

        DB::statement('ALTER TABLE enclosures ADD CONSTRAINT enclosures_capacity_positive CHECK (capacity >= 1)');
    }
};
