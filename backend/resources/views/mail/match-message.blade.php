<x-mail::message>
# Neue Nachricht zu {{ $animal->name }}

**{{ $adopter->name }}** ({{ $adopter->email }}@if ($adopter->phone), {{ $adopter->phone }}@endif) schreibt:

<x-mail::panel>
{{ $text }}
</x-mail::panel>

Mit „Antworten“ geht deine E-Mail direkt an {{ $adopter->name }}.
</x-mail::message>
