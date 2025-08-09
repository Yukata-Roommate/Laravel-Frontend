<a {{ $attributes->merge($merge) }}>
    <div class="d-flex justify-content-between">
        <p class="{{ $titleClass }}">
            {{ $title }}
        </p>

        @isset($header)
            {{ $header }}
        @endisset
    </div>

    @if ($slot->isNotEmpty())
        <div class="{{ $slotClass }}">
            {{ $slot }}
        </div>
    @endif
</a>
