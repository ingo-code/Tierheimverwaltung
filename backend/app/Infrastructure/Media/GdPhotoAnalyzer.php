<?php

namespace App\Infrastructure\Media;

use App\Domain\Media\PhotoMetrics;

/**
 * Misst Helligkeit, Kontrast und Schärfe eines Fotos mit GD.
 * Gemessen wird auf einer Kopie mit 400 px langer Kante – schnell und unabhängig von der Kameraauflösung.
 */
final class GdPhotoAnalyzer
{
    private const ANALYSIS_EDGE = 400;

    public function analyze(string $path): PhotoMetrics
    {
        $original = is_file($path) && str_starts_with((string) mime_content_type($path), 'image/')
            ? imagecreatefromstring((string) file_get_contents($path))
            : false;
        if ($original === false) {
            throw new UnreadablePhoto("Foto nicht lesbar: {$path}");
        }

        $width = imagesx($original);
        $height = imagesy($original);
        $luma = $this->lumaGrid($this->scaleForAnalysis($original, $width, $height));

        [$brightness, $contrast] = $this->meanAndStdDev($luma);

        return new PhotoMetrics($width, $height, $brightness, $contrast, $this->laplaceVariance($luma));
    }

    private function scaleForAnalysis(\GdImage $image, int $width, int $height): \GdImage
    {
        $factor = self::ANALYSIS_EDGE / max($width, $height);

        return imagescale($image, max(1, (int) round($width * $factor)), max(1, (int) round($height * $factor)));
    }

    /** @return list<list<float>> Helligkeit 0–255 pro Pixel (Gewichtung nach ITU-R BT.601) */
    private function lumaGrid(\GdImage $image): array
    {
        $grid = [];
        for ($y = 0, $h = imagesy($image); $y < $h; $y++) {
            $row = [];
            for ($x = 0, $w = imagesx($image); $x < $w; $x++) {
                $rgb = imagecolorat($image, $x, $y);
                $row[] = 0.299 * (($rgb >> 16) & 0xFF) + 0.587 * (($rgb >> 8) & 0xFF) + 0.114 * ($rgb & 0xFF);
            }
            $grid[] = $row;
        }

        return $grid;
    }

    /** @param list<list<float>> $luma  @return array{float, float} */
    private function meanAndStdDev(array $luma): array
    {
        $values = array_merge(...$luma);
        $mean = array_sum($values) / count($values);
        $variance = array_sum(array_map(fn (float $v) => ($v - $mean) ** 2, $values)) / count($values);

        return [$mean, sqrt($variance)];
    }

    /** Laplace-Filter (Kantendetektor): viele starke Kanten = hohe Varianz = scharf. */
    private function laplaceVariance(array $luma): float
    {
        $responses = [];
        for ($y = 1, $h = count($luma) - 1; $y < $h; $y++) {
            for ($x = 1, $w = count($luma[0]) - 1; $x < $w; $x++) {
                $responses[] = $luma[$y - 1][$x] + $luma[$y + 1][$x] + $luma[$y][$x - 1] + $luma[$y][$x + 1] - 4 * $luma[$y][$x];
            }
        }
        if ($responses === []) {
            return 0.0;
        }

        return $this->meanAndStdDev([$responses])[1] ** 2;
    }
}
