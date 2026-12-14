<?php

use App\Domain\Matching\Adopter;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/*
| Feature-Tests laufen mit der Laravel-TestCase (HTTP-Helfer wie getJson()).
| Tests mit Daten bekommen RefreshDatabase: Migrationen einmal, danach läuft
| jeder Test in einer Transaktion, die am Ende zurückgerollt wird.
| (HealthTest bewusst ohne – er trennt die DB-Verbindung absichtlich.)
*/

pest()->extend(TestCase::class)
    ->in('Feature');

pest()->use(RefreshDatabase::class)
    ->in('Feature/Animals', 'Feature/Housing', 'Feature/Health', 'Feature/Media', 'Feature/Slider', 'Feature/Auth', 'Feature/Matching', 'Feature/Matches', 'Feature/Console');

// Personal-Bereiche: jeder Test läuft mit einem Personal-Token (Ability „staff“).
// Zugriffsschutz selbst wird in Feature/Auth getestet.
pest()->beforeEach(fn () => actingAsStaff())
    ->in('Feature/Animals', 'Feature/Housing', 'Feature/Health', 'Feature/Media', 'Feature/Slider', 'Feature/Matches');

// Matching-Bereiche: jeder Test läuft als angemeldete Interessentin (Ability „adopter“).
pest()->beforeEach(function () {
    $this->adopter = actingAsAdopter();
})->in('Feature/Matching');

function actingAsStaff(?User $user = null): User
{
    $user ??= User::factory()->create();
    Sanctum::actingAs($user, ['staff']);

    return $user;
}

function actingAsAdopter(?Adopter $adopter = null): Adopter
{
    $adopter ??= Adopter::factory()->create();
    Sanctum::actingAs($adopter, ['adopter']);

    return $adopter;
}

/**
 * Testfoto, das die automatische Bildprüfung besteht (scharfe Kanten, mittlere Helligkeit).
 * UploadedFile::fake()->image() ist einfarbig und würde als „unscharf/zu dunkel“ abgelehnt.
 */
function recognizablePhoto(int $width = 1600, int $height = 1200, string $name = 'foto.jpg'): UploadedFile
{
    $image = imagecreatetruecolor($width, $height);
    $dark = imagecolorallocate($image, 70, 90, 80);
    $light = imagecolorallocate($image, 210, 195, 170);
    $square = 40;
    for ($y = 0; $y < $height; $y += $square) {
        for ($x = 0; $x < $width; $x += $square) {
            $color = (intdiv($x, $square) + intdiv($y, $square)) % 2 === 0 ? $dark : $light;
            imagefilledrectangle($image, $x, $y, $x + $square - 1, $y + $square - 1, $color);
        }
    }

    ob_start();
    imagejpeg($image, null, 90);

    return UploadedFile::fake()->createWithContent($name, (string) ob_get_clean());
}

/** Gültiges Passwort für Testkonten, je Testlauf neu erzeugt: keines steht im Repository. */
function testPassword(): string
{
    static $password;

    return $password ??= Str::random(16);
}
