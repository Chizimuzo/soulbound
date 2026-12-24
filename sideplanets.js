// ------------------------------------------------------------
// SIDE PLANETS of level 8. Portals lead to three planets, each with
// its own people and its own game. They are extra: 5 coins for each one
// and an extra life for helping all three.
// ------------------------------------------------------------
var SIDES = [
	{name:"Blobbo", x:-9000, w:1900, portal_x:3110, c:[255,130,210], sky:['#2a1458','#c04a9a','#ffb27a'], hills:[[150,60,140],[196,84,160]], ground:[[255,150,200],[190,80,150]],
	 task:"Catch the 10 stars in time"},
	{name:"Krystalia", x:-13000, w:1700, portal_x:10500, c:[110,240,255], sky:['#06122e','#0f4a78','#5ad0d8'], hills:[[24,70,120],[34,104,150]], ground:[[150,230,240],[50,120,160]],
	 task:"Play the crystal song"},
	{name:"Floofia", x:-17000, w:2300, portal_x:14850, c:[160,255,140], sky:['#1c3a4a','#4aa088','#ffe9a0'], hills:[[60,130,110],[90,164,112]], ground:[[190,240,130],[110,150,90]],
	 task:"Bring the 4 babies home"}
];
var JELLY_BEDS = [480, 800, 1120, 1440, 1740];
var SIDE_STARS = [[480,740], [640,860], [800,600], [960,700], [1120,780], [1120,480], [1280,640], [1440,560], [1600,820], [1740,620]];
var SONG_CRYSTALS = [{x:700, c:[255,110,130], rate:0.75}, {x:910, c:[255,220,110], rate:0.95}, {x:1120, c:[130,255,160], rate:1.12}, {x:1330, c:[190,150,255], rate:1.5}];
var FLOOF_ISLANDS = [{x:880, y:800, w:180}, {x:1320, y:670, w:180}, {x:1700, y:560, w:200}];
var FLOOF_BABIES = [{x:700, y:1000}, {x:970, y:800}, {x:1800, y:560}, {x:2120, y:1000}];

function isInSide()
{
	return !!space.side;
}

function addSideGround(ground)
{
	for(var i=0; i<SIDES.length; i++)
	{
		ground.push({x:SIDES[i].x - 700, w:SIDES[i].w + 1400, isSide:true});
	}
}

function getSideWalls()
{
	var n = space.side.number;
	var walls = [{x:SIDES[n].x - 700, y:MOON_Y, w:SIDES[n].w + 1400, h:600}];
	if(n == 2)
	{
		for(var i=0; i<FLOOF_ISLANDS.length; i++)
		{
			walls.push({x:SIDES[2].x + FLOOF_ISLANDS[i].x, y:FLOOF_ISLANDS[i].y, w:FLOOF_ISLANDS[i].w, h:34});
		}
	}
	return walls;
}

function countFriends()
{
	return spaceProgress.friends.filter(function(f){ return f; }).length;
}

function findPortal() // the number of the portal the player stands in, or -1
{
	var c = space;
	if(abs(c.y - MOON_Y) > 24 || c.buggy.isRiding || c.dead > 0 || c.launch > 0)
	{
		return -1;
	}
	if(c.side)
	{
		return abs(c.x - SIDES[c.side.number].x - 130) < 46 ? c.side.number : -1;
	}
	for(var i=0; i<SIDES.length; i++)
	{
		if(abs(c.x - SIDES[i].portal_x) < 46 && !(i == 2 && !spaceProgress.shipBeaten))
		{
			return i;
		}
	}
	return -1;
}

