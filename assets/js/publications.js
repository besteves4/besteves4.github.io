/*
 * Publications (publications.html): each abstract starts folded; the "Abstract" button under the paper opens it.
 * Without this script the buttons stay hidden and every abstract is shown.
 */
(function () {
    document.querySelectorAll('.pub-abstract-toggle').forEach(function (button) {
        var abstract = document.getElementById(button.getAttribute('aria-controls'));
        if (!abstract) {
            return;
        }
        abstract.hidden = true;
        button.hidden = false;
        button.addEventListener('click', function () {
            var open = button.getAttribute('aria-expanded') === 'true';
            button.setAttribute('aria-expanded', open ? 'false' : 'true');
            abstract.hidden = open;
        });
    });
})();
