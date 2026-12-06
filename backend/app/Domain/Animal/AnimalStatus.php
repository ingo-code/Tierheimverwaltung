<?php

namespace App\Domain\Animal;

/** Minimaler Lebenszyklus eines Tiers (TS-M3) – Inkrement 06 ergänzt „aufgenommen“, „verstorben“ … */
enum AnimalStatus: string
{
    case InShelter = 'in_shelter';
    case Adopted = 'adopted';
}