function useSideThings() // the Up arrow at a portal or a crystal. Returns true when it did something
{
	var c = space;
	var isUp = keyIsDown(UP_ARROW);
	var isNew = isUp && !c.wasUp;
	c.wasUp = isUp;
	c.warp = max(0, c.warp - 1);
	if(c.warp > 0)
	{
		return true; // on the way
	}
	if(!isNew || (!c.isGrounded && !isFlying))
	{
		return false;
	}
	var portal = findPortal();
	if(portal >= 0)
	{
		goThroughPortal(portal);
		return true;
	}
	if(c.side && c.side.number == 1)
	{
		for(var i=0; i<SONG_CRYSTALS.length; i++)
		{
			if(abs(c.x - SIDES[1].x - SONG_CRYSTALS[i].x) < 60)
			{
				ringCrystal(i);
				return true;
			}
		}
	}
	return false;
}

function goThroughPortal(number)
{
	var c = space;
	if(c.side)
	{
		c.side = null;
		c.x = SIDES[number].portal_x;
	}
	else
	{
		c.side = {number:number, clock:0, stars:[], left:0, song:[], round:0, heard:0, played:-1, wait:0, lit:[0,0,0,0], trail:[], babies:[], cheer:0};
		for(var i=0; i<FLOOF_BABIES.length; i++)
		{
			c.side.babies.push({x:FLOOF_BABIES[i].x, y:FLOOF_BABIES[i].y, state:spaceProgress.friends[2] ? 2 : 0}); // 0 lost, 1 follows, 2 home
		}
		c.x = SIDES[number].x + 130;
		c.facing = 1;
	}
	c.y = MOON_Y;
	c.vx = 0;
	c.vy = 0;
	c.shots = [];
	c.bolts = [];
	c.meteors = [];
	c.warp = 34;
	c.safe = 60;
	c.message = 0;
	followSpaceman(1);
	playSound('portal', 0.4);
}

function updateSide() // instead of the moon, when the player is on a side planet
{
	var c = space;
	var s = c.side;
	s.clock += 1;
	s.cheer = max(0, s.cheer - 1);
	c.energy = min(100, c.energy + 0.2);
	if(!spaceProgress.friends[s.number])
	{
		[updateStarGame, updateSongGame, updateBabyGame][s.number](s, getSpaceBody(), c.x - SIDES[s.number].x);
	}
	if(s.number == 0 && !isFlying && c.vy > 0) // the jelly beds throw the player up
	{
		for(var i=0; i<JELLY_BEDS.length; i++)
		{
			if(abs(c.x - SIDES[0].x - JELLY_BEDS[i]) < 62 && c.y > MOON_Y - 42)
			{
				c.vy = -10.6;
				c.y = MOON_Y - 42;
				c.flung = 1;
				c.isGrounded = false;
				s['bed' + i] = 24;
				playSound('boing', 0.3);
			}
		}
	}
	s.lit = s.lit.map(function(v){ return max(0, v - 1); });
}

function makeSideFriend(number)
{
	spaceProgress.friends[number] = true;
	game_score += 5;
	space.side.cheer = 240;
	space.fuel = 100;
	levelcompleteSound.play();
	if(countFriends() == 3)
	{
		lives += 1;
		showSpaceMessage("Friends on all 3 planets! 5 coins and an extra life!");
	}
	else
	{
		showSpaceMessage(SIDES[number].name + " is your friend! 5 coins for you");
	}
	for(var i=0; i<6; i++)
	{
		addSpaceDust(space.x - 60 + i*24, space.y - 60, SIDES[number].c);
	}
}

// Blobbo: jump on the jelly beds and catch the stars
function updateStarGame(s, body, x)
{
	for(var i=0; i<SIDE_STARS.length; i++)
	{
		if(!s.stars[i] && dist(body.x, body.y, SIDES[0].x + SIDE_STARS[i][0], SIDE_STARS[i][1]) < 58)
		{
			if(s.left == 0)
			{
				s.left = 2700; // 45 seconds, from the first star on
			}
			s.stars[i] = true;
			coinSound.play();
			addSpaceDust(SIDES[0].x + SIDE_STARS[i][0], SIDE_STARS[i][1], [255,240,140]);
		}
	}
	if(s.stars.filter(function(t){ return t; }).length == SIDE_STARS.length)
	{
		makeSideFriend(0);
		return;
	}
	if(s.left > 0)
	{
		s.left -= 1;
		if(s.left == 0)
		{
			s.stars = [];
			showSpaceMessage("Time is up! The stars are back, try again");
			playSound('powerdown', 0.25);
		}
	}
}

