<?php

namespace App\Domain\Shared;

use DomainException;

/**
 * Eine Geschäftsregel wurde verletzt (z. B. „Gehege ist voll“).
 * Kennt kein HTTP – bootstrap/app.php übersetzt sie zentral in eine 422-Antwort
 * mit Fehler am Feld field().
 */
abstract class DomainRuleViolation extends DomainException
{
    abstract public function field(): string;
}
