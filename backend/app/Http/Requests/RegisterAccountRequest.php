<?php

namespace App\Http\Requests;

use App\Domain\Matching\Adopter;
use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

final class RegisterAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('email'))) {
            $this->merge(['email' => Str::lower($this->input('email'))]);
        }
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Zusammen höchstens 100 Zeichen (Spalte adopters.name)
            'first_name' => ['required', 'string', 'max:49'],
            'last_name' => ['required', 'string', 'max:50'],
            'email' => [
                'required', 'string', 'email', 'max:255',
                // Ein Login für alle → eine E-Mail darf nur zu einem Konto gehören; Gäste haben keins
                Rule::unique(User::class),
                Rule::unique(Adopter::class)->whereNotNull('password'),
            ],
            'password' => ['required', 'string', 'confirmed', Password::min(10)],
            'is_staff' => ['sometimes', 'boolean'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'first_name.required' => 'Bitte gib deinen Vornamen an.',
            'first_name.max' => 'Der Vorname darf höchstens :max Zeichen lang sein.',
            'last_name.required' => 'Bitte gib deinen Namen an.',
            'last_name.max' => 'Der Name darf höchstens :max Zeichen lang sein.',
            'email.required' => 'Bitte gib deine E-Mail-Adresse an.',
            'email.email' => 'Bitte gib eine gültige E-Mail-Adresse an.',
            'email.unique' => 'Für diese E-Mail-Adresse gibt es schon ein Konto.',
            'password.required' => 'Bitte wähle ein Passwort.',
            'password.confirmed' => 'Die Passwörter stimmen nicht überein.',
            'password.min' => 'Das Passwort braucht mindestens :min Zeichen.',
        ];
    }

    public function fullName(): string
    {
        return $this->validated('first_name').' '.$this->validated('last_name');
    }
}