// Krystalia: listen to the song, then play it on the crystals
function updateSongGame(s, body, x)
{
	if(s.song.length == 0)
	{
		if(x > 430)
		{
			startSong(s);
		}
		return;
	}
	if(s.played < 0) // the crystals play
	{
		s.wait -= 1;
		if(s.wait <= 0)
		{
			if(s.heard < s.song.length)
			{
				lightCrystal(s, s.song[s.heard]);
				s.heard += 1;
				s.wait = 42;
			}
			else
			{
				s.played = 0;
			}
		}
	}
}

function startSong(s)
{
	s.song = [];
	for(var i=0; i<3 + s.round; i++)
	{
		var next = floor(random(4));
		if(i > 0 && next == s.song[i-1]) // never the same one twice in a row
		{
			next = (next + 1) % 4;
		}
		s.song.push(next);
	}
	hearSongAgain(s, 60);
}

function hearSongAgain(s, wait)
{
	s.heard = 0;
	s.played = -1;
	s.wait = wait;
}

function lightCrystal(s, i)
{
	s.lit[i] = 30;
	var note = gameSounds['note'];
	if(note && note.isLoaded && note.isLoaded())
	{
		note.rate(SONG_CRYSTALS[i].rate);
		playSound('note', 0.4);
	}
}

function ringCrystal(i)
{
	var s = space.side;
	if(spaceProgress.friends[1])
	{
		lightCrystal(s, i); // only for fun now
		return;
	}
	if(s.played < 0)
	{
		return; // listen first
	}
	lightCrystal(s, i);
	if(s.song[s.played] != i)
	{
		showSpaceMessage("Not that one. Listen again!");
		hearSongAgain(s, 90);
		return;
	}
	s.played += 1;
	if(s.played == s.song.length)
	{
		s.round += 1;
		if(s.round == 3)
		{
			makeSideFriend(1);
			return;
		}
		showSpaceMessage(s.round == 1 ? "Beautiful! Now 4 notes" : "Wow! The last song has 5 notes");
		s.cheer = 90;
		startSong(s);
		s.wait = 130;
	}
}

// Floofia: the babies follow the player to the nest
function updateBabyGame(s, body, x)
{
	s.trail.unshift({x:x, y:space.y});
	s.trail.length = min(s.trail.length, 120);
	var line = 0;
	for(var i=0; i<s.babies.length; i++)
	{
		var b = s.babies[i];
		if(b.state == 0 && dist(x, space.y, b.x, b.y) < 52)
		{
			b.state = 1;
			playSound('chirp', 0.4);
		}
		if(b.state == 1)
		{
			line += 1;
			var goal = s.trail[min(s.trail.length - 1, line*14)];
			b.x += (goal.x - b.x)*0.3;
			b.y += (goal.y - b.y)*0.3;
			if(abs(x - 400) < 80 && space.isGrounded && space.y > MOON_Y - 5)
			{
				b.state = 2;
				b.x = 350 + i*34;
				b.y = MOON_Y - 16;
				playSound('chirp', 0.4);
				addSpaceDust(SIDES[2].x + b.x, b.y, [255,240,180]);
			}
		}
	}
	if(s.babies.every(function(b){ return b.state == 2; }))
	{
		makeSideFriend(2);
	}
}

// ------------------------------
// Drawing
// ------------------------------
function drawPortals()
{
	for(var i=0; i<SIDES.length; i++)
	{
		if(isInView(SIDES[i].portal_x, 90) && !(i == 2 && !spaceProgress.shipBeaten))
		{
			drawPortal(SIDES[i].portal_x, SIDES[i].c, spaceProgress.friends[i]);
		}
	}
}

