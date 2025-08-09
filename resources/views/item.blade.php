<div {{ $attributes->merge($merge) }}>
    <div class="d-flex justify-content-between mb-3">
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
</div>
