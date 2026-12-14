<?php

namespace App\Domain\Matching;

use Database\Factories\AdopterFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\HasApiTokens;

/**
 * Interessent:in (getrennt vom Personal = User): Gast mit Name und E-Mail oder Konto mit Passwort.
 * Das Profilfoto ist personenbezogen und liegt auf der privaten Disk PHOTO_DISK.
 *
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string|null $password
 * @property string|null $photo_path
 * @property string|null $phone
 */
class Adopter extends Authenticatable
{
    /** @use HasFactory<AdopterFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    public const PHOTO_DISK = 'local';

    public const TOKEN_ABILITY = 'adopter';

    protected $fillable = ['name', 'email', 'password', 'photo_path', 'phone'];

    protected $hidden = ['password'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /** Signierte, 30 Minuten gültige URL – ohne Signatur gibt es das Foto nicht. null = kein Foto angegeben. */
    public function photoUrl(): ?string
    {
        if ($this->photo_path === null) {
            return null;
        }

        return URL::temporarySignedRoute('media.adopter-photo', now()->addMinutes(30), ['adopter' => $this->id]);
    }

    /** Gäste haben nur Name und E-Mail, aber kein Passwort. */
    public function hasAccount(): bool
    {
        return $this->password !== null;
    }

    protected static function newFactory(): AdopterFactory
    {
        return AdopterFactory::new();
    }
}