function drawPortal(x, c, isDone)
{
	var f = frameCount;
	push();
	translate(x, MOON_Y - 64);
	drawGlow(0, 0, 104, c[0], c[1], c[2], 0.55);
	noStroke();
	fill(20,10,50);
	ellipse(0, 0, 84, 122);
	noFill();
	for(var i=0; i<5; i++) // it turns like water
	{
		stroke(c[0], c[1], c[2], 240 - i*36);
		strokeWeight(5 - i*0.7);
		var from = f*(0.05 + i*0.014) + i;
		arc(0, 0, 76 - i*15, 112 - i*22, from, from + 3.9);
	}
	stroke(230,234,255);
	strokeWeight(6);
	ellipse(0, 0, 90, 128);
	noStroke();
	fill(c[0], c[1], c[2]);
	for(var i=0; i<8; i++)
	{
		var t = f*0.02 + i*PI/4;
		ellipse(45*cos(t), 64*sin(t), 8, 8);
	}
	if(isDone)
	{
		fill(255,230,110);
		translate(0, -82);
		drawSoulStar(0, 0, 13);
	}
	pop();
}

function drawSideWorld()
{
	var c = space;
	var s = c.side;
	var n = s.number;
	var place = SIDES[n];
	drawSkyColours(place.sky[0], place.sky[1], place.sky[2]);
	noStroke();
	for(var i=0; i<60; i++)
	{
		fill(255,255,255,110 + 90*sin(frameCount*0.04 + i));
		ellipse((i*197) % 1024, (i*71) % 260, 2, 2);
	}
	drawSideSky(n);
	for(var k=0; k<2; k++)
	{
		fill(place.hills[k][0], place.hills[k][1], place.hills[k][2]);
		beginShape();
		vertex(0, height);
		for(var x=0; x<=width+32; x+=32)
		{
			var w = x - (scrollPos - place.x)*(0.14 + k*0.14);
			vertex(x, 350 + k*46 + (n == 1 ? 60*abs(sin(w*0.011 + k)) - 40 : 36*sin(w*0.008 + k*2)) + (600 - c.camera_y)*0.35);
		}
		vertex(width + 32, height);
		endShape(CLOSE);
	}
	push();
	translate(scrollPos, -c.camera_y);
	fill(place.ground[1][0], place.ground[1][1], place.ground[1][2]);
	rect(-scrollPos - 20, MOON_Y, width + 40, 600);
	fill(place.ground[0][0], place.ground[0][1], place.ground[0][2]);
	rect(-scrollPos - 20, MOON_Y, width + 40, 20);
	push();
	translate(place.x, 0);
	[drawBlobbo, drawKrystalia, drawFloofia][n](s, spaceProgress.friends[n]);
	pop();
	drawPortal(place.x + 130, [190,190,255], false);
	drawSpaceShots();
	drawSpaceman();
	drawSpacePuffs();
	drawSideHints(s, place);
	pop();
	drawWarp();
}

function drawWarp() // rings of light on the way through a portal
{
	if(space.warp > 0)
	{
		var t = space.warp/34;
		noStroke();
		fill(255,255,255,255*t);
		rect(0, 0, width, height);
		noFill();
		strokeWeight(14);
		for(var i=0; i<4; i++)
		{
			stroke(170,130,255,220*t);
			ellipse(width/2, height/2, (1 - t)*1300 - i*190 > 0 ? (1 - t)*1300 - i*190 : 0);
		}
		noStroke();
	}
}

