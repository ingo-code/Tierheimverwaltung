<?php

use App\Domain\Animal\WaterNeed;

it('calculates 50 to 60 ml per kg and day', function () {
    $need = WaterNeed::fromWeightKg(4.0);

    expect($need->minMl())->toBe(200)
        ->and($need->maxMl())->toBe(240);
});

it('labels the range in litres with one decimal when both ends differ', function () {
    expect(WaterNeed::fromWeightKg(30.0)->label())->toBe('1,5–1,8 l / Tag')
        ->and(WaterNeed::fromWeightKg(12.0)->label())->toBe('0,6–0,7 l / Tag');
});

it('switches to two decimals when one decimal would show the same value twice', function () {
    expect(WaterNeed::fromWeightKg(4.0)->label())->toBe('0,20–0,24 l / Tag')   // 0,2–0,2 wäre nichtssagend
        ->and(WaterNeed::fromWeightKg(9.0)->label())->toBe('0,45–0,54 l / Tag')
        ->and(WaterNeed::fromWeightKg(2.0)->label())->toBe('0,10–0,12 l / Tag');
});

it('uses three decimals only for tiny animals where two would still be equal', function () {
    expect(WaterNeed::fromWeightKg(0.1)->label())->toBe('0,005–0,006 l / Tag');
});

it('rounds half up for the shown decimals', function () {
    // 150–180 ml → 0,2 (0,15 aufgerundet) – 0,2 → gleich → zwei Stellen
    expect(WaterNeed::fromWeightKg(3.0)->label())->toBe('0,15–0,18 l / Tag')
        // 1250–1500 ml → 1,3–1,5
        ->and(WaterNeed::fromWeightKg(25.0)->label())->toBe('1,3–1,5 l / Tag');
});

it('rounds odd weights to whole millilitres', function () {
    $need = WaterNeed::fromWeightKg(3.33);

    expect($need->minMl())->toBe(167)       // 166,5 ml
        ->and($need->maxMl())->toBe(200)    // 199,8 ml
        ->and($need->label())->toBe('0,17–0,20 l / Tag');
});

it('labels a missing weight as unknown', function () {
    $need = WaterNeed::fromWeightKg(null);

    expect($need->label())->toBe('unbekannt')
        ->and($need->minMl())->toBeNull()
        ->and($need->maxMl())->toBeNull();
});
