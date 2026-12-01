function closeDisclosure(disclosure) {
    disclosure.open = false;
    const control = disclosure.matches('.composer') ? composerControl() :
        disclosure.id === 'hidden-defaults' ? document.getElementById('library-options') :
        disclosure.querySelector('summary');
    control.focus();
}

function closeOtherMenus(event) {
    for (const menu of document.querySelectorAll('[data-menu][open]')) {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
}

document.addEventListener('click', closeOtherMenus);
document.addEventListener('focusin', closeOtherMenus);

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const disclosure = event.target.closest('details[open]');
    if (disclosure) {
        event.preventDefault();
        closeDisclosure(disclosure);
    }
});

const themeOptions = document.querySelector('.theme-options');
themeOptions.hidden = false;
const currentTheme = document.documentElement.dataset.theme || 'dark';
themeOptions.querySelector(`input[value="${currentTheme}"]`).checked = true;
themeOptions.addEventListener('change', ({ target }) => {
    document.documentElement.dataset.theme = target.value;
    try {
        localStorage.setItem('snippo.theme', target.value);
    } catch {
        // The selection still applies to this page.
    }
});

const copySuccess = document.getElementById('copy-success');
const copyError = document.getElementById('copy-error');
let copyTimer;

function clearCopyNotices() {
    window.clearTimeout(copyTimer);
    for (const toast of [copySuccess, copyError]) {
        toast.querySelector('p').textContent = '';
        toast.hidden = true;
    }
}

for (const toast of [copySuccess, copyError]) {
    toast.querySelector('button').addEventListener('click', () => {
        composerControl().focus();
        clearCopyNotices();
    });
}

async function recordCopy(button) {
    await fetch(button.dataset.recent, {
        method: 'POST', body: new URLSearchParams({ csrf_token: button.closest('#library-content').dataset.recentCsrf }),
        cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(5000),
    });
}

function bindLibraryControls(root) {
    root.querySelectorAll('[data-close]').forEach(button => {
        button.hidden = false;
        button.addEventListener('click', () => closeDisclosure(button.closest('details')));
    });

    root.querySelectorAll('.toast').forEach(toast => {
        const button = toast.querySelector('[data-dismiss]');
        const dismiss = () => {
            if (toast.contains(document.activeElement)) composerControl().focus();
            toast.remove();
        };
        button.hidden = false;
        button.addEventListener('click', dismiss);
        if (toast.hasAttribute('data-expire')) {
            window.setTimeout(() => {
                if (!toast.matches(':hover, :focus-within')) dismiss();
            }, 3000);
        }
    });

    root.querySelectorAll('[data-expand]').forEach(button => {
        const block = document.getElementById(button.getAttribute('aria-controls'));
        const setExpanded = expanded => {
            block.classList.toggle('code-collapsed', !expanded);
            button.setAttribute('aria-expanded', String(expanded));
            button.textContent = expanded ? 'Collapse code' : 'Expand code';
        };
        button.hidden = false;
        setExpanded(false);
        button.addEventListener('click', () => setExpanded(button.getAttribute('aria-expanded') !== 'true'));
    });

    root.querySelectorAll('[data-copy]').forEach(button => {
        button.hidden = false;
        button.addEventListener('click', async () => {
            clearCopyNotices();
            try {
                await navigator.clipboard.writeText(JSON.parse(button.dataset.copy));
                void recordCopy(button).catch(() => {});
                copySuccess.hidden = false;
                copySuccess.querySelector('p').textContent = 'Code copied.';
                copyTimer = window.setTimeout(() => {
                    if (!copySuccess.matches(':hover, :focus-within')) clearCopyNotices();
                }, 3000);
            } catch {
                copyError.hidden = false;
                copyError.querySelector('p').textContent = 'Clipboard unavailable. Select and copy the code manually.';
            }
        });
    });
}