function drawSideSky(n)
{
	var f = frameCount;
	noStroke();
	if(n == 0) // floating jelly balloons and two moons
	{
		fill(255,220,180,200);
		ellipse(790, 120, 110, 110);
		fill(255,170,200);
		ellipse(680, 170, 34, 34);
		for(var i=0; i<7; i++)
		{
			var x = ((i*190 + f*0.4 + scrollPos*0.1) % 1200 + 1200) % 1200 - 80;
			fill(255,160,220,120);
			ellipse(x, 210 + i*17 % 90 + 14*sin(f*0.02 + i), 46, 54);
			fill(255,255,255,120);
			ellipse(x - 9, 198 + i*17 % 90 + 14*sin(f*0.02 + i), 9, 12);
		}
	}
	else if(n == 1) // northern lights and floating crystals
	{
		for(var i=0; i<24; i++)
		{
			fill(90,255,210,26 + 16*sin(f*0.03 + i*0.5));
			rect(i*44, 40 + 26*sin(f*0.015 + i*0.4), 40, 210);
		}
		for(var i=0; i<8; i++)
		{
			var x = ((i*160 + scrollPos*0.1) % 1200 + 1200) % 1200 - 80;
			drawCrystal(x, 260 + 40*sin(i*4) + 10*sin(f*0.02 + i), 14, 42, [120,220,255], 0.3);
		}
	}
	else // big soft clouds and birds with four wings
	{
		fill(255,250,200);
		ellipse(800, 130, 90, 90);
		for(var i=0; i<6; i++)
		{
			var x = ((i*230 + f*0.3 + scrollPos*0.08) % 1400 + 1400) % 1400 - 180;
			fill(255,255,255,170);
			ellipse(x, 130 + i*31 % 110, 120, 46);
			ellipse(x + 34, 114 + i*31 % 110, 70, 50);
		}
		stroke(50,90,90);
		strokeWeight(3);
		for(var i=0; i<5; i++)
		{
			var x = (f*1.2 + i*46) % 1300 - 120;
			var y = 210 + abs(2 - i)*20;
			var w = 9*sin(f*0.2 + i);
			line(x, y, x - 14, y - w);
			line(x, y, x + 14, y - w);
			line(x, y + 5, x - 10, y + 5 + w);
			line(x, y + 5, x + 10, y + 5 + w);
		}
		noStroke();
	}
}

function drawBlobbo(s, isDone)
{
	var f = frameCount;
	noStroke();
	for(var i=0; i<14; i++) // round trees
	{
		var x = i*170 - 180;
		fill(150,70,130);
		rect(x - 6, MOON_Y - 80 - i*37 % 50, 12, 90 + i*37 % 50);
		fill(i % 2 ? color(255,190,120) : color(190,130,255));
		ellipse(x, MOON_Y - 96 - i*37 % 50, 74 + 4*sin(f*0.04 + i), 74 - 4*sin(f*0.04 + i));
		fill(255,255,255,90);
		ellipse(x - 14, MOON_Y - 110 - i*37 % 50, 16, 12);
	}
	for(var i=0; i<JELLY_BEDS.length; i++)
	{
		var t = s['bed' + i] || 0;
		s['bed' + i] = max(0, t - 1);
		var low = 14*sin(t*0.6)*t/24;
		fill(120,230,255,220);
		rect(JELLY_BEDS[i] - 62 - low, MOON_Y - 42 + low, 124 + low*2, 44 - low, 20);
		fill(255,255,255,130);
		rect(JELLY_BEDS[i] - 48, MOON_Y - 36 + low, 60, 8, 4);
	}
	for(var i=0; i<SIDE_STARS.length; i++)
	{
		if(!s.stars[i] && !isDone)
		{
			var y = SIDE_STARS[i][1] + 6*sin(f*0.06 + i);
			drawGlow(SIDE_STARS[i][0], y, 40, 255, 240, 140, 0.7);
			fill(255,240,130);
			drawSoulStar(SIDE_STARS[i][0], y, 19);
		}
	}
	for(var i=0; i<6; i++) // the Blobs
	{
		var x = [290, 350, 640, 960, 1280, 1600][i];
		drawBlob(x, MOON_Y, i == 0 ? 1.5 : 0.8 + i % 3*0.15, [[255,110,170], [130,120,255], [255,180,80], [90,220,190]][i % 4], i, isDone || s.cheer > 0);
	}
}

