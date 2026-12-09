<?php

use App\Domain\Housing\SupplyKind;

it('knows rate and label of each supply', function () {
    expect(SupplyKind::Water->ratePerHour())->toBe(5.0)
        ->and(SupplyKind::Food->ratePerHour())->toBe(3.0)
        ->and(SupplyKind::Water->label())->toBe('Wasser')
        ->and(SupplyKind::Food->label())->toBe('Futter')
        ->and(SupplyKind::from('water'))->toBe(SupplyKind::Water);
});