const libraryStatus = document.getElementById('library-status');
const libraryContent = () => document.getElementById('library-content');
const libraryNotices = () => document.getElementById('library-notices');
const newSnippet = document.getElementById('new-snippet');

function composerControl() {
    return libraryContent().dataset.editor === 'add' ? newSnippet : libraryContent().querySelector('.composer summary');
}

newSnippet.addEventListener('click', event => {
    event.preventDefault();
    if (writing) return;
    if (libraryContent().dataset.editor !== 'add') {
        clearTimeout(searchTimer);
        const url = filterUrl(libraryContent().querySelector('.filters'));
        void readLibrary(url, { history: 'push', editorFocus: true, openComposer: true });
        return;
    }
    const composer = libraryContent().querySelector('.composer');
    composer.open = true;
    composer.querySelector('input[name="name"]').focus();
});

const fragmentHeaders = { 'X-Snippo-Fragment': 'library' };
let activeRead;
let writing = false;
let pendingHistory = false;
let searchTimer;

function announce(message) {
    libraryStatus.textContent = message;
}

function showLibraryError(message) {
    const notices = libraryNotices();
    const toast = document.createElement('div');
    toast.className = 'toast error';
    const text = document.createElement('p');
    text.setAttribute('role', 'alert');
    text.textContent = message;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiet';
    button.dataset.dismiss = '';
    button.setAttribute('aria-label', 'Dismiss notification');
    button.textContent = '×';
    toast.append(text, button);
    notices.replaceChildren(toast);
    bindLibraryControls(notices);
}

function openSignIn(response) {
    if (response.redirected && new URL(response.url).origin === location.origin) {
        location.assign(response.url);
        return true;
    }
    return false;
}

function draftFrom(content) {
    const composer = content.querySelector('.composer[open]');
    if (composer && content.dataset.editor === 'add') {
        const fields = new FormData(composer.querySelector('form'));
        const values = ['name', 'cat', 'code', 'language', 'template'].map(name => [name, fields.get(name)]);
        if (values.some(([, value]) => value)) return values;
    }
}

function settleFragment(next, notices, options) {
    const previous = libraryContent();
    const focused = previous.contains(document.activeElement) ? document.activeElement : null;
    const sourceCard = focused?.closest('[data-snippet-id]')?.dataset.snippetId;
    const caret = focused?.matches('#snippet-search') ? [focused.selectionStart, focused.selectionEnd] : null;
    const hiddenOpen = previous.querySelector('#hidden-defaults').open;
    const expanded = new Set([...previous.querySelectorAll('[data-expand][aria-expanded="true"]')]
        .map(button => button.getAttribute('aria-controls')));
    if (options.keepEditor && previous.dataset.editor !== 'add' && next.dataset.editor === 'add') {
        const drawer = previous.querySelector('.composer');
        const destination = new URL(next.dataset.location, location.href);
        const editor = new URL(previous.dataset.location, location.href);
        const form = drawer.querySelector('form');
        const action = new URL(form.action);
        editor.search = action.search = destination.search;
        editor.hash = destination.hash;
        form.action = action.href;
        next.querySelector('.composer').replaceWith(drawer);
        next.dataset.editor = previous.dataset.editor;
        next.dataset.location = editor.href;
    }
    if (options.keepDraft && next.dataset.editor === 'add') {
        const draft = draftFrom(previous);
        if (draft) {
            const composer = next.querySelector('.composer');
            composer.open = true;
            for (const [name, value] of draft) {
                const field = composer.querySelector('form').elements[name];
                if (field.type === 'checkbox') field.checked = value === 'on';
                else field.value = value;
            }
        }
    }
    if (!options.keepEditor && options.keepDraft && !options.editorFocus && previous.dataset.editor !== 'add' &&
        next.dataset.location === previous.dataset.location) {
        const oldFields = previous.querySelector('.composer-form').elements;
        const newFields = next.querySelector('.composer-form').elements;
        for (const name of ['name', 'cat', 'code', 'language']) newFields[name].value = oldFields[name].value;
        newFields.template.checked = oldFields.template.checked;
    }
    if (options.openComposer) next.querySelector('.composer').open = true;
    previous.replaceWith(next);
    if (!options.keepNotices) libraryNotices().replaceWith(notices);
    bindLibraryControls(next);
    if (!options.keepNotices) bindLibraryControls(notices);
    if (hiddenOpen && options.keepHidden) next.querySelector('#hidden-defaults').open = true;
    for (const button of next.querySelectorAll('[data-expand]')) {
        if (expanded.has(button.getAttribute('aria-controls'))) button.click();
    }
    const destination = new URL(next.dataset.location, location.href);
    if (destination.origin === location.origin && options.history && destination.href !== location.href) {
        if (options.history === 'replace') history.replaceState(null, '', destination);
        else history.pushState(null, '', destination);
    }
    if (options.hiddenFocus) {
        document.getElementById('hidden-defaults-toggle').focus();
    } else if (focused || options.editorFocus) {
        const card = sourceCard && [...next.querySelectorAll('[data-snippet-id]')]
            .find(item => item.dataset.snippetId === sourceCard);
        const target = options.editorFocus ? next.querySelector('.composer input[name="name"]') :
            focused?.matches('.scopes a') ? next.querySelector('.scopes [aria-current]') :
            focused?.id ? document.getElementById(focused.id) :
            focused?.matches('input[name="search"]') ? next.querySelector('input[name="search"]') :
            focused?.matches('[rel]') ? next.querySelector('.library-pages [rel]') :
            card?.querySelector(focused.matches('.star') ? '.star' : '[data-menu] summary');
        (target || composerControl()).focus({ preventScroll: !options.editorFocus });
        if (caret && target?.matches('#snippet-search')) target.setSelectionRange(...caret);
    }
    const count = next.querySelector('.results-count');
    if (count) announce(count.textContent);
}