function drawBlob(x, y, size, c, i, isHappy) // jelly people, they never stop hopping
{
	var t = frameCount*(isHappy ? 0.16 : 0.08) + i*1.3;
	var up = abs(sin(t))*(isHappy ? 44 : 16);
	var squash = max(0, 1 - up/12)*0.25;
	push();
	translate(x, y - up);
	scale(size*(1 + squash), size*(1 - squash));
	noStroke();
	fill(c[0], c[1], c[2], 215);
	beginShape();
	vertex(-26, 0);
	bezierVertex(-34, -52, 34, -52, 26, 0);
	bezierVertex(14, 5, -14, 5, -26, 0);
	endShape(CLOSE);
	fill(255,255,255,120);
	ellipse(-10, -29, 10, 8);
	fill(255);
	ellipse(0, -21, 19, 19); // one big eye
	fill(30,10,50);
	ellipse(3, -20, 9, 9);
	noFill();
	stroke(30,10,50);
	strokeWeight(2);
	arc(0, -9, 12, isHappy ? 11 : 6, 0.1, PI - 0.1);
	noStroke();
	pop();
}

function drawCrystal(x, y, wide, high, c, light) // y is its bottom
{
	noStroke();
	fill(c[0]*(0.45 + light*0.55), c[1]*(0.45 + light*0.55), c[2]*(0.45 + light*0.55));
	quad(x - wide, y - high*0.62, x, y - high, x, y, x - wide*0.6, y);
	fill(c[0]*(0.65 + light*0.35), c[1]*(0.65 + light*0.35), c[2]*(0.65 + light*0.35));
	quad(x + wide, y - high*0.62, x, y - high, x, y, x + wide*0.6, y);
	fill(255,255,255,70 + 120*light);
	triangle(x, y - high, x + wide*0.4, y - high*0.7, x, y - high*0.4);
}

function drawKrystalia(s, isDone)
{
	for(var i=0; i<16; i++)
	{
		var x = i*150 - 220;
		drawCrystal(x, MOON_Y + 4, 16 + i*7 % 14, 60 + i*53 % 90, [90,170,220], 0.1);
		drawCrystal(x + 26, MOON_Y + 4, 10, 44, [120,140,230], 0.1);
	}
	for(var i=0; i<SONG_CRYSTALS.length; i++)
	{
		var k = SONG_CRYSTALS[i];
		var light = s.lit[i]/30;
		if(light > 0)
		{
			drawGlow(k.x, MOON_Y - 90, 150, k.c[0], k.c[1], k.c[2], 0.8*light);
			fill(k.c[0], k.c[1], k.c[2], 255*light);
			textFont("Tahoma");
			textSize(34);
			text(i % 2 ? "\u266B" : "\u266A", k.x - 10, MOON_Y - 210 - 30*(1 - light));
		}
		drawCrystal(k.x, MOON_Y + 4, 42, 176, k.c, light);
	}
	for(var i=0; i<5; i++)
	{
		drawCrystalFolk([330, 420, 1440, 1520, 1590][i], MOON_Y, i == 0 ? 1.4 : 0.9, SONG_CRYSTALS[i % 4].c, i, isDone || s.cheer > 0);
	}
}

