<x-yukata-rm::form.group class="markdown-editor">
    <div class="markdown-editor__header">
        <label class="header__title" for="{{ $id }}">{{ $label }}</label>

        <div class="markdown-editor__buttons">
            <button type="button" class="button markdown-show-feature-button" category="heading"
                editor-id="{{ $id }}">
                <i class="bi bi-type-h1"></i>
            </button>

            <button type="button" class="button markdown-show-feature-button" category="text"
                editor-id="{{ $id }}">
                <i class="bi bi-fonts"></i>
            </button>

            <button type="button" class="button markdown-show-feature-button" category="list"
                editor-id="{{ $id }}">
                <i class="bi bi-list-ul"></i>
            </button>

            <button type="button" class="button markdown-show-feature-button" category="other"
                editor-id="{{ $id }}">
                <i class="bi bi-plus-circle"></i>
            </button>

            <button type="button" class="button--preview markdown-preview-button" source="{{ $id }}">
                <i class="bi bi-eye"></i>
            </button>
        </div>
    </div>

    <div class="markdown-editor__buttons--feature markdown-feature-buttons" category="heading"
        editor-id="{{ $id }}">
        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="1">
            <i class="bi bi-type-h1"></i>
        </button>

        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="2">
            <i class="bi bi-type-h2"></i>
        </button>

        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="3">
            <i class="bi bi-type-h3"></i>
        </button>

        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="4">
            <i class="bi bi-type-h4"></i>
        </button>

        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="5">
            <i class="bi bi-type-h5"></i>
        </button>

        <button type="button" class="button markdown-add-heading-button" source="{{ $id }}" level="6">
            <i class="bi bi-type-h6"></i>
        </button>
    </div>

    <div class="markdown-editor__buttons--feature markdown-feature-buttons" category="text"
        editor-id="{{ $id }}">
        <button type="button" class="button markdown-add-text-button" source="{{ $id }}" add-type="bold">
            <i class="bi bi-type-bold"></i>
        </button>

        <button type="button" class="button markdown-add-text-button" source="{{ $id }}" add-type="italic">
            <i class="bi bi-type-italic"></i>
        </button>

        <button type="button" class="button markdown-add-text-button" source="{{ $id }}" add-type="strike">
            <i class="bi bi-type-strikethrough"></i>
        </button>

        <button type="button" class="button markdown-add-text-button" source="{{ $id }}" add-type="code">
            <i class="bi bi-code-slash"></i>
        </button>
    </div>

    <div class="markdown-editor__buttons--feature markdown-feature-buttons" category="list"
        editor-id="{{ $id }}">
        <button type="button" class="button markdown-add-list-button" source="{{ $id }}"
            add-type="unordered">
            <i class="bi bi-list-ul"></i>
        </button>

        <button type="button" class="button markdown-add-list-button" source="{{ $id }}" add-type="ordered">
            <i class="bi bi-list-ol"></i>
        </button>
    </div>

    <div class="markdown-editor__buttons--feature markdown-feature-buttons" category="other"
        editor-id="{{ $id }}">
        <button type="button" class="button markdown-add-indent-button" source="{{ $id }}">
            <i class="bi bi-arrow-right-short"></i>
        </button>

        <button type="button" class="button markdown-add-other-button" source="{{ $id }}"
            add-type="link">
            <i class="bi bi-link-45deg"></i>
        </button>

        <button type="button" class="button markdown-add-other-button" source="{{ $id }}"
            add-type="code-block">
            <i class="bi bi-code-square"></i>
        </button>

        <button type="button" class="button markdown-add-other-button" source="{{ $id }}"
            add-type="horizontal-rule">
            <i class="bi bi-dash-lg"></i>
        </button>
    </div>

    <textarea id="{{ $id }}" {{ $attributes->merge($merge) }} @required($isRequired)
        preview="{{ $previewId }}">{{ $value }}</textarea>
</x-yukata-rm::form.group>