async function getFragment(response) {
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    const next = doc.getElementById('library-content');
    const notices = doc.getElementById('library-notices');
    if (!next || !notices) throw new Error('Unexpected library response');
    return [next, notices];
}

async function readLibrary(url, options = {}) {
    activeRead?.abort();
    const request = new AbortController();
    request.url = new URL(url, location.href).href;
    activeRead = request;
    libraryContent().setAttribute('aria-busy', 'true');
    announce('Loading snippets…');
    const timeout = setTimeout(() => request.abort('timeout'), 12000);
    try {
        const response = await fetch(url, { headers: fragmentHeaders, cache: 'no-store', signal: request.signal });
        if (request.signal.aborted || activeRead !== request) return;
        if (openSignIn(response)) return;
        if (!response.ok) throw new Error('Library load failed');
        const fragment = await getFragment(response);
        if (!request.signal.aborted && activeRead === request) {
            settleFragment(...fragment, { keepDraft: true, keepHidden: true, ...options });
        }
    } catch {
        if ((!request.signal.aborted || request.signal.reason === 'timeout') && activeRead === request) {
            if (options.popstate) {
                location.assign(url);
                return;
            }
            if (!options.keepNotices) showLibraryError('Could not refresh the library. Try again.');
            announce('');
        }
    } finally {
        clearTimeout(timeout);
        if (activeRead === request) {
            activeRead = undefined;
            libraryContent().removeAttribute('aria-busy');
        }
    }
}