function drawCrystalFolk(x, y, size, c, i, isHappy) // tall and calm, they sway to the music
{
	push();
	translate(x, y);
	scale(size);
	rotate(0.12*sin(frameCount*(isHappy ? 0.14 : 0.04) + i));
	stroke(c[0]*0.7, c[1]*0.7, c[2]*0.7);
	strokeWeight(4);
	line(-7, -18, -8, 0);
	line(7, -18, 8, 0);
	var lift = isHappy ? 20 + 8*sin(frameCount*0.2 + i) : -10;
	line(-14, -34, -26, -34 - lift);
	line(14, -34, 26, -34 - lift);
	noStroke();
	fill(c[0], c[1], c[2]);
	quad(0, -80, 18, -46, 0, -12, -18, -46);
	fill(255,255,255,90);
	triangle(0, -80, 18, -46, 0, -46);
	fill(20,30,70);
	ellipse(-5, -48, 5, 8);
	ellipse(5, -48, 5, 8);
	noFill();
	stroke(20,30,70);
	strokeWeight(2);
	arc(0, -38, 8, 6, 0.1, PI - 0.1);
	noStroke();
	pop();
}

function drawFloofia(s, isDone)
{
	var f = frameCount;
	noStroke();
	for(var i=0; i<16; i++) // dandelions
	{
		var x = i*160 - 160;
		var sway = 8*sin(f*0.02 + i);
		var high = 90 + i*43 % 80;
		stroke(90,140,80);
		strokeWeight(5);
		line(x, MOON_Y, x + sway, MOON_Y - high);
		stroke(255,255,255,190);
		strokeWeight(2);
		for(var j=0; j<12; j++)
		{
			line(x + sway, MOON_Y - high, x + sway + 26*cos(j*0.524), MOON_Y - high + 26*sin(j*0.524));
		}
		noStroke();
		fill(255,255,255,200);
		ellipse((x + f*0.6 + i*30) % 2600, MOON_Y - 130 - i*61 % 260 + 20*sin(f*0.02 + i), 5, 5);
	}
	for(var i=0; i<FLOOF_ISLANDS.length; i++)
	{
		var k = FLOOF_ISLANDS[i];
		fill(110,150,90);
		triangle(k.x + 14, k.y + 30, k.x + k.w - 14, k.y + 30, k.x + k.w/2, k.y + 92);
		fill(130,170,96);
		rect(k.x, k.y, k.w, 34, 10);
		fill(200,246,140);
		rect(k.x, k.y, k.w, 13, 6);
	}
	fill(150,110,70); // the nest
	arc(400, MOON_Y - 26, 190, 74, 0, PI);
	stroke(190,146,96);
	strokeWeight(4);
	for(var i=0; i<8; i++)
	{
		line(316 + i*21, MOON_Y - 24 + i % 2*8, 336 + i*21, MOON_Y - 4 - i % 3*5);
	}
	noStroke();
	drawFloof(262, MOON_Y, 1.7, [255,170,110], 9, isDone || s.cheer > 0, false); // the mother
	for(var i=0; i<s.babies.length; i++)
	{
		drawFloof(s.babies[i].x, s.babies[i].y, 0.62, [[255,214,120], [255,170,200], [170,200,255], [200,255,190]][i], i, s.babies[i].state > 0 || isDone, s.babies[i].state == 0 && !isDone);
	}
	drawFloof(1180, MOON_Y, 1, [190,170,255], 4, isDone, false);
	drawFloof(1560, MOON_Y, 1.1, [255,190,190], 6, isDone, false);
}

