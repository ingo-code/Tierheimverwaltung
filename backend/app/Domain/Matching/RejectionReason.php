<?php

namespace App\Domain\Matching;

/** Warum ein Match abgelehnt wurde – M4 wählt danach den Text der E-Mail (F35). */
enum RejectionReason: string
{
    case Declined = 'declined';
    case AnimalAdopted = 'animal_adopted';
}
