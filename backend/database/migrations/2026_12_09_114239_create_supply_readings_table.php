<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/** Box-Management (BX-2): Messwerte der (simulierten) Sensoren für Wasser und Futter. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('supply_readings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('enclosure_id')->constrained()->cascadeOnDelete();
            $table->string('kind', 10);
            $table->unsignedSmallInteger('level');
            $table->timestampTz('measured_at');
            $table->timestamps();

            // „letzter Messwert je Vorrat“ schnell finden
            $table->index(['enclosure_id', 'kind', 'measured_at']);
        });

        DB::statement("ALTER TABLE supply_readings ADD CONSTRAINT supply_readings_kind_valid CHECK (kind IN ('water', 'food'))");
        DB::statement('ALTER TABLE supply_readings ADD CONSTRAINT supply_readings_level_range CHECK (level BETWEEN 0 AND 100)');
    }

    public function down(): void
    {
        Schema::dropIfExists('supply_readings');
    }
};
