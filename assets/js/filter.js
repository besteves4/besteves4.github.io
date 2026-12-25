/*
 * Filters for the talks and publications pages (talks.html, publications.html).
 *
 *   [data-filter-row]            a row of filter links; hidden until this script runs
 *   a[data-filter][data-value]   a filter link, e.g. data-filter="topic" data-value="odrl" href="?topic=odrl";
 *                                the keywords under each talk or paper are filter links too
 *   [data-filter-item]           a talk or paper, with the values it matches: data-topic="odrl solid", data-type="journal"
 *   [data-filter-section]        a year; its [data-filter-count] says how many items are shown,
 *                                with the words in data-singular / data-plural
 *   [data-filter-status]         the "Showing ..." line, with data-singular / data-plural for the items
 *   [data-filter-intro]          where the page scrolls to when a keyword under an item is chosen
 *
 * Choosing a filter shows only the matching items (every chosen filter must match), hides the years without any,
 * in the page and in the year menu, and puts the filters in the address (?type=journal&topic=odrl), so a filtered
 * view can be bookmarked or shared. Choosing an active filter again turns it off.
 * Without this script the filter rows stay hidden and everything is shown.
 */
(function () {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-filter-item]'));
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-filter-row]'));
    if (items.length === 0 || rows.length === 0) {
        return;
    }

    var links = Array.prototype.slice.call(document.querySelectorAll('a[data-filter][data-value]'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-filter-section]'));
    var status = document.querySelector('[data-filter-status]');
    var intro = document.querySelector('[data-filter-intro]') || rows[0];

    // the filters on this page (topic, type) and the name of each value, as written on the page
    var filters = [];
    var names = {};
    links.forEach(function (link) {
        var filter = link.dataset.filter;
        if (filters.indexOf(filter) === -1) {
            filters.push(filter);
            names[filter] = {};
        }
        if (!names[filter][link.dataset.value]) {
            names[filter][link.dataset.value] = link.firstChild.textContent.trim();
        }
    });

    function count(n, element) {
        return n + ' ' + (n === 1 ? element.dataset.singular : element.dataset.plural);
    }

    function fromAddress() {
        var params = new URL(location.href).searchParams;
        var chosen = {};
        filters.forEach(function (filter) {
            var value = params.get(filter);
            if (value && names[filter][value]) {
                chosen[filter] = value;
            }
        });
        return chosen;
    }

    function show(chosen) {
        var shown = 0;
        items.forEach(function (item) {
            var match = filters.every(function (filter) {
                return !chosen[filter] || (item.getAttribute('data-' + filter) || '').split(' ').indexOf(chosen[filter]) !== -1;
            });
            item.hidden = !match;
            if (match) {
                shown += 1;
            }
        });

        sections.forEach(function (section) {
            var visible = section.querySelectorAll('[data-filter-item]:not([hidden])').length;
            var counter = section.querySelector('[data-filter-count]');
            var menuLink = document.querySelector('#resume-nav a[href="#' + section.id + '"]');
            section.hidden = visible === 0;
            if (counter) {
                counter.textContent = count(visible, counter);
            }
            if (menuLink) {
                menuLink.hidden = section.hidden;
            }
        });

        links.forEach(function (link) {
            if (chosen[link.dataset.filter] === link.dataset.value) {
                link.setAttribute('aria-current', 'true');
                // on phones a filter row is one line to swipe through: bring the chosen filter into view
                var row = link.closest('[data-filter-row]');
                if (row) {
                    row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
                }
            } else {
                link.removeAttribute('aria-current');
            }
        });

        if (status) {
            status.textContent = '';
            if (Object.keys(chosen).length > 0) {
                // e.g. "Showing 5 talks on Usage control." or "No Journal publications on ODRL."
                var text = (shown === 0 ? 'No ' : 'Showing ' + shown + ' ') +
                    (chosen.type ? names.type[chosen.type] + ' ' : '') +
                    (shown === 1 ? status.dataset.singular : status.dataset.plural) +
                    (chosen.topic ? ' on ' + names.topic[chosen.topic] : '') + '. ';
                var clear = document.createElement('a');
                clear.href = location.pathname;
                clear.setAttribute('data-filter-clear', '');
                clear.textContent = 'Show all ' + status.dataset.plural;
                status.append(text, clear);
            }
        }

        var url = new URL(location.href);
        filters.forEach(function (filter) {
            if (chosen[filter]) {
                url.searchParams.set(filter, chosen[filter]);
            } else {
                url.searchParams.delete(filter);
            }
        });
        history.replaceState(null, '', url);

        if (window.bootstrap && bootstrap.ScrollSpy) {
            var spy = bootstrap.ScrollSpy.getInstance(document.body);
            if (spy) {
                spy.refresh();
            }
        }
    }

    document.addEventListener('click', function (event) {
        var link = event.target.closest('a[data-filter][data-value], a[data-filter-clear]');
        // let ctrl/cmd/shift-clicks open the filtered page in a new tab or window
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        event.preventDefault();
        var chosen = fromAddress();
        if (link.hasAttribute('data-filter-clear')) {
            chosen = {};
        } else if (chosen[link.dataset.filter] === link.dataset.value) {
            delete chosen[link.dataset.filter];
        } else {
            chosen[link.dataset.filter] = link.dataset.value;
        }
        show(chosen);
        // a keyword under an item: go back up to the filters and the first results
        if (!link.closest('[data-filter-row]') && !link.hasAttribute('data-filter-clear')) {
            intro.scrollIntoView({ block: 'start' });
        }
    });

    rows.forEach(function (row) {
        row.hidden = false;
    });
    var initial = fromAddress();
    if (Object.keys(initial).length > 0) {
        show(initial);
    }
})();
