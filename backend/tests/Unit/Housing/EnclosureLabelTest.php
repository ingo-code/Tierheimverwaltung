<?php

use App\Domain\Housing\EnclosureLabel;

it('combines enclosure code and area name', function () {
    $label = new EnclosureLabel(code: 'A3', areaName: 'Hundeauslauf');

    expect($label->full())->toBe('A3 · Hundeauslauf')
        ->and($label->short())->toBe('Gehege A3')
        ->and((string) $label)->toBe('A3 · Hundeauslauf');
});
