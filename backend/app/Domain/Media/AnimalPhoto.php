<?php

namespace App\Domain\Media;

use Database\Factories\AnimalPhotoFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

/**
 * Foto eines Tieres (Datei liegt auf der Disk DISK).
 * Bewusst ohne Relation zurück zum Tier (keine Kreise zwischen Modulen).
 *
 * @property int $id
 * @property int $animal_id
 * @property string $path
 * @property int $width
 * @property int $height
 * @property int $size_bytes
 * @property bool $is_primary
 * @property int $sort_order
 */
class AnimalPhoto extends Model
{
    /** @use HasFactory<AnimalPhotoFactory> */
    use HasFactory;

    public const DISK = 'public';

    protected $fillable = ['animal_id', 'path', 'width', 'height', 'size_bytes', 'is_primary', 'sort_order'];

    protected function casts(): array
    {
        return ['is_primary' => 'boolean'];
    }

    public function url(): string
    {
        return Storage::disk(self::DISK)->url($this->path);
    }

    protected static function newFactory(): AnimalPhotoFactory
    {
        return AnimalPhotoFactory::new();
    }
}
