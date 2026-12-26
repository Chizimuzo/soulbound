// ------------------------------------------------------------
// THE MAP OF THE TEN WORLDS
// It opens after a level is complete, from the title screen, and with the Map button.
// Finished worlds have a tick, closed worlds have a lock, and the player stands on the chosen one.
// ------------------------------------------------------------
var isMapOpen = false;
var isAllDone = false; // the last level is finished too
var finishedNow = []; // the levels finished since the page was opened

var worldMap = {page:null, spots:[], roads:[], chosen:1, travel:0, openedAt:0, places:[]};

try
{
	isAllDone = localStorage.getItem('platformer-all-done') == 'yes';
}
catch(e) {} // some browsers do not allow this

function isTouchScreen()
{
	return matchMedia('(pointer:coarse)').matches;
}

function isLevelDone(number)
{
	return number < unlockedLevel || finishedNow.indexOf(number) >= 0 || (number == LAST_LEVEL && isAllDone);
}

function finishLevel(number) // remembers it, and opens the next level
{
	if(finishedNow.indexOf(number) < 0)
	{
		finishedNow.push(number);
	}
	if(isTesting)
	{
		return;
	}
	unlockLevel(number + 1);
	if(number == LAST_LEVEL && !isAllDone)
	{
		isAllDone = true;
		try
		{
			localStorage.setItem('platformer-all-done', 'yes');
		}
		catch(e) {}
	}
}

// ------------------------------
// Building the page
// ------------------------------
function makePart(kind, name, inside, words)
{
	var part = document.createElement(kind);
	if(name)
	{
		part.className = name;
	}
	if(words)
	{
		part.textContent = words;
	}
	inside.appendChild(part);
	return part;
}

function makeDrawing(inside, name, box, shapes)
{
	var drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	drawing.setAttribute('class', name);
	drawing.setAttribute('viewBox', box);
	drawing.setAttribute('aria-hidden', 'true');
	drawing.innerHTML = shapes;
	inside.appendChild(drawing);
	return drawing;
}

function buildMap()
{
	var m = worldMap;
	m.page = document.getElementById('map');
	var top = makePart('div', 'map-top', m.page);
	m.title = makePart('h2', '', top);
	m.count = makePart('p', '', top);
	m.sky = makePart('div', 'map-sky', m.page);
	m.lines = makeDrawing(m.sky, 'map-lines', '0 0 100 100', '');
	for(var i=0; i<LAST_LEVEL; i++)
	{
		m.spots.push(makeSpot(i + 1));
	}
	m.player = makeDrawing(m.sky, 'map-player', '0 0 34 46',
		'<g class="human"><circle cx="17" cy="13" r="11" fill="#ffdead"/><rect x="8" y="25" width="18" height="18" rx="5" fill="#ff7f50"/></g>'
		+ '<path class="soul" d="M19 1c1 8 12 13 12 25a14 14 0 0 1-28 0C3 17 18 13 19 1z" fill="#fff"/>');
	var bottom = makePart('div', 'map-bottom', m.page);
	m.back = makePart('button', 'map-back', bottom);
	m.play = makePart('button', 'map-play', bottom);
	m.back.type = m.play.type = 'button';
	m.back.addEventListener('click', leaveMap);
	m.play.addEventListener('click', playChosen);
	['mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function(t) // not a click on the game behind the map
	{
		m.page.addEventListener(t, function(e)
		{
			e.stopPropagation();
		});
	});
	// the tap that opened the map must not press a button on it too
	m.page.addEventListener('pointerdown', function()
	{
		m.isTouched = true;
	}, true);
	m.page.addEventListener('click', function(e)
	{
		if(!m.isTouched && e.detail > 0)
		{
			e.stopPropagation();
			e.preventDefault();
		}
	}, true);
	window.addEventListener('keydown', useMapKeys);
	window.addEventListener('resize', function()
	{
		if(isMapOpen)
		{
			placeMap();
		}
	});
}

