/* catalog.js: every item in the studio library, in plain words.
 * Used by the picker page, the tests and scripts/make_catalog.js.
 * [name, what it does, where it suits, demo, options, flag]
 * flag "ask": the house rules ban this look unless the client picks it. "3d": needs scene3d.js. "touch": needs a pointer. */
(function () {
  var P = function (n, from) { var s = ''; for (var i = 0; i < n; i++) s += '<img src="pics/' + ((i + (from || 0)) % 9 + 1) + '.jpg" alt="">'; return s; };
  var T = function (s, size, css) { return '<p class="T" data-t style="font-size:' + (size || 62) + 'px;' + (css || '') + '">' + s + '</p>'; };
  var box = 'dark', C = window.CATALOG = {};
  var logo = function (c) { return '<div class="L" data-t><svg viewBox="0 0 120 120" width="170"><path d="M60 8 108 36v48L60 112 12 84V36Z M60 36 84 50v26L60 90 36 76V50Z" fill="none" stroke="' + c + '" stroke-width="7" stroke-linejoin="round"/></svg></div>'; };
  var card = function (c) { return '<div class="C" data-t style="background:' + (c || '#1746d1') + '"><img src="pics/7.jpg" alt=""><b>Harbour pass</b><span>Valid all year</span></div>'; };
  C.text = [
    ['neon-text', 'Letters lit like a glass tube, with one that flickers', 'Bars, music, night events', T('Open late', 70), { color: '#ff3b6b' }, 'ask dark'],
    ['tech-text', 'Letters near the pointer turn into measured outlines', 'Engineering, developer tools', T('Tolerance', 66), {}, ''],
    ['depth-text', 'Letters stand out as solid blocks that lean away from the pointer', 'Sport, posters, games', T('Kickoff', 78, 'color:#f2b632'), { color: '#c7331b' }, ''],
    ['echo-text', 'Outlined copies trail behind the line, then close up', 'Music, fashion, launches', T('Louder', 78), { stay: true }, ''],
    ['fold-text', 'Words unfold like paper flaps', 'Print studios, invitations', T('Folded by hand in Pune', 50), {}, ''],
    ['masked-heading', 'A picture or moving colour shows through the letters', 'Travel, food, fashion', T('Harbour', 88), { image: 'pics/5.jpg' }, 'dark'],
    ['particle-text', 'The line is built from dots that scatter from the pointer', 'Science, data, technology', T('Scatter', 82), { color: '#1746d1' }, 'canvas'],
    ['split-flap', 'A departure board that flips to each new word', 'Travel, events, timetables', T('Pune', 66), { phrases: ['Pune', 'Goa', 'Leh'] }, ''],
    ['stroke-text', 'The outline draws itself, then fills', 'Signatures, luxury, crafts', T('Signature', 80), { color: '#111' }, ''],
    ['text-loop', 'Words travel along any path you draw', 'Section breaks, badges', T('Fresh every morning, ', 26), {}, ''],
    ['curved-loop', 'A curved band of words you can drag', 'Food, kids, festivals', T('Two for one on Tuesday, ', 30), {}, ''],
    ['scroll-velocity', 'Rows of words that speed up as you scroll', 'Fashion, sport, agencies', T('New season', 54, 'width:100%;max-width:none'), { rows: 2 }, ''],
    ['shuffle', 'Letters roll into place through other letters', 'Editorial, games', T('Shuffled', 74), {}, ''],
    ['scrambled-text', 'Letters scramble under the pointer and settle back', 'Security, technology', T('Encrypted end to end', 46), {}, 'touch'],
    ['decrypted-text', 'A line decodes from left to right', 'Security, fintech, film', T('Access granted', 58), {}, ''],
    ['text-cursor', 'A short word follows the pointer as a trail', 'Portfolios, campaigns', T('Move here', 60), { text: 'hello' }, 'touch'],
    ['fuzzy-text', 'The line shimmers like a badly tuned screen', 'Error pages, horror, music', T('404', 130), {}, 'canvas'],
    ['glitch-text', 'Coloured slices jump out of line', 'Games, film, music', T('Signal lost', 68), {}, ''],
    ['scroll-float', 'Letters rise and stretch into place as you scroll', 'Long pages, storytelling', T('Rising tide', 64), {}, 'scroll'],
    ['scroll-reveal', 'Words sharpen one by one with the scroll', 'A mission statement', T('We repair wooden boats for the people who sail them.', 32), {}, 'ask scroll'],
    ['circular-text', 'Words set in a turning ring', 'Badges, stamps, coffee', T('Roasted in Coorg, sold in Delhi, ', 22), { radius: 100 }, ''],
    ['rotating-text', 'One word in the line changes through a list', 'Services, products', T('Rice', 80), { phrases: ['Rice', 'Wheat', 'Millet'] }, ''],
    ['falling-text', 'Words drop and pile up, and you can throw them', 'Toys, playful 404 pages', T('Pick up any of these words and throw them around', 28, 'width:92%;height:230px'), {}, 'box'],
    ['ascii-text', 'The line is drawn with keyboard characters', 'Developer tools, retro', T('ASCII', 96), {}, 'canvas'],
    ['text-pressure', 'Letters get wider and heavier near the pointer', 'Type foundries, fashion', T('Pressure', 72, 'font-family:Vary,sans-serif'), {}, ''],
    ['variable-proximity', 'Weight changes letter by letter with distance', 'Editorial, portfolios', T('Closer is bolder', 48, 'font-family:Vary,sans-serif'), {}, ''],
    ['true-focus', 'A frame moves word to word and blurs the rest', 'Cameras, a three-word promise', T('Shoot develop print', 48), {}, ''],
    ['count-up', 'A number counts up to its value', 'One true figure from the client', T('248', 110), { to: 248 }, ''],
    ['shiny-text', 'A sheen passes across the line', 'Luxury, automotive', T('Polished', 80, 'color:#4c535b'), { color: '#c9d2da' }, ''],
    ['blur-text', 'Words sharpen into place on arrival', 'Beauty, wellness', T('Come into focus', 56), { by: 'words' }, ''],
    ['split-text', 'Letters rise from behind a line, one after another', 'Any headline', T('One at a time', 60), {}, ''],
    ['warp-text', 'The line bends like liquid under the pointer', 'Music, art, drinks', T('Liquid', 100), {}, 'canvas']
  ];
  var pic = '<div class="P" data-t><img src="pics/7.jpg" alt=""></div>';
  C.animation = [
    ['neon-logo', 'A logo traced in lit glass', 'Bars, music, night events', logo('#fff'), { color: '#ff3b6b' }, 'ask dark'],
    ['electric-logo', 'Current crackles along the logo outline', 'Energy, games, audio', logo('#fff'), { color: '#5fd1ff' }, 'ask dark'],
    ['dither-veil', 'A picture under a two-colour dither that clears near the pointer', 'Technology, retro, music', pic, { ink: '#14213d', paper: '#f2c14e' }, 'ask'],
    ['halftone-reveal', 'Print dots that turn into the full picture near the pointer', 'Print, press, comics', pic, {}, ''],
    ['ripple-distortion', 'The picture ripples like water', 'Spas, drinks, travel', pic, {}, ''],
    ['grid-distortion', 'The picture bends on a square grid', 'Architecture, technology', pic, {}, ''],
    ['elastic-mesh', 'A logo that stretches like soft rubber under the pointer', 'Toys, sportswear, sweets', logo('#111'), { color: '#e4572e' }, ''],
    ['glow-cursor', 'A soft light follows the pointer', 'Dark product pages', '<div class="P" data-t style="background:#101418"></div>', { color: '#5fd1ff' }, 'ask dark touch'],
    ['ghost-cursor', 'A smoky trail follows the pointer', 'Film, perfume, music', '<div class="P" data-t style="background:#101418"></div>', { color: '#c79bff' }, 'dark touch'],
    ['image-trail', 'Pictures drop behind the pointer as it moves', 'Portfolios, fashion', '<div class="P" data-t></div>', { images: ['pics/1.jpg', 'pics/4.jpg', 'pics/7.jpg', 'pics/9.jpg'] }, 'touch'],
    ['pixel-swap', 'One picture turns into another in blocks', 'Before and after, products', '<div class="P" data-t><img src="pics/7.jpg" alt=""><img src="pics/4.jpg" alt=""></div>', { auto: 2400 }, ''],
    ['pixel-transition', 'A card flips to its second side through pixels', 'Cards with a back side', '<div class="P" data-t><img src="pics/1.jpg" alt=""><img src="pics/5.jpg" alt=""></div>', { color: '#1746d1', auto: 2400 }, ''],
    ['scroll-expand', 'A small picture grows to fill the screen as you scroll', 'Travel, property, film', '<div class="P" data-t><img src="pics/7.jpg" alt=""></div>', {}, 'scroll'],
    ['orbit-images', 'Pictures circle a centre point', 'Product ranges, teams', '<div class="P" data-t>' + P(7) + '</div>', {}, ''],
    ['gradual-blur', 'The edge of a panel blurs away in steps', 'Long lists, sticky bars', '<div class="P" data-t><img src="pics/7.jpg" alt=""></div>', { side: 'bottom', size: '45%' }, ''],
    ['electric-border', 'A live current runs around a box', 'Games, one highlighted plan', '<div class="E" data-t>Final round</div>', { color: '#2f6bff' }, 'ask dark'],
    ['sticker-peel', 'A sticker whose corner lifts and that you can drag', 'Kids, food, streetwear', '<div class="K" data-t><img src="pics/5.jpg" alt=""></div>', {}, ''],
    ['noise', 'Moving film grain over a panel', 'Film, photography', pic, { opacity: .3 }, '']
  ];
  var row = function (n) { return '<div class="W" data-t>' + P(n) + '</div>'; };
  var links = function (a) { return a.map(function (t, i) { return '<a href="#none"' + (i ? '' : ' aria-current="page"') + '>' + t + '</a>'; }).join(''); };
  var icon = ['M4 11 12 4l8 7v9H4z', 'M5 5h14v14H5zM5 10h14', 'M12 21s-7-5-7-11a7 7 0 0 1 14 0c0 6-7 11-7 11z', 'M4 7h16v11H4zM4 7l8 6 8-6', 'M12 4v16M4 12h16'].map(function (d, i) { return '<button type="button" aria-label="' + ['Home', 'Calendar', 'Map', 'Mail', 'Add'][i] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' + d + '"/></svg></button>'; }).join('');
  var li = function (a) { return a.map(function (t) { return '<li>' + t + '</li>'; }).join(''); };
  C.component = [
    ['liquid-drag', 'A row of pictures that stretch like liquid when dragged', 'Fashion, drinks', row(6), {}, ''],
    ['holo-card', 'A trading card with foil that shifts as it tilts', 'Memberships, games, tickets', card('#14213d'), {}, ''],
    ['circular-carousel', 'Pictures on a turning ring', 'Product ranges', row(9), {}, ''],
    ['flex-carousel', 'A row whose edges bend and blur away', 'Portfolios, galleries', row(9), {}, ''],
    ['accordion-gallery', 'Narrow strips that open one at a time', 'Rooms, projects, menus', '<div class="W" data-t>' + [1, 7, 4, 9, 5].map(function (i, k) { return '<figure><img src="pics/' + i + '.jpg" alt=""><figcaption>' + ['Garden', 'Harbour', 'Bulbs', 'Boats', 'Leaves'][k] + '</figcaption></figure>'; }).join('') + '</div>', { open: 1 }, ''],
    ['depth-carousel', 'Pictures stacked back into the distance', 'Film, albums, property', row(8), {}, ''],
    ['drift-wall', 'A leaning wall of pictures that keeps moving', 'Agencies, archives', row(9), {}, ''],
    ['morph-slider', 'One picture melts into the next', 'Hotels, fashion, food', row(4), { auto: 2600 }, ''],
    ['option-wheel', 'A wheel of choices to spin or drag', 'Dates, sizes, countries', '<div class="M" data-t>' + ['Small', 'Medium', 'Large', 'Family', 'Party', 'Wedding'].map(function (t) { return '<div>' + t + '</div>'; }).join('') + '</div>', { start: 2 }, ''],
    ['specular-button', 'A button whose edge catches a moving light', 'One main action, dark pages', '<button type="button" class="B" data-t>Book a test drive</button>', {}, ''],
    ['curved-input', 'An email field set on a curve', 'Newsletters, playful brands', '<div class="M" data-t></div>', {}, ''],
    ['line-sidebar', 'Side links whose lines grow near the pointer', 'Guides, long articles', '<nav class="M" data-t>' + links(['Arrival', 'Rooms', 'Kitchen', 'Garden']) + '</nav>', {}, ''],
    ['reflective-card', 'A brushed metal card that reflects as it tilts', 'Banking, watches, cars', '<div class="C" data-t style="color:#15181c"><b style="margin-top:auto">Steel member</b><span>Since 2026</span></div>', {}, ''],
    ['bubble-menu', 'A menu that opens as floating pills', 'Kids, food, portfolios', '<nav class="M" data-t>' + links(['Menu', 'Visit', 'Shop', 'Story']) + '</nav>', { open: true }, ''],
    ['card-nav', 'A top bar that opens into cards of links', 'Shops, larger sites', '<nav class="M" data-t><div class="bar"><b>Marine Works</b><button type="button">Menu</button></div><div class="cards"><div style="background:#dfe7ff">Repairs<a href="#none">Hulls</a></div><div style="background:#ffe1d6">Parts<a href="#none">Ropes</a></div><div style="background:#d8f0df">Yard<a href="#none">Visit</a></div></div></nav>', { open: true }, ''],
    ['pill-nav', 'Pill links that fill from below', 'Campaigns, small sites', '<nav data-t>' + links(['Shop', 'Visit', 'Story']) + '</nav>', {}, 'ask'],
    ['glass-surface', 'A pane that bends what is behind it', 'Players, floating controls', '<div class="P"><img src="pics/7.jpg" alt=""></div><div class="G" data-t>Now playing</div>', {}, ''],
    ['scroll-stack', 'Cards pin and pile up as you scroll', 'Process steps, case studies', '<div class="S" data-t><div style="background:#dfe7ff">Survey</div><div style="background:#ffe1d6">Build</div><div style="background:#d8f0df">Launch</div></div>', { top: 10 }, 'scroll'],
    ['magic-bento', 'A tile grid lit by the pointer', 'Dark product pages', '<div class="W B4" data-t>' + ['Sync', 'Offline', 'Export', 'Share', 'History', 'Search'].map(function (t, i) { return '<div' + (i === 1 || i === 3 ? ' style="grid-column:span 2"' : '') + '>' + t + '</div>'; }).join('') + '</div>', { color: '#8a5cff' }, 'ask dark'],
    ['card-swap', 'Cards that move to the back of the pile in turn', 'Features, reviews', '<div class="W CS" data-t><div style="background:#1746d1;color:#fff">Orders</div><div style="background:#f2b632">Stock</div><div style="background:#e4572e;color:#fff">Rota</div></div>', { hold: 2400 }, ''],
    ['profile-card', 'A person card that tilts with a soft foil', 'Teams, speakers, creators', card('#4a2545'), {}, ''],
    ['chroma-grid', 'Grey pictures that gain colour near the pointer', 'Teams, archives', '<div class="W CG" data-t>' + P(8) .replace(/<img[^>]+>/g, function (m) { return '<figure>' + m + '</figure>'; }) + '</div>', {}, ''],
    ['animated-list', 'List rows spring in and can be stepped with arrow keys', 'Orders, menus, results', '<ul class="M AL" data-t>' + li(['Ferry to Alibaug', 'Night market', 'Fort walk', 'Fish curry class']) + '</ul>', {}, ''],
    ['glass-icons', 'Icons on glass tiles over tilted colour', 'App pages, services', '<div data-t>' + icon + '</div>', {}, ''],
    ['counter', 'Digits roll to a new number', 'Prices, baskets, stock', '<b class="N" data-t>12480</b>', {}, ''],
    ['flowing-menu', 'Rows that fill with a running strip on hover', 'Portfolios, menus', '<nav class="M" data-t style="width:88%"><a href="#none" data-image="pics/4.jpg">Bulbs</a><a href="#none" data-image="pics/1.jpg">Leaves</a><a href="#none" data-image="pics/7.jpg">Boats</a></nav>', {}, 'hover'],
    ['pixel-card', 'A card that fills with twinkling pixels', 'Games, technology', '<div class="C" data-t style="background:#14213d"><b style="margin-top:auto">Level two</b></div>', { on: true }, ''],
    ['tilted-card', 'A picture card that leans towards the pointer', 'Albums, books, products', card('#0f6b4a'), {}, ''],
    ['bounce-cards', 'A fan of photos that bounces open', 'Travel, events', row(5), {}, ''],
    ['decay-card', 'A picture that breaks up under the pointer', 'Film, art, music', '<div class="P" data-t><img src="pics/4.jpg" alt=""></div>', {}, ''],
    ['elastic-slider', 'A slider whose track stretches past its end', 'Volume, budget, size', '<div class="M" data-t></div>', { value: 62, label: 'Volume' }, ''],
    ['dock', 'Icons that grow near the pointer', 'App pages, tools', '<nav data-t>' + icon + '</nav>', {}, 'hover'],
    ['masonry', 'Pictures of any height packed in columns', 'Photography, archives', '<div class="W" data-t style="height:auto">' + P(9).replace(/<img/g, function () { return '<img style="object-fit:cover;aspect-ratio:' + ['4/5', '1', '3/4', '1', '4/3'][(this.k = (this.k || 0) + 1) % 5] + '"'; }.bind({})) + '</div>', { width: 120, gap: 8 }, ''],
    ['stack', 'A pile of photos to flick away', 'Reviews, dating, recipes', row(5), {}, '']
  ];
  C['3d'] = [
    ['hero-object', 'One solid shape in metal, gloss, matte or glass that turns and can follow the scroll', 'A single centrepiece', '<div class="P" data-t style="background:#eceff1"></div>', { shape: 'knot', material: 'gloss', color: '#e4572e' }, '3d'],
    ['text-3d', 'A word with solid sides that turns', 'Launches, sport, games', '<div class="P T" data-t style="background:#14213d;font-size:60px">Depth</div>', { color: '#f2b632' }, '3d'],
    ['model-viewer', 'Turn a product round. Loads .glb files', 'Shops, furniture, shoes', '<div class="P" data-t style="background:#e8ebe4"></div>', { color: '#1746d1' }, '3d'],
    ['fluid-glass', 'A glass drop that bends the words or picture behind it', 'Perfume, drinks, technology', '<div class="P T" data-t data-word="Refract" style="background:#f4f4f1;color:#111"></div>', {}, '3d'],
    ['crystallized-ball', 'A glass ball with light swirling inside', 'Music, events, AI tools', '<div class="P" data-t style="background:#0e1020"></div>', { color: '#7a8cff' }, '3d dark'],
    ['lanyard', 'A badge on a strap that swings and can be pulled', 'Conferences, portfolios', '<div class="P" data-t style="background:#dfe7ff"><img src="pics/2.jpg" alt=""></div>', { name: 'Speaker', role: 'Boat Week', color: '#1746d1' }, '3d'],
    ['circular-gallery', 'Pictures bent along a wide arc', 'Exhibitions, travel', '<div class="P" data-t style="background:#101418">' + P(9) + '</div>', {}, '3d'],
    ['infinite-spiral', 'Pictures climbing a spiral without end', 'Archives, record labels', '<div class="P" data-t style="background:#101418">' + P(9) + '</div>', {}, '3d'],
    ['dome-gallery', 'Pictures on the inside of a dome', 'Photography, museums', '<div class="P" data-t style="background:#101418">' + P(9) + '</div>', {}, '3d'],
    ['infinite-menu', 'Choices on a ball that you spin', 'Portfolios, collections', '<div class="P" data-t style="background:#f4f4f1">' + P(9) + '</div>', {}, '3d'],
    ['flying-posters', 'Posters that twist past as you scroll', 'Cinemas, gigs, print', '<div class="P" data-t style="background:#e4572e">' + P(9) + '</div>', {}, '3d']
  ];
  var U = '<div class="U" data-t></div>';
  C.micro = [
    ['activity-ribbon', 'A small chart that reads out each point under the pointer', 'Dashboards', U, { unit: ' orders' }], ['agent-gate', 'Asks before an assistant acts, with how long the yes lasts', 'AI tools', U, {}], ['agent-relay', 'A pulse passes the job along a line to the chosen helper', 'AI tools', U, {}], ['chapter-rail', 'A progress bar split into named chapters', 'Video, audio, courses', U, {}], ['context-meter', 'Shows what is using up a limited space', 'AI tools, storage', U, {}],
    ['focus-lens', 'A magnifier over a picture', 'Products, maps, art', '<div class="P" data-t><img src="pics/7.jpg" alt=""></div>', {}], ['fold-send', 'The button folds into a paper plane when it is sent', 'Contact forms', U, {}], ['ghost-complete', 'Suggested words in grey, taken with Tab', 'Editors, chat', U, {}], ['key-reveal', 'A hidden key that uncovers itself, with copy', 'Developer tools', U, {}], ['mention-deck', 'Type @ to pick a person or file', 'Chat, comments', U, { value: '@' }],
    ['pin-cluster', 'A numbered map pin that spreads into places', 'Maps, store finders', U, { open: true }], ['rewrite-diff', 'Suggested edits to accept or reject one at a time', 'Editors, AI tools', U, {}], ['signal-orb', 'A ball that listens, thinks and speaks', 'Voice assistants', '<div data-t></div>', { state: 'speaking' }], ['source-stack', 'Stacked source marks that open into a list', 'AI answers, articles', U, {}], ['time-wheel', 'Hour and minute wheels that snap', 'Booking', U, {}],
    ['trim-range', 'Two handles that trim a clip', 'Audio, video', U, {}], ['shredder', 'A deleted row goes through the shredder', 'Lists, files', U, {}], ['paper-crumple', 'A picture that crumples while pressed', 'Bins, notes, print', '<div class="P" data-t><img src="pics/2.jpg" alt=""></div>', { show: true }], ['flip-card', 'A card that turns over, by click or drag', 'Study cards, menus', '<div class="C2" data-t><div style="background:#1746d1;color:#fff">Front</div><div style="background:#f2b632">Back</div></div>', {}], ['tear-ticket', 'Pull the stub to tear it off', 'Events, vouchers', U, {}],
    ['bell-toggle', 'A bell that rings when switched on', 'Alerts, restock notices', U, { on: true }], ['branched-menu', 'A drawn branch leads to the open link', 'Documentation, side menus', U, {}], ['call-chip', 'A chip that fills while a task runs, with its time', 'AI and developer tools', U, {}], ['code-slots', 'Boxes for a one-time code', 'Sign-in, payment', U, { value: '4821' }], ['comet-dial', 'A dial with a bright head and fading tail', 'Heating, audio', U, { value: 64 }],
    ['dodge-field', 'A button that slips away from the pointer a few times', 'Jokes and 404 pages only', '<div class="P" data-t style="background:#e9ebed"><button type="button" class="B" style="position:absolute;left:38%;top:42%">Catch me</button></div>', {}], ['folder-float', 'A folder whose notes float out', 'Downloads, press kits', U, { open: true }], ['fuse-button', 'A short time to undo, shown as a burning line', 'Archive, delete, send', U, {}], ['glide-select', 'A select list with a highlight that glides', 'Filters, forms', U, { open: true }], ['hold-button', 'Hold until it fills to confirm', 'Delete, pay', U, {}],
    ['jelly-radio', 'Choices that nudge each other like jelly', 'Sizes, levels', U, {}], ['lattice-loader', 'A small grid that ripples with the elapsed time', 'Waiting states', U, {}], ['peek-rating', 'Stars that rise in a wave', 'Reviews', U, { value: 4 }], ['prompt-bar', 'A message box that grows and takes files', 'Chat, AI tools', U, {}], ['refine-frame', 'A picture that sharpens through named stages', 'Image tools, slow loads', '<div class="P" data-t><img src="pics/5.jpg" alt=""></div>', { step: 1200 }],
    ['rubber-segment', 'A segmented control whose thumb stretches', 'Views, date ranges', U, {}], ['scrub-field', 'Drag a number left or right to change it', 'Editors, calculators', U, {}], ['slide-commit', 'Slide to confirm', 'Payment, booking', U, {}], ['sling-button', 'Pull back and let go to send', 'Games, fun campaigns', U, {}], ['slosh-gauge', 'A tank whose liquid slops as you change it', 'Water, fuel, budget', U, {}],
    ['spring-check', 'A tick that springs in and strikes the line', 'Lists, forms', U, { checked: [0] }], ['status-mark', 'One mark that goes from waiting to working to done', 'Orders, uploads', U, {}], ['swipe-toast', 'A message you can flick away', 'Saved, added, sent', U, {}], ['thought-line', 'A list of steps that folds into one line when finished', 'AI tools, imports', U, { fold: false }], ['voice-pill', 'A record button that opens into moving bars', 'Voice notes', U, { on: true }],
    ['wake-slider', 'A slider that leaves a wake behind it', 'Audio, brightness', U, {}], ['warm-tooltip', 'The first tip waits, the next ones glide straight in', 'Toolbars', '<div class="TT" data-t><button type="button" data-tip="Undo">Undo</button><button type="button" data-tip="Redo the last step">Redo</button><button type="button" data-tip="Export as PDF">Export</button></div>', {}, 'hover']
  ];
  var K = { lit: ['#0c1016', '#3a6bff', '#ff5a6b', '#fff4e0'], warm: ['#1a0a06', '#e4572e', '#ffb43c', '#fff0d0'], ink: ['#f4f4f1', '#1746d1', '#e4572e', '#101418'], sea: ['#04161c', '#1aa6a0', '#8ff0d8', '#ffffff'], plum: ['#160818', '#a33bff', '#ff5ca8', '#ffe0f4'], leaf: ['#06140c', '#2fbf71', '#c8f560', '#ffffff'] };
  var bg = function (n, d, w, c, f) { return [n, d, w, '<div class="P" data-t></div>', { colors: K[c] }, f || '']; };
  C.background = [
    bg('particle-rays', 'Specks drifting in beams of light', 'Events, music', 'plum', 'ask'), bg('heatwave', 'Rings of heat spreading from below', 'Food, energy', 'warm', 'ask'), bg('line-spiral', 'Lit lines wound into a spiral', 'Technology, music', 'lit', 'ask'), bg('neon-glyphs', 'Rows of glyphs on a floor and ceiling', 'Games, developers', 'lit'), bg('holo-mosaic', 'Small tiles that flash like foil', 'Beauty, events', 'plum'), bg('gradient-ascii', 'Drifting clouds drawn in characters', 'Developer tools', 'sea'), bg('flux-lines', 'Fine lines curling round a field', 'Science, data', 'lit'), bg('pattern-waves', 'Print dots swelling in waves', 'Print, press', 'ink'),
    bg('micro-slats', 'Thin slats that turn and catch light', 'Architecture, property', 'sea'), bg('shape-waves', 'Circles, squares and triangles in waves', 'Kids, education', 'sea'), bg('aero-shards', 'Glass shards on a curve', 'Automotive, sport', 'plum'), bg('ghost-fibers', 'Pale fibres crossing slowly', 'Textiles, wellness', 'sea'), bg('crt-warp', 'An old curved screen with scan lines', 'Retro, games', 'plum'), bg('acid-squares', 'Bulging squares that roll', 'Clubs, streetwear', 'leaf'), bg('gradient-waves', 'Dunes of colour to a horizon', 'Travel, music', 'warm', 'ask'), bg('light-tunnel', 'Streaks rushing out of a centre', 'Games, launches', 'lit'),
    bg('molten-metal', 'Hot metal folding over itself', 'Foundries, whisky', 'warm'), bg('scanner', 'A line sweeping over a dotted surface', 'Security, health tech', 'lit'), bg('sliced-waves', 'A wave cut into bars', 'Audio', 'plum'), bg('topography', 'Moving map contours', 'Outdoors, surveying', 'ink'), bg('web-threads', 'Threads meeting at knots', 'Networks', 'lit'), bg('ferrofluid', 'Black liquid rising in spikes', 'Audio, cars', 'lit'), bg('lightfall', 'Light raining round a globe', 'Technology, night', 'sea', 'ask'), bg('side-rays', 'Beams from one corner', 'Theatre, products', 'plum', 'ask'),
    bg('dot-field', 'Dots that swell in diagonal bands', 'Any trade', 'sea'), bg('plasma-wave', 'Two bright currents crossing', 'Energy, audio', 'lit', 'ask'), bg('line-waves', 'Rows of fine waves', 'Any trade', 'ink'), bg('radar', 'A sweeping radar', 'Logistics, security', 'leaf'), bg('soft-aurora', 'Soft curtains of light', 'Wellness, sleep', 'plum', 'ask'), bg('shape-grid', 'Squares that light up now and then', 'Technology', 'lit'), bg('magic-rings', 'Thin rings growing from a point', 'Audio, wireless', 'lit'), bg('pixel-snow', 'Square snow', 'Winter campaigns', 'lit'),
    bg('antigravity', 'Dashes that swirl round the pointer', 'Technology', 'ink'), bg('light-pillar', 'One tall column of light', 'Launches', 'lit', 'ask'), bg('floating-lines', 'Fine lines that sway', 'Any trade', 'ink'), bg('grid-scan', 'A room of grid lines with a moving scan', 'Architecture, security', 'lit'), bg('color-bends', 'Broad bands of folding colour', 'Fashion, music', 'plum', 'ask'), bg('liquid-ether', 'Ink moving through water', 'Art, perfume', 'lit'), bg('pixel-blast', 'Clouds drawn in blocks', 'Games', 'ink', 'ask'), bg('prismatic-burst', 'Split light from a centre', 'Launches', 'lit', 'ask'),
    bg('gradient-blinds', 'Colour seen through blinds', 'Interiors, film', 'warm'), bg('prism', 'A prism splitting a beam', 'Science, optics', 'lit'), bg('plasma', 'Slow folding colour', 'Music', 'plum', 'ask'), bg('faulty-terminal', 'A failing green screen', 'Developers, games', 'leaf'), bg('light-rays', 'Rays falling from above', 'Theatre, diving', 'lit', 'ask'), bg('galaxy', 'A turning galaxy', 'Space, education', 'lit'), bg('dark-veil', 'Dim colour behind a veil', 'Film, perfume', 'plum', 'ask'), bg('ripple-grid', 'A grid with ripples running through', 'Technology', 'lit'),
    bg('beams', 'Slanted beams that slide', 'Technology, cars', 'sea', 'ask'), bg('dot-grid', 'Dots that push away from the pointer', 'Any trade', 'ink'), bg('silk', 'Folds of cloth', 'Fashion, beds', 'plum'), bg('lightning', 'A bolt with cloud light', 'Energy, storms', 'lit'), bg('dither', 'Waves drawn in dither dots', 'Retro, developers', 'lit', 'ask'), bg('threads', 'Loose threads that move with the pointer', 'Textiles, sound', 'ink'), bg('balatro', 'Painted swirl in flat steps', 'Games, cards', 'warm'), bg('particles', 'Points drifting in depth', 'Science, space', 'lit'),
    bg('liquid-chrome', 'Folding metal', 'Music, fashion', 'sea'), bg('aurora', 'Northern lights', 'Travel, sleep', 'leaf', 'ask'), bg('iridescence', 'Soap film colours', 'Beauty, optics', 'sea', 'ask'), bg('waves', 'Lines that bend away from the pointer', 'Water, sound', 'ink'), bg('magnet-lines', 'Needles that point at the pointer', 'Engineering', 'ink'), bg('hyperspeed', 'A night road at speed', 'Cars, delivery', 'lit'), bg('strands', 'Lit strands inside a glass ball', 'Science, AI tools', 'lit'), bg('laser-flow', 'A laser hitting the floor', 'Industry, launches', 'plum', 'ask'),
    ['grid-motion', 'Slanted rows of tiles that slide', 'Portfolios, catalogues', '<div class="P" data-t></div>', { items: ['pics/1.jpg', 'pics/4.jpg', 'pics/7.jpg', 'pics/5.jpg', 'pics/9.jpg'] }, '']
  ];
})();
