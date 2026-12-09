<?php

use App\Domain\Animal\WaterNeed;

it('calculates 50 to 60 ml per kg and day', function () {
    $need = WaterNeed::fromWeightKg(4.0);

    expect($need->minMl())->toBe(200)
        ->and($need->maxMl())->toBe(240);
});

it('labels the range in litres with three decimals', function () {
    expect(WaterNeed::fromWeightKg(4.0)->label())->toBe('0,200–0,240 l / Tag')
        ->and(WaterNeed::fromWeightKg(30.0)->label())->toBe('1,500–1,800 l / Tag');
});

it('rounds odd weights to whole millilitres', function () {
    $need = WaterNeed::fromWeightKg(3.33);

    expect($need->minMl())->toBe(167)       // 166,5 ml
        ->and($need->maxMl())->toBe(200)    // 199,8 ml
        ->and($need->label())->toBe('0,167–0,200 l / Tag');
});

it('labels a missing weight as unknown', function () {
    $need = WaterNeed::fromWeightKg(null);

    expect($need->label())->toBe('unbekannt')
        ->and($need->minMl())->toBeNull()
        ->and($need->maxMl())->toBeNull();
});
