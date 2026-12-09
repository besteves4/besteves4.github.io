/*
 * Talks page (talks.html): filter the talks by topic.
 * Topic links point to ?topic=<slug>. This script filters the page in place instead of reloading it,
 * and keeps the address up to date, so a filtered view can be bookmarked or shared.
 * Without the script, the topic row stays hidden and every talk is shown.
 */
(function () {
    var bar = document.querySelector('.talks-topics');
    var talks = Array.prototype.slice.call(document.querySelectorAll('.talk'));
    if (!bar || talks.length === 0) {
        return;
    }

    var status = document.querySelector('.talks-filter-status');
    var intro = document.querySelector('.talks-intro');
    var sections = Array.prototype.slice.call(document.querySelectorAll('.talks-year'));
    var topicLinks = Array.prototype.slice.call(document.querySelectorAll('[data-topic]'));

    // the name of each topic, as written on the page
    var names = {};
    topicLinks.forEach(function (link) {
        if (!names[link.dataset.topic]) {
            names[link.dataset.topic] = link.firstChild.textContent.trim();
        }
    });

    function plural(n) {
        return n + (n === 1 ? ' talk' : ' talks');
    }

    function show(topic) {
        var shown = 0;
        talks.forEach(function (talk) {
            var match = !topic || (talk.dataset.topics || '').split(' ').indexOf(topic) !== -1;
            talk.hidden = !match;
            if (match) {
                shown += 1;
            }
        });

        // hide the years without a matching talk, in the page and in the year menu
        sections.forEach(function (section) {
            var visible = section.querySelectorAll('.talk:not([hidden])').length;
            var count = section.querySelector('.talks-year-count');
            var menuLink = document.querySelector('#resume-nav a[href="#' + section.id + '"]');
            section.hidden = visible === 0;
            if (count) {
                count.textContent = plural(visible);
            }
            if (menuLink) {
                menuLink.hidden = section.hidden;
            }
        });

        topicLinks.forEach(function (link) {
            if (link.dataset.topic === topic) {
                link.setAttribute('aria-current', 'true');
                // on phones the topics are one row to swipe through: bring the chosen one into view
                if (bar.contains(link)) {
                    bar.scrollLeft = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
                }
            } else {
                link.removeAttribute('aria-current');
            }
        });

        status.textContent = '';
        if (topic) {
            var clear = document.createElement('a');
            clear.href = location.pathname;
            clear.className = 'talks-filter-clear';
            clear.textContent = 'Show all talks';
            status.append('Showing ' + plural(shown) + ' on ' + names[topic] + '. ', clear);
        }

        var url = new URL(location.href);
        if (topic) {
            url.searchParams.set('topic', topic);
        } else {
            url.searchParams.delete('topic');
        }
        history.replaceState(null, '', url);

        if (window.bootstrap && bootstrap.ScrollSpy) {
            var spy = bootstrap.ScrollSpy.getInstance(document.body);
            if (spy) {
                spy.refresh();
            }
        }
    }

    document.addEventListener('click', function (event) {
        var link = event.target.closest('[data-topic], .talks-filter-clear');
        // let ctrl/cmd/shift-clicks open the filtered page in a new tab or window
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        event.preventDefault();
        var current = new URL(location.href).searchParams.get('topic');
        // selecting the active topic again shows all talks
        var topic = link.dataset.topic && link.dataset.topic !== current ? link.dataset.topic : null;
        show(topic);
        if (!bar.contains(link)) {
            intro.scrollIntoView({ block: 'start' });
        }
    });

    bar.hidden = false;
    var initial = new URL(location.href).searchParams.get('topic');
    if (initial && names[initial]) {
        show(initial);
    }
})();