function drawFloof(x, y, size, c, i, isHappy, isLost) // round and fluffy with long ears
{
	var up = isHappy ? abs(sin(frameCount*0.13 + i))*14 : 0;
	push();
	translate(x, y - up);
	scale(size);
	noStroke();
	fill(c[0]*0.85, c[1]*0.85, c[2]*0.85);
	for(var k=-1; k<=1; k+=2)
	{
		push();
		translate(k*11, -46);
		rotate(k*(0.35 + 0.12*sin(frameCount*0.07 + i)));
		ellipse(0, -14, 12, 38);
		pop();
		ellipse(k*11, -3, 17, 9);
	}
	fill(c[0], c[1], c[2]);
	for(var j=0; j<11; j++)
	{
		ellipse(19*cos(j*0.571), -27 + 19*sin(j*0.571), 18, 18);
	}
	ellipse(0, -27, 44, 44);
	fill(40,30,50);
	ellipse(-8, -31, 7, 9);
	ellipse(8, -31, 7, 9);
	fill(255);
	ellipse(-7, -33, 3, 3);
	ellipse(9, -33, 3, 3);
	fill(255,130,140);
	ellipse(0, -24, 7, 5);
	noFill();
	stroke(40,30,50);
	strokeWeight(2);
	if(isLost)
	{
		arc(0, -13, 10, 7, PI, TWO_PI);
		noStroke();
		fill(130,200,255);
		ellipse(-10, -22 + frameCount % 40*0.4, 5, 7); // a tear
	}
	else
	{
		arc(0, -20, 11, 8, 0.1, PI - 0.1);
	}
	noStroke();
	pop();
}

function drawSideTask() // in the corner, where the objective is
{
	var s = space.side;
	var done = spaceProgress.friends[s.number];
	text("Planet " + SIDES[s.number].name, 200, 32);
	text(done ? "They are your friends!" : SIDES[s.number].task, 200, 57);
	var words = "";
	if(!done && s.number == 0)
	{
		words = "Stars: " + s.stars.filter(function(t){ return t; }).length + " of 10" + (s.left > 0 ? "   Time: " + ceil(s.left/60) : "");
	}
	else if(!done && s.number == 1)
	{
		words = "Songs: " + s.round + " of 3";
	}
	else if(!done)
	{
		words = "Home: " + s.babies.filter(function(b){ return b.state == 2; }).length + " of 4";
	}
	if(words)
	{
		fill(24,18,62,215);
		rect(186, 76, 210, 28, 8);
		fill(255,236,140);
		text(words, 200, 95);
	}
}

function drawPortalHint()
{
	var portal = findPortal();
	if(portal >= 0 && !space.side && space.message == 0)
	{
		drawSpaceHint(SIDES[portal].portal_x, 830, "Press Up to visit the planet " + SIDES[portal].name);
	}
}

function drawSideHints(s, place)
{
	var c = space;
	if(gameState != 'playing' || c.message > 0 || c.warp > 0)
	{
		return;
	}
	var x = c.x - place.x;
	if(findPortal() >= 0 && (s.clock > 200 || spaceProgress.friends[s.number]))
	{
		drawSpaceHint(c.x, 830, "Press Up to go back to space");
	}
	else if(spaceProgress.friends[s.number])
	{
		if(x < 700)
		{
			drawSpaceHint(place.x + 330, 800, "Thank you, friend! Come back any time");
		}
	}
	else if(s.number == 0 && x < 700)
	{
		drawSpaceHint(place.x + 330, 800, "Our stars! Bounce on the jelly and catch all 10 in 45 seconds");
	}
	else if(s.number == 1)
	{
		drawSpaceHint(c.x, 730, x < 430 ? "Come closer and listen to our song" : (s.played < 0 ? "Listen..." : "Your turn! Press Up at a crystal: " + s.played + " of " + s.song.length));
	}
	else if(s.number == 2 && x < 700)
	{
		drawSpaceHint(place.x + 330, 780, s.babies.some(function(b){ return b.state == 1; }) ? "Bring them to the nest" : "My 4 babies are lost! Touch them and they follow you");
	}
}

function drawFriendsWaving() // the new friends come to say goodbye at the rocket
{
	if(!spaceProgress.shipBeaten || !isInView(14960, 260))
	{
		return;
	}
	if(spaceProgress.friends[0]) { drawBlob(14920, MOON_Y, 1, [255,110,170], 1, true); }
	if(spaceProgress.friends[1]) { drawCrystalFolk(14960, MOON_Y, 0.9, [130,255,160], 2, true); }
	if(spaceProgress.friends[2]) { drawFloof(14760, MOON_Y, 1, [255,170,110], 3, true, false); }
}