function makeSpot(number)
{
	var w = TITLE_WORLDS[number - 1];
	var spot = makePart('button', 'spot', worldMap.sky);
	spot.type = 'button';
	var ball = makePart('span', 'ball', spot, String(number));
	ball.style.setProperty('--sea', 'rgb(' + w[0] + ')');
	ball.style.setProperty('--land', 'rgb(' + w[1] + ')');
	makeDrawing(ball, 'lock', '0 0 24 24', '<path d="M7 10V7.500a5 5 0 0 1 10 0V10h1.500v11h-13V10zm2.400 0h5.200V7.500a2.600 2.600 0 0 0-5.200 0z" fill-rule="evenodd"/>');
	makeDrawing(spot, 'tick', '0 0 24 24', '<circle cx="12" cy="12" r="11"/><path d="M6.500 12.500l3.700 3.700 7.300-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
	makePart('span', 'label', spot, LEVEL_NAMES[number - 1]);
	spot.addEventListener('click', function()
	{
		chooseWorld(number);
	});
	return spot;
}

// ------------------------------
// The winding road
// ------------------------------
function placeMap()
{
	var m = worldMap;
	var w = m.sky.clientWidth;
	var h = m.sky.clientHeight;
	var isTall = h > w*0.9;
	m.places = [];
	for(var i=0; i<LAST_LEVEL; i++)
	{
		var x;
		var y;
		if(isTall) // two worlds in a row, from the top to the bottom
		{
			var row = floor(i/2);
			var isRightSide = (i % 2 == 1) != (row % 2 == 1);
			x = 0.5 + (isRightSide ? 0.24 : -0.24) + (row % 2 == 0 ? -0.02 : 0.02);
			y = (row + 0.5 + (i % 2 == 0 ? -0.05 : 0.05))/5;
		}
		else // five worlds in a row, there and back
		{
			var place = i < 5 ? i : 9 - i;
			x = (place + 0.5)/5;
			y = (i < 5 ? 0.27 : 0.76) + (place % 2 == 0 ? -0.03 : 0.03);
		}
		m.places.push({x:x*w, y:y*h});
		m.spots[i].style.left = x*w + 'px';
		m.spots[i].style.top = y*h + 'px';
	}
	m.lines.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
	m.lines.innerHTML = '';
	m.roads = [];
	for(var i=0; i<LAST_LEVEL - 1; i++)
	{
		var a = m.places[i];
		var b = m.places[i + 1];
		var road = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		var bend = isTall ? w*0.2 : w*0.075;
		var isTurn = isTall ? i % 2 == 1 : i == 4; // around the corner to the next row
		if(isTurn)
		{
			var side = a.x > w/2 ? 1 : -1;
			road.setAttribute('d', 'M' + a.x + ' ' + a.y + 'C' + (a.x + side*bend) + ' ' + a.y + ' ' + (b.x + side*bend) + ' ' + b.y + ' ' + b.x + ' ' + b.y);
		}
		else
		{
			var half = (a.x + b.x)/2;
			road.setAttribute('d', 'M' + a.x + ' ' + a.y + 'C' + half + ' ' + a.y + ' ' + half + ' ' + b.y + ' ' + b.x + ' ' + b.y);
		}
		m.lines.appendChild(road);
		m.roads.push(road);
	}
	standOn(m.chosen);
	showMap();
}

function standAt(x, y)
{
	worldMap.player.style.transform = 'translate(' + x + 'px,' + y + 'px)';
}

function standOn(number)
{
	var p = worldMap.places[number - 1];
	worldMap.travel += 1; // stops an older journey
	standAt(p.x, p.y);
}

function travelTo(from, to) // the player follows the road from one world to another
{
	var m = worldMap;
	if(from == to || matchMedia('(prefers-reduced-motion:reduce)').matches)
	{
		standOn(to);
		return;
	}
	m.travel += 1;
	var journey = m.travel;
	var way = to > from ? 1 : -1;
	var steps = abs(to - from);
	var start = performance.now();
	var time = min(1500, 500 + steps*200);
	function move(now)
	{
		if(journey != m.travel || !isMapOpen)
		{
			return;
		}
		var t = constrain((now - start)/time, 0, 1);
		var done = t*t*(3 - 2*t)*steps;
		var step = min(steps - 1, floor(done));
		var part = done - step;
		var road = m.roads[way > 0 ? from - 1 + step : from - 2 - step];
		var p = road.getPointAtLength(road.getTotalLength()*(way > 0 ? part : 1 - part));
		standAt(p.x, p.y - 8*abs(sin(done*PI*3)));
		if(t < 1)
		{
			requestAnimationFrame(move);
		}
		else
		{
			standOn(to);
		}
	}
	requestAnimationFrame(move);
}

// ------------------------------
// Using the map
// ------------------------------
function showMap() // ticks, locks, and the words
{
	var m = worldMap;
	var done = 0;
	for(var i=0; i<LAST_LEVEL; i++)
	{
		var isDone = isLevelDone(i + 1) && i + 1 != m.waiting;
		var isOpen = canPlayLevel(i + 1);
		done += isDone ? 1 : 0;
		m.spots[i].classList.toggle('done', isDone);
		m.spots[i].classList.toggle('closed', !isOpen || (m.waiting > 0 && i == m.waiting));
		m.spots[i].classList.toggle('chosen', i + 1 == m.chosen);
		m.spots[i].disabled = !isOpen;
		m.spots[i].setAttribute('aria-label', 'Level ' + (i + 1) + ', ' + LEVEL_NAMES[i] + (isDone ? ', finished' : (isOpen ? '' : ', locked')));
		if(i > 0 && m.roads.length > 0)
		{
			m.roads[i - 1].setAttribute('class', isLevelDone(i) && i != m.waiting ? 'walked' : '');
		}
	}
	m.title.textContent = m.finished == 0 ? 'Choose a world' : (m.finished == LAST_LEVEL ? 'You finished the game!' : 'Level ' + m.finished + ' complete!');
	m.count.textContent = done + ' of ' + LAST_LEVEL + ' worlds finished';
	m.play.textContent = (isLevelDone(m.chosen) && !m.waiting ? 'Play again: ' : 'Play ') + 'Level ' + m.chosen;
	m.back.textContent = m.finished > 0 ? 'Level ' + m.finished + ' again' : (isTitle ? 'Back' : 'Back to the game');
	m.back.hidden = m.finished > 0 && m.finished == m.chosen;
	m.player.classList.toggle('is-soul', isSoul);
}

function chooseWorld(number)
{
	var m = worldMap;
	if(!canPlayLevel(number) || number == m.chosen)
	{
		return;
	}
	var from = m.chosen;
	m.chosen = number;
	m.waiting = 0;
	travelTo(from, number);
	showMap();
}

function openMap(finished) // finished is the level that was just completed, or 0
{
	var m = worldMap;
	if(isMapOpen)
	{
		return;
	}
	if(!m.page)
	{
		buildMap();
	}
	if(finished > 0)
	{
		finishLevel(finished);
	}
	if(window.releaseControls)
	{
		releaseControls();
	}
	isLeft = false;
	isRight = false;
	isMapOpen = true;
	isPaused = true;
	m.isTouched = false;
	m.finished = finished;
	m.waiting = finished; // its tick comes in a moment
	m.chosen = finished > 0 ? finished : (isTitle ? unlockedLevel : level);
	m.openedAt = performance.now();
	m.page.hidden = false;
	showMap(); // the words first, because they take some of the room
	placeMap();
	if(finished > 0)
	{
		var opened = m.openedAt;
		setTimeout(function()
		{
			if(!isMapOpen || m.openedAt != opened || m.waiting == 0)
			{
				return;
			}
			m.waiting = 0;
			playSound('powerup', 0.3);
			m.spots[finished - 1].classList.add('new');
			if(canPlayLevel(finished + 1))
			{
				chooseWorld(finished + 1);
			}
			showMap();
		}, 700);
	}
}

function closeMap()
{
	for(var i=0; i<worldMap.spots.length; i++)
	{
		worldMap.spots[i].classList.remove('new');
	}
	worldMap.page.hidden = true;
	isMapOpen = false;
	isPaused = false;
	if(document.activeElement)
	{
		document.activeElement.blur();
	}
}

function playChosen()
{
	var number = worldMap.chosen;
	if(worldMap.waiting > 0 && canPlayLevel(worldMap.finished + 1)) // pressed before the player arrived
	{
		number = worldMap.finished + 1;
	}
	closeMap();
	goToLevel(number);
}

function leaveMap()
{
	var isAgain = worldMap.finished > 0;
	closeMap();
	if(isAgain)
	{
		retryGame();
	}
}

function useMapKeys(e) // arrows choose, Enter or Space plays, Escape goes back
{
	if(!isMapOpen || e.repeat || performance.now() - worldMap.openedAt < 300)
	{
		return;
	}
	var isGo = e.keyCode == 13 || e.keyCode == 32;
	if(isGo)
	{
		e.preventDefault();
		var on = document.activeElement;
		if(on && on != worldMap.play && worldMap.page.contains(on) && on.tagName == 'BUTTON')
		{
			on.click();
		}
		else
		{
			playChosen();
		}
	}
	else if(e.keyCode == 37 || e.keyCode == 38)
	{
		chooseWorld(worldMap.chosen - 1);
	}
	else if(e.keyCode == 39 || e.keyCode == 40)
	{
		chooseWorld(worldMap.chosen + 1);
	}
	else if(e.keyCode == 27)
	{
		leaveMap();
	}
}