async function writeLibrary(form) {
    const previousRead = activeRead;
    activeRead = undefined;
    previousRead?.abort();
    writing = true;
    const values = new URLSearchParams(new FormData(form));
    const buttons = [...form.querySelectorAll('button[type="submit"]')];
    buttons.forEach(button => { button.disabled = true; });
    announce('Saving changes…');
    libraryContent().setAttribute('aria-busy', 'true');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
        const response = await fetch(form.getAttribute('action'), {
            method: 'POST', body: values, headers: fragmentHeaders, cache: 'no-store', signal: controller.signal,
        });
        if (openSignIn(response)) return;
        if (response.status >= 500) throw new Error('Mutation status unknown');
        if (response.status === 429 || response.status === 413) {
            showLibraryError(response.status === 429 ? 'Too many attempts. Try again later.' : 'This snippet is too large.');
            return;
        }
        let fragment;
        try {
            fragment = await getFragment(response);
        } catch (error) {
            if (response.ok) throw error;
            showLibraryError('The request was rejected. Reload the page before trying again.');
            return;
        }
        const editing = form.matches('.composer-form');
        settleFragment(...fragment, { history: response.ok && !pendingHistory ? 'replace' : undefined,
            keepHidden: true, keepDraft: !editing, keepEditor: !editing });
    } catch {
        showLibraryError('Could not confirm the change. Check the refreshed library before retrying.');
        if (!pendingHistory) await readLibrary(location.href, { keepNotices: true });
    } finally {
        clearTimeout(timeout);
        buttons.forEach(button => { button.disabled = false; });
        writing = false;
        libraryContent().removeAttribute('aria-busy');
        announce('');
        if (pendingHistory) {
            pendingHistory = false;
            void readLibrary(location.href, { popstate: true });
        }
    }
}

function filterUrl(form) {
    const url = new URL(form.action);
    url.search = new URLSearchParams(new FormData(form));
    if (!url.searchParams.get('language')) url.searchParams.delete('language');
    if (url.searchParams.get('sort') === 'default') url.searchParams.delete('sort');
    url.searchParams.sort();
    return url;
}

function applyFilters(form) {
    clearTimeout(searchTimer);
    if (writing || !form.isConnected) return;
    const url = filterUrl(form);
    const current = new URL(libraryContent().dataset.location, location.href);
    current.searchParams.sort();
    if (url.search === current.search) {
        if (activeRead?.url !== url.href) activeRead?.abort();
        return;
    }
    if (activeRead?.url !== url.href || activeRead.signal.aborted) {
        void readLibrary(url, { history: 'push', keepEditor: true });
    }
}

document.addEventListener('input', event => {
    if (!event.target.matches('#snippet-search') || writing) return;
    clearTimeout(searchTimer);
    activeRead?.abort();
    const form = event.target.form;
    searchTimer = setTimeout(() => applyFilters(form), 350);
});

document.addEventListener('change', event => {
    if (event.target.matches('.filters select')) applyFilters(event.target.form);
});

document.addEventListener('click', event => {
    const link = event.target.closest('a[data-library-nav]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        new URL(link.href).origin !== location.origin) return;
    event.preventDefault();
    if (writing) return;
    clearTimeout(searchTimer);
    const editorFocus = link.hasAttribute('data-editor-link');
    const keepEditor = link.hasAttribute('data-keep-editor');
    const url = new URL(link.href);
    if (link.matches('.scopes a')) {
        const scope = url.searchParams.get('scope');
        url.search = filterUrl(libraryContent().querySelector('.filters')).search;
        url.searchParams.set('scope', scope);
    }
    void readLibrary(url, { history: 'push', editorFocus, keepEditor, hiddenFocus: url.hash === '#hidden-defaults' });
});

document.addEventListener('submit', event => {
    const form = event.target;
    if (!form.matches('[data-library-read], [data-library-write]')) return;
    event.preventDefault();
    if (writing) return;
    if (form.matches('[data-library-write]')) {
        clearTimeout(searchTimer);
        void writeLibrary(form);
    } else applyFilters(form);
});

window.addEventListener('popstate', () => {
    clearTimeout(searchTimer);
    if (writing) pendingHistory = true;
    else void readLibrary(location.href, { popstate: true });
});

bindLibraryControls(document.querySelector('.topbar'));
bindLibraryControls(libraryContent());
bindLibraryControls(libraryNotices());

document.documentElement.classList.add('library-enhanced');
