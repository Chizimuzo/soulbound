// ------------------------------------------------------------
// LEVEL 8: Space
// The moon -> the moon buggy -> the tiny planets -> the space station -> the mothership
// Low gravity, a jetpack (hold Jump), a blaster, and planets to walk around, even upside down.
// ------------------------------------------------------------
var space;         // everything that moves or changes in level 8.
var spaceProgress; // the jetpack, the blaster, the rocket parts and the mothership, kept after losing a life.

var MOON_Y = 1000;
var MOON_GRAVITY = 0.17;
var BUGGY_FROM = 3360;
var BUGGY_TO = 6860;
var PLANETS_FROM = 7000;
var STATION_FROM = 10440;
var STATION_TOP = 640;
var STATION_TO = 13140;
var SHIP_LEFT = 13340;
var SHIP_RIGHT = 14540;
var SHIP_LIVES = 140;
var PLANETS = [{x:7350, y:900, r:170, c:[232,140,90]}, {x:7850, y:760, r:120, c:[110,200,150]}, {x:8330, y:930, r:150, c:[150,130,230]}, {x:8800, y:700, r:110, c:[240,110,120]},
			   {x:9250, y:880, r:190, c:[240,200,110], hasRing:true}, {x:9760, y:720, r:130, c:[110,180,240]}, {x:10180, y:900, r:140, c:[210,140,210]}];
var BLACK_HOLE = {x:8630, y:1090};
var PARTS = [{x:2880, y:560}, {x:9250, y:1112}, {x:12860, y:930}]; // the nose, the engine and the fuel

function resetSpaceProgress()
{
	spaceProgress = {friends:[false, false, false], hasPack:false, hasBlaster:false, parts:[false, false, false], shipBeaten:false};
}

function countParts()
{
	return spaceProgress.parts.filter(Boolean).length;
}

function startLevel8(oldCollectables, oldScore)
{
	trees_x = [];
	canyons = [];
	enemies = [];
	fish = [];
	swimmers = [];
	bushes_x = [];
	platforms = [];
	decorations = [];
	pit = {x_pos:-99999, width:0};
	boat = {x:-99999, y:0, length:0, hasPlayer:false, isSafe:false, update:function(){ return 0; }};
	flagpole = {isReached:false, x_pos:15100}; // the rocket
	outOfReach = {isReached:false, x_pos:-300};
	
	space = {
		x:120, y:MOON_Y, vx:0, vy:0, facing:1, isGrounded:true, on:-1, tilt:0,
		fuel:100, isJetting:false, jetLock:false, flung:0, lock:0,
		camera_y:600, energy:100, safe:60, dead:0, why:"",
		wasJump:true, message:0, words:"", clock:0, reload:0,
		pops:[], hits:[], shots:[], bolts:[], meteors:[], capsules:[], launch:0,
		checkpoints:[{x:1220, y:MOON_Y}, {x:2440, y:MOON_Y}, {x:3230, y:MOON_Y}, {x:7350, y:730, on:0}, {x:8800, y:590, on:3}, {x:9760, y:590, on:5},
					 {x:10640, y:MOON_Y}, {x:11560, y:MOON_Y}, {x:12600, y:MOON_Y}, {x:13260, y:MOON_Y}, {x:14700, y:MOON_Y}],
		ground:[{x:-500, w:1400}, {x:1150, w:750}, {x:2300, w:1700}, {x:4160, w:840}, {x:5160, w:790}, {x:6110, w:840},
				{x:STATION_FROM, w:1420, isStation:true}, {x:12110, w:STATION_TO - 12110, isStation:true}, {x:STATION_TO, w:2900}],
		rocks:[{x:2560, y:830, w:120, h:170}, {x:2800, y:610, w:160, h:390}],
		boulders:[{x:3640, h:46}, {x:4580, h:54}, {x:5570, h:54}, {x:6500, h:58}],
		aliens:[{x:700, y:MOON_Y, from:650, to:750}, {x:1500, y:MOON_Y, from:1320, to:1800}, {x:2420, y:MOON_Y, from:2380, to:2520}, {x:3010, y:MOON_Y, from:2990, to:3040},
				{on:1, angle:0.6}, {on:2, angle:-0.4}, {on:4, angle:3.6}, {on:5, angle:2.6},
				{x:10820, y:MOON_Y, from:10760, to:10880}, {x:11700, y:MOON_Y, from:11640, to:11820}, {x:12300, y:MOON_Y, from:12180, to:12420}],
		saucers:[{x:4400, y:800}, {x:5400, y:790}, {x:6300, y:800}, {x:8060, y:560}, {x:9520, y:540}],
		asteroids:[{x:7600, y:600, vx:0.5, vy:1.1}, {x:8560, y:560, vx:-0.3, vy:1.2}, {x:9010, y:1120, vx:0.2, vy:-1.1}, {x:9980, y:1060, vx:-0.2, vy:-1.2}],
		lasers:[{x:11020, off:0}, {x:11200, off:100}, {x:12020, off:40, isHigh:true}, {x:12700, off:0}],
		doors:[{x:11440, open:0}, {x:12500, open:0}],
		targets:[{x:11360, y:720, door:0}, {x:12330, y:700, door:1}, {x:12440, y:930, door:1}],
		turrets:[{x:11760, y:STATION_TOP}, {x:12200, y:STATION_TOP}],
		buggy:{x:BUGGY_FROM, isRiding:false, isDone:false, up:0, vup:0},
		ship:{x:13940, y:500, lives:SHIP_LIVES, time:0, hurt:0, gone:0, isAwake:false, dir:1, beam:0}
	};
	var c = space;
	c.side = null; // the side planet behind a portal
	c.warp = 0;
	c.wasUp = true;
	addSideGround(c.ground);
	for(var i=0; i<c.aliens.length; i++)
	{
		c.aliens[i].dir = i % 2 == 0 ? 1 : -1;
		c.aliens[i].out = 0;
		c.aliens[i].hop = i*17;
	}
	for(var i=0; i<c.saucers.length; i++)
	{
		c.saucers[i].home = c.saucers[i].x;
		c.saucers[i].out = 0;
		c.saucers[i].wait = 110;
	}
	for(var i=0; i<c.asteroids.length; i++)
	{
		var a = c.asteroids[i];
		a.from_x = a.x;
		a.from_y = a.y;
		a.time = 0;
		a.out = 0;
	}
	for(var i=0; i<c.targets.length; i++)
	{
		c.targets[i].isHit = false;
	}
	for(var i=0; i<c.turrets.length; i++)
	{
		c.turrets[i].out = 0;
		c.turrets[i].lives = 2;
		c.turrets[i].wait = 90;
	}
	if(checkpoint.isReached)
	{
		c.x = checkpoint.x_pos;
		for(var i=0; i<c.checkpoints.length; i++)
		{
			if(c.checkpoints[i].x == checkpoint.x_pos)
			{
				c.y = c.checkpoints[i].y;
				c.on = c.checkpoints[i].on === undefined ? -1 : c.checkpoints[i].on;
			}
		}
		c.buggy.isDone = checkpoint.x_pos > PLANETS_FROM;
		for(var i=0; i<c.doors.length; i++) // doors behind the player stay open
		{
			c.doors[i].open = checkpoint.x_pos > c.doors[i].x ? 1 : 0;
		}
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createSpaceCoins();
		game_score = startScore;
	}
	c.ship.gone = spaceProgress.shipBeaten ? 999 : 0;
	c.camera_y = c.y - 400;
	followSpaceman(1);
}

function createSpaceCoins()
{
	var spots = [[300,965], [390,965], [700,860], [960,800], [1025,770], [1090,800], [1300,965], [1450,850], [1600,965], [1980,740], [2100,690], [2220,740],
				 [2620,780], [2740,640], [2880,470], [3060,760], [3480,960], [3640,870], [3850,960], [4080,865], [4380,960], [4580,865], [4800,960], [5080,865], [5380,960], [5570,865],
				 [5780,960], [6030,865], [6300,960], [6500,865], [6700,940],
				 [10520,960], [10700,960], [11110,960], [11300,960], [11640,960], [11910,840], [11985,810], [12060,840], [12400,960], [12620,960], [12780,960],
				 [13420,960], [14440,960], [14720,960], [14790,930], [14860,910], [14930,930]];
	for(var i=0; i<PLANETS.length; i++) // coins around every planet
	{
		var p = PLANETS[i];
		for(var j=0; j<5; j++)
		{
			var a = j*TWO_PI/5 + 0.3 + i;
			if(i != 4 || abs(a % TWO_PI - HALF_PI) > 0.4) // not on the rocket part
			{
				spots.push([p.x + (p.r + 38)*cos(a), p.y + (p.r + 38)*sin(a)]);
			}
		}
	}
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	return coins;
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playSpace()
{
	if(gameState == 'playing')
	{
		space.clock += 1;
		if(space.dead > 0)
		{
			updateSpaceDeath();
		}
		else if(space.launch > 0)
		{
			updateLaunch();
		}
		else
		{
			updateBlaster();
			moveSpaceman();
			updateSpaceWorld();
		}
		followSpaceman(0);
	}
	drawSpaceWorld();
	drawSpaceItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingShip()
{
	return level == 8 && space.ship.isAwake && !spaceProgress.shipBeaten;
}

function isAmongPlanets() // here the gravity comes from the nearest planet
{
	return space.x > PLANETS_FROM && space.x < STATION_FROM && !space.buggy.isRiding;
}

function followSpaceman(speed)
{
	var c = space;
	var wanted = 512 - c.facing*60;
	var wanted_y = min(c.y - 400, 600);
	if(isAmongPlanets())
	{
		wanted = 512;
		wanted_y = c.y - 300;
	}
	else if(c.buggy.isRiding)
	{
		wanted = 300; // more to see ahead
		wanted_y = 590;
	}
	else if(isFightingShip())
	{
		wanted = 512 + (c.x - (SHIP_LEFT + SHIP_RIGHT)/2)*0.35;
		wanted_y = 545;
	}
	else if(c.launch > 0)
	{
		wanted = 512;
		wanted_y = 600;
	}
	gameChar_x += (wanted - gameChar_x)*(speed == 1 ? 1 : 0.07);
	scrollPos = gameChar_x - c.x;
	c.camera_y += (wanted_y - c.camera_y)*(speed == 1 ? 1 : 0.09);
	gameChar_y = min(c.y - c.camera_y, height - 1);
	gameChar_world_x = c.x;
}

// ------------------------------
// Moving
// ------------------------------
function getSpaceUp() // which way is up for the player
{
	if(space.on >= 0 && isAmongPlanets())
	{
		var p = PLANETS[space.on];
		var away = max(1, dist(space.x, space.y, p.x, p.y));
		return {x:(space.x - p.x)/away, y:(space.y - p.y)/away};
	}
	return {x:0, y:-1};
}

function getSpaceBody() // the middle of the player
{
	var up = getSpaceUp();
	return {x:space.x + up.x*36, y:space.y + up.y*36};
}

function getSpaceWalls() // everything solid right now
{
	var c = space;
	if(c.side)
	{
		return getSideWalls();
	}
	var walls = [];
	for(var i=0; i<c.ground.length; i++)
	{
		walls.push({x:c.ground[i].x, y:MOON_Y, w:c.ground[i].w, h:600});
	}
	walls = walls.concat(c.rocks);
	walls.push({x:STATION_FROM + 120, y:-900, w:STATION_TO - STATION_FROM - 120, h:STATION_TOP + 900}); // the ceiling, nobody gets over it
	for(var i=0; i<c.doors.length; i++)
	{
		if(c.doors[i].open < 1)
		{
			walls.push({x:c.doors[i].x, y:STATION_TOP, w:34, h:360*(1 - c.doors[i].open)});
		}
	}
	if(!spaceProgress.parts[0]) // the light walls, until the rocket part is found
	{
		walls.push({x:3190, y:-600, w:24, h:1600});
	}
	if(!spaceProgress.parts[2])
	{
		walls.push({x:13090, y:STATION_TOP, w:24, h:360});
	}
	if(isFightingShip())
	{
		walls.push({x:SHIP_LEFT - 60, y:-600, w:60, h:1600});
		walls.push({x:SHIP_RIGHT, y:-600, w:60, h:1600});
	}
	return walls;
}

function moveSpaceman()
{
	var c = space;
	var isJump = keyIsDown(UP_ARROW) || keyIsDown(32) || isHopping();
	var newJump = isJump && !c.wasJump;
	c.wasJump = isJump;
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	c.lock = max(0, c.lock - 1);
	c.isJetting = false;
	if(useSideThings()) // portals and crystals use the Up arrow
	{
		c.wasJump = true;
		c.vx = 0;
		return;
	}
	var from = c.side ? SIDES[c.side.number].x : -280;
	var to = c.side ? from + SIDES[c.side.number].w : 15300;
	if(isFlying)
	{
		c.buggy.isRiding = false;
		c.x = constrain(c.x + go*10, from, to);
		c.y = constrain(c.y + ((isDownHeld() ? 1 : 0) - (isJump || isUpHeld() ? 1 : 0))*7, 300, isAmongPlanets() ? 1250 : MOON_Y);
		c.facing = go != 0 ? go : c.facing;
		c.vx = 0;
		c.vy = 0;
		c.on = -1;
		c.tilt = 0;
		c.isGrounded = false;
		isFalling = true;
		return;
	}
	if(!isJump)
	{
		c.jetLock = false;
	}
	if(c.buggy.isRiding)
	{
		driveBuggy(newJump, isJump);
		return;
	}
	if(go != 0 && c.lock == 0)
	{
		c.facing = go;
	}
	if(isAmongPlanets())
	{
		walkOnPlanets(go, newJump, isJump);
	}
	else
	{
		walkOnMoon(go, newJump, isJump);
	}
	c.fuel = c.isGrounded ? min(100, c.fuel + 4) : min(100, c.fuel + 0.12);
	isFalling = !c.isGrounded;
}

function useJetpack(isJump, speedUp) // hold Jump in the air. speedUp is how fast the player rises already
{
	var c = space;
	if(!spaceProgress.hasPack || !isJump || c.jetLock || c.fuel <= 1 || speedUp > 3.4 || c.isGrounded)
	{
		return 0;
	}
	c.isJetting = true;
	c.fuel = max(0, c.fuel - 1.15);
	return 0.42;
}

function walkOnMoon(go, newJump, isJump)
{
	var c = space;
	c.on = -1;
	c.tilt *= 0.85;
	if(c.lock == 0)
	{
		c.vx += (go*4.6 - c.vx)*(c.isGrounded ? 0.3 : 0.09);
	}
	if(newJump && c.isGrounded)
	{
		c.vy = -7;
		c.isGrounded = false;
		c.flung = 0;
		jumpSound.play();
	}
	else if(!isJump && c.vy < -3 && c.flung == 0) // a short tap is a small hop
	{
		c.vy = -3;
	}
	c.vy = min(8, c.vy + MOON_GRAVITY - useJetpack(isJump, -c.vy));
	
	var walls = getSpaceWalls();
	c.x += c.vx;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 15 > w.x && c.x - 15 < w.x + w.w && c.y - 4 > w.y && c.y - 70 < w.y + w.h)
		{
			c.x = c.x < w.x + w.w/2 ? w.x - 15 : w.x + w.w + 15;
			c.vx = 0;
		}
	}
	c.x = c.side ? constrain(c.x, SIDES[c.side.number].x, SIDES[c.side.number].x + SIDES[c.side.number].w) : max(-280, c.x);
	var old_y = c.y;
	c.y += c.vy;
	c.isGrounded = false;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 13 > w.x && c.x - 13 < w.x + w.w)
		{
			if(c.vy >= 0 && old_y <= w.y + 5 && c.y >= w.y)
			{
				if(c.vy > 5)
				{
					addSpaceDust(c.x, w.y, [200,200,215]);
				}
				c.y = w.y;
				c.vy = 0;
				c.flung = 0;
				c.isGrounded = true;
			}
			else if(c.vy < 0 && old_y - 72 >= w.y + w.h - 4 && c.y - 72 < w.y + w.h)
			{
				c.y = w.y + w.h + 72;
				c.vy = 0;
			}
		}
	}
	if(c.y > MOON_Y + 330)
	{
		loseInSpace("Lost in space!");
	}
}

function findNearestPlanet()
{
	var best = 0;
	var bestAway = 99999;
	for(var i=0; i<PLANETS.length; i++)
	{
		var away = dist(space.x, space.y, PLANETS[i].x, PLANETS[i].y) - PLANETS[i].r;
		if(away < bestAway)
		{
			best = i;
			bestAway = away;
		}
	}
	return best;
}

function walkOnPlanets(go, newJump, isJump)
{
	var c = space;
	var near = c.isGrounded && c.on >= 0 ? c.on : findNearestPlanet();
	if(near != c.on)
	{
		c.jetLock = c.on >= 0; // let go of Jump first, or the jetpack would push away from the new planet
		c.on = near;
	}
	var p = PLANETS[near];
	var up = getSpaceUp();
	var side = {x:-up.y, y:up.x}; // right always walks clockwise
	if(c.isGrounded)
	{
		var angle = atan2(up.y, up.x) + go*4.3/p.r;
		up = {x:cos(angle), y:sin(angle)};
		side = {x:-up.y, y:up.x};
		c.x = p.x + up.x*p.r;
		c.y = p.y + up.y*p.r;
		c.vx = 0;
		c.vy = 0;
		if(newJump)
		{
			c.isGrounded = false;
			c.flung = 0;
			c.vx = up.x*7 + side.x*go*3;
			c.vy = up.y*7 + side.y*go*3;
			jumpSound.play();
		}
	}
	if(!c.isGrounded)
	{
		var speedUp = c.vx*up.x + c.vy*up.y;
		var speedSide = c.vx*side.x + c.vy*side.y;
		if(!isJump && speedUp > 3.6 && c.flung == 0 && dist(c.x, c.y, p.x, p.y) - p.r < 60)
		{
			speedUp = 3.6;
		}
		speedUp = max(-7, speedUp - MOON_GRAVITY + useJetpack(isJump, speedUp));
		speedSide = constrain(speedSide + (c.lock == 0 ? go*0.14 : 0), -5, 5)*0.995;
		c.vx = up.x*speedUp + side.x*speedSide;
		c.vy = up.y*speedUp + side.y*speedSide;
		var hole = dist(c.x, c.y, BLACK_HOLE.x, BLACK_HOLE.y);
		if(hole < 200) // the black hole pulls
		{
			c.vx += (BLACK_HOLE.x - c.x)/hole*0.16;
			c.vy += (BLACK_HOLE.y - c.y)/hole*0.16;
			if(hole < 42)
			{
				loseInSpace("Into the black hole!");
				return;
			}
		}
		c.x += c.vx;
		c.y += c.vy;
		for(var i=0; i<PLANETS.length; i++)
		{
			var q = PLANETS[i];
			var away = dist(c.x, c.y, q.x, q.y);
			if(away <= q.r)
			{
				c.on = i;
				c.x = q.x + (c.x - q.x)/away*q.r;
				c.y = q.y + (c.y - q.y)/away*q.r;
				c.isGrounded = true;
				c.flung = 0;
			}
		}
	}
	if(c.x < PLANETS_FROM + 20)
	{
		c.x = PLANETS_FROM + 20;
		c.vx = abs(c.vx);
	}
	if(c.x > STATION_FROM - 12 && (!spaceProgress.parts[1] || c.y > MOON_Y)) // the light wall, or below the station
	{
		c.x = STATION_FROM - 12;
		c.vx = -abs(c.vx) - 1;
	}
	if(c.x >= STATION_FROM) // down is down again
	{
		c.on = -1;
		c.isGrounded = false;
	}
	up = getSpaceUp();
	var wanted = atan2(up.x, -up.y);
	c.tilt += atan2(sin(wanted - c.tilt), cos(wanted - c.tilt))*0.2;
	if(c.y > 1700 || c.y < 0)
	{
		loseInSpace("Lost in space!");
	}
}

function hasMoonAt(x)
{
	for(var i=0; i<space.ground.length; i++)
	{
		if(x > space.ground[i].x && x < space.ground[i].x + space.ground[i].w)
		{
			return true;
		}
	}
	return false;
}

function driveBuggy(newJump, isJump)
{
	var c = space;
	var b = c.buggy;
	c.facing = 1;
	b.x += 6.6;
	if(newJump && b.up == 0)
	{
		b.vup = 7;
		b.up = 0.1;
		jumpSound.play();
	}
	if(b.up > 0)
	{
		if(!isJump && b.vup > 3.4)
		{
			b.vup = 3.4;
		}
		b.vup -= 0.26;
		b.up += b.vup;
		if(b.up <= 0 && hasMoonAt(b.x))
		{
			b.up = 0;
			addSpaceDust(b.x - 30, MOON_Y, [200,200,215]);
			playSound('thud', 0.2);
		}
	}
	else if(b.up < 0 || !hasMoonAt(b.x)) // over a crater
	{
		b.vup -= 0.3;
		b.up += b.vup;
	}
	if(b.up == 0)
	{
		b.vup = 0;
		if(c.clock % 5 == 0)
		{
			c.pops.push({x:b.x - 50, y:MOON_Y - 6, vx:-1.5, vy:-0.7, time:12, colour:[190,190,205]});
		}
	}
	for(var i=0; i<c.boulders.length; i++)
	{
		var k = c.boulders[i];
		if(!k.isBroken && abs(k.x - b.x) < 58 && b.up < k.h - 14 && b.up > -20)
		{
			breakBoulder(k);
			hurtSpaceman(15);
		}
	}
	c.x = b.x;
	c.y = MOON_Y - 30 - b.up;
	c.vx = 6.6;
	c.vy = 0;
	c.tilt = 0;
	c.isGrounded = true;
	c.on = -1;
	isFalling = false;
	if(b.up < -170)
	{
		loseInSpace("Into the crater!");
	}
	else if(b.x > BUGGY_TO) // the ramp throws the player to the first planet
	{
		b.isRiding = false;
		b.isDone = true;
		c.x = PLANETS_FROM + 30;
		c.y = 820;
		c.vx = 5;
		c.vy = -3.5;
		c.isGrounded = false;
		c.flung = 1;
		c.jetLock = true;
		showSpaceMessage("Tiny planets! Walk all the way around them");
		playSound('boing', 0.4);
	}
}

function breakBoulder(k)
{
	k.isBroken = true;
	addSpaceDust(k.x, MOON_Y - k.h/2, [170,170,190]);
	playSound('stone', 0.35);
}

// ------------------------------
// The blaster
// ------------------------------
function getSpaceGoals() // everything that can be shot
{
	var c = space;
	var goals = [];
	for(var i=0; i<c.aliens.length; i++)
	{
		if(c.aliens[i].out == 0 && !spaceProgress.shipBeaten)
		{
			var a = getAlienBody(c.aliens[i]);
			goals.push({kind:'alien', thing:c.aliens[i], x:a.x, y:a.y, r:30});
		}
	}
	for(var i=0; i<c.saucers.length; i++)
	{
		if(c.saucers[i].out == 0)
		{
			goals.push({kind:'saucer', thing:c.saucers[i], x:c.saucers[i].x, y:c.saucers[i].y, r:36});
		}
	}
	for(var i=0; i<c.asteroids.length; i++)
	{
		if(c.asteroids[i].out == 0)
		{
			goals.push({kind:'asteroid', thing:c.asteroids[i], x:c.asteroids[i].x, y:c.asteroids[i].y, r:32});
		}
	}
	for(var i=0; i<c.turrets.length; i++)
	{
		if(c.turrets[i].out == 0)
		{
			goals.push({kind:'turret', thing:c.turrets[i], x:c.turrets[i].x, y:c.turrets[i].y + 24, r:32});
		}
	}
	for(var i=0; i<c.targets.length; i++)
	{
		if(!c.targets[i].isHit && c.doors[c.targets[i].door].open == 0)
		{
			goals.push({kind:'target', thing:c.targets[i], x:c.targets[i].x, y:c.targets[i].y, r:30});
		}
	}
	if(c.buggy.isRiding)
	{
		for(var i=0; i<c.boulders.length; i++)
		{
			if(!c.boulders[i].isBroken)
			{
				goals.push({kind:'boulder', thing:c.boulders[i], x:c.boulders[i].x, y:MOON_Y - c.boulders[i].h/2, r:c.boulders[i].h/2 + 8});
			}
		}
	}
	if(isFightingShip())
	{
		goals.push({kind:'ship', thing:c.ship, x:c.ship.x, y:c.ship.y + 12, r:84});
	}
	return goals;
}

function findSpaceAngle() // without aiming, the blaster looks for something in front
{
	var c = space;
	var body = getSpaceBody();
	var goals = getSpaceGoals();
	var best = null;
	var bestAway = 560;
	for(var i=0; i<goals.length; i++)
	{
		var away = dist(goals[i].x, goals[i].y, body.x, body.y);
		if(goals[i].kind != 'ship' && !isAmongPlanets() && (goals[i].x - c.x)*c.facing < -10)
		{
			away += 400;
		}
		if(away < bestAway)
		{
			best = goals[i];
			bestAway = away;
		}
	}
	if(best)
	{
		return atan2(best.y - body.y, best.x - body.x);
	}
	return c.tilt + (c.facing > 0 ? 0 : PI);
}

function fireBlaster(angle) // the S key, the mouse or the Laser stick
{
	var c = space;
	if(!spaceProgress.hasBlaster || c.reload > 0 || c.dead > 0 || c.launch > 0 || isFlying || gameState != 'playing')
	{
		return;
	}
	if(angle === undefined)
	{
		angle = findSpaceAngle();
	}
	else if(!isAmongPlanets() && abs(cos(angle)) > 0.2 && !c.buggy.isRiding)
	{
		c.facing = cos(angle) < 0 ? -1 : 1;
	}
	var body = getSpaceBody();
	c.reload = 12;
	c.angle = angle;
	c.shots.push({x:body.x + 26*cos(angle), y:body.y + 26*sin(angle), vx:14*cos(angle) + (c.buggy.isRiding ? 6.6 : 0), vy:14*sin(angle), time:0});
	playSound('zap', 0.22);
}

function updateBlaster()
{
	var c = space;
	pointAtMouse(gameChar_x, gameChar_y - 36);
	c.reload = max(0, c.reload - 1);
	if(aim.isOn)
	{
		fireBlaster(atan2(aim.y, aim.x)); // keeps shooting while aiming
	}
	else if(keyIsDown(83))
	{
		fireBlaster();
	}
	for(var i=c.shots.length-1; i>=0; i--)
	{
		var s = c.shots[i];
		s.x += s.vx;
		s.y += s.vy;
		s.time += 1;
		var goals = getSpaceGoals();
		var isGone = s.time > 48;
		for(var j=0; j<goals.length && !isGone; j++)
		{
			if(dist(s.x, s.y, goals[j].x, goals[j].y) < goals[j].r)
			{
				isGone = true;
				hitSpaceThing(goals[j]);
			}
		}
		if(isGone)
		{
			c.shots.splice(i, 1);
		}
	}
}

function hitSpaceThing(g)
{
	var c = space;
	if(g.kind == 'target')
	{
		g.thing.isHit = true;
		addSpaceDust(g.x, g.y, [120,255,160]);
		playSound('lever', 0.4);
	}
	else if(g.kind == 'boulder')
	{
		breakBoulder(g.thing);
	}
	else if(g.kind == 'turret')
	{
		g.thing.lives -= 1;
		playSound('clang', 0.2);
		if(g.thing.lives <= 0)
		{
			g.thing.out = 1;
			addSpaceDust(g.x, g.y, [255,170,80]);
			playSound('boom', 0.25);
		}
	}
	else if(g.kind == 'ship')
	{
		hitMothership();
	}
	else
	{
		g.thing.out = 1;
		addSpaceDust(g.x, g.y, g.kind == 'alien' ? [130,255,130] : [255,170,80]);
		playSound('pop', 0.4);
	}
}

// ------------------------------
// The things that move
// ------------------------------
function updateSpaceWorld()
{
	var c = space;
	var body = getSpaceBody();
	c.safe = max(0, c.safe - 1);
	c.message = max(0, c.message - 1);
	if(c.side)
	{
		updateSide();
		return;
	}
	for(var i=0; i<c.checkpoints.length; i++)
	{
		var k = c.checkpoints[i];
		var isHere = k.on === undefined ? c.x >= k.x && c.x < k.x + 500 && abs(c.y - k.y) < 5 && c.on < 0 : c.on == k.on;
		if(isHere && c.isGrounded && !c.buggy.isRiding && !isFlying && (!checkpoint.isReached || checkpoint.x_pos < k.x))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = k.x;
			c.energy = 100;
			playSound('heal', 0.3);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		var k = collectables[i];
		if(!k.isFound && dist(body.x, body.y, k.x_pos, k.y_pos) < (c.buggy.isRiding ? 74 : 54))
		{
			k.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!spaceProgress.hasPack && c.x > 484 && !isFlying) // nobody can jump over it and miss it
	{
		spaceProgress.hasPack = true;
		showSpaceMessage("A jetpack! Hold Jump in the air to fly");
		levelcompleteSound.play();
	}
	if(!spaceProgress.hasBlaster && c.x > 1294 && !isFlying)
	{
		spaceProgress.hasBlaster = true;
		showSpaceMessage("A laser blaster! Aim with the mouse, the keys or the stick");
		levelcompleteSound.play();
	}
	for(var i=0; i<3; i++)
	{
		if(!spaceProgress.parts[i] && dist(body.x, body.y, PARTS[i].x, PARTS[i].y) < 62)
		{
			spaceProgress.parts[i] = true;
			showSpaceMessage(["The rocket's nose! 2 parts to go", "The rocket's engine!", "The rocket's fuel!"][i]);
			addSpaceDust(PARTS[i].x, PARTS[i].y, [255,230,120]);
			levelcompleteSound.play();
		}
	}
	if(!c.buggy.isDone && !c.buggy.isRiding && !isFlying && c.x > BUGGY_FROM + 20 && c.x < BUGGY_FROM + 60) // nobody jumps over the buggy
	{
		c.x = BUGGY_FROM + 20;
		c.vx = 0;
	}
	if(!c.buggy.isDone && !c.buggy.isRiding && !isFlying && abs(c.x - BUGGY_FROM) < 30 && c.isGrounded)
	{
		c.buggy.isRiding = true;
		c.buggy.x = c.x;
		showSpaceMessage("Moon buggy! Jump the craters, jump or shoot the rocks");
		playSound('ignite', 0.4);
	}
	updateAliens(body);
	updateSaucers(body);
	updateAsteroids(body);
	updateSpaceMeteors(body);
	updateStation(body);
	updateMothership(body);
	updateSpaceBolts(body);
	if(c.energy <= 0)
	{
		loseInSpace("Out of energy!");
	}
	if(!c.hasConsole && spaceProgress.shipBeaten && c.x > 14985) // an old game console, level 9 is next
	{
		c.hasConsole = true;
		showSpaceMessage("A game console? It says: LET ME OUT!");
		playSound('portal', 0.35);
	}
	if(c.x > flagpole.x_pos - 40 && c.dead == 0 && (isFlying || spaceProgress.shipBeaten))
	{
		c.launch = 1;
		c.message = 0;
		c.shots = [];
		playSound('liftoff', 0.5);
	}
}

function updateLaunch() // the parts fly into the rocket, then it goes home
{
	space.launch += 1;
	space.message = max(0, space.message - 1);
	if(space.launch > 330)
	{
		flagpole.isReached = true;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function getAlienBody(a) // the middle of an alien, on the ground or on a planet
{
	var hop = max(0, sin(a.hop*0.07))*16;
	if(a.on === undefined)
	{
		return {x:a.x, y:a.y - 22 - hop, turn:0};
	}
	var p = PLANETS[a.on];
	return {x:p.x + (p.r + 22 + hop)*cos(a.angle), y:p.y + (p.r + 22 + hop)*sin(a.angle), turn:a.angle + HALF_PI};
}

function updateAliens(body)
{
	var c = space;
	var up = getSpaceUp();
	for(var i=c.aliens.length-1; i>=0; i--)
	{
		var a = c.aliens[i];
		if(spaceProgress.shipBeaten)
		{
			a.hop += 1.6; // they dance
			continue;
		}
		if(a.out > 0)
		{
			a.out += 1;
			continue;
		}
		a.hop += 1;
		if(a.on === undefined)
		{
			a.x += a.dir*1;
			a.dir = a.x > a.to ? -1 : (a.x < a.from ? 1 : a.dir);
		}
		else
		{
			a.angle += a.dir*0.9/PLANETS[a.on].r;
		}
		var b = getAlienBody(a);
		var above = (c.x - b.x)*up.x + (c.y - b.y)*up.y; // the feet over the alien
		var falling = c.vx*up.x + c.vy*up.y < 0;
		if(isFlying || dist(body.x, body.y, b.x, b.y) > 56)
		{
			continue;
		}
		if(!c.isGrounded && falling && above > 2) // jump on them
		{
			a.out = 1;
			c.vx += up.x*(5 - (c.vx*up.x + c.vy*up.y));
			c.vy = up.y == -1 ? -5 : c.vy + up.y*6;
			c.flung = 1;
			addSpaceDust(b.x, b.y, [130,255,130]);
			playSound('pop', 0.4);
		}
		else if(dist(body.x, body.y, b.x, b.y) < 44 && hurtSpaceman(10))
		{
			pushSpaceman(b.x, b.y);
		}
	}
}

function pushSpaceman(from_x, from_y)
{
	var c = space;
	if(c.buggy.isRiding)
	{
		return;
	}
	var up = getSpaceUp();
	var side = {x:-up.y, y:up.x};
	var way = (c.x - from_x)*side.x + (c.y - from_y)*side.y < 0 ? -1 : 1;
	c.vx = side.x*way*4.5 + up.x*3;
	c.vy = side.y*way*4.5 + up.y*3;
	c.x += up.x*2;
	c.y += up.y*2;
	c.flung = 1;
	c.lock = 14;
	c.isGrounded = false;
}

function updateSaucers(body) // small ones, they fly near the player and shoot slowly
{
	var c = space;
	for(var i=0; i<c.saucers.length; i++)
	{
		var s = c.saucers[i];
		if(s.out > 0 || spaceProgress.shipBeaten)
		{
			s.out += 1;
			continue;
		}
		if(c.buggy.isRiding && c.x > s.home - 330 && c.x < s.home + 700)
		{
			s.x += (c.x + 360 - s.x)*0.05; // races ahead of the buggy
		}
		else
		{
			s.x += (s.home + 110*sin(c.clock*0.014 + i) - s.x)*0.04;
		}
		var away = dist(body.x, body.y, s.x, s.y);
		s.wait -= away < 520 ? 1 : 0;
		if(s.wait <= 0 && !isFlying)
		{
			s.wait = 170;
			var speed = c.buggy.isRiding ? 4.4 : 3.2;
			c.bolts.push({x:s.x, y:s.y + 14, vx:(body.x - s.x)/away*speed + (c.buggy.isRiding ? 6.6 : 0), vy:(body.y - s.y)/away*speed, time:0});
			playSound('laser', 0.15);
		}
		if(away < 48 && hurtSpaceman(10))
		{
			pushSpaceman(s.x, s.y);
		}
	}
}

function updateAsteroids(body)
{
	for(var i=0; i<space.asteroids.length; i++)
	{
		var a = space.asteroids[i];
		a.time += 1;
		a.x += a.vx;
		a.y += a.vy;
		if(a.time > 420)
		{
			a.time = 0;
			a.x = a.from_x;
			a.y = a.from_y;
			a.out = 0;
		}
		if(a.out == 0 && dist(body.x, body.y, a.x, a.y) < 46 && hurtSpaceman(10))
		{
			a.out = 1;
			addSpaceDust(a.x, a.y, [190,170,150]);
			pushSpaceman(a.x, a.y);
		}
	}
}

function updateSpaceMeteors(body) // on the moon, a shadow shows where they land
{
	var c = space;
	if(c.x > 1420 && c.x < 1880 && c.clock % 110 == 0 && !isFlying)
	{
		c.meteors.push({x:constrain(c.x + random(-60, 170), 1180, 1880), time:0});
	}
	for(var i=c.meteors.length-1; i>=0; i--)
	{
		var m = c.meteors[i];
		m.time += 1;
		if(m.time == 80)
		{
			addSpaceDust(m.x, MOON_Y - 10, [255,160,80]);
			playSound('boom', 0.25);
			if(abs(c.x - m.x) < 56 && c.y > MOON_Y - 70 && hurtSpaceman(15))
			{
				pushSpaceman(m.x, MOON_Y);
			}
		}
		if(m.time > 82)
		{
			c.meteors.splice(i, 1);
		}
	}
}

function getLaserState(l) // 0 is off, 1 is the warning, 2 is on
{
	var u = (space.clock + l.off) % 220;
	return u < 105 ? 0 : (u < 135 ? 1 : 2);
}

function updateStation(body)
{
	var c = space;
	for(var i=0; i<c.lasers.length; i++)
	{
		var l = c.lasers[i];
		if(getLaserState(l) == 2 && abs(c.x - l.x) < 20 && c.y > STATION_TOP && hurtSpaceman(15))
		{
			c.vx = c.x < l.x ? -5 : 5;
			c.lock = 14;
			playSound('laser', 0.3);
		}
	}
	for(var i=0; i<c.doors.length; i++)
	{
		var isReady = true;
		for(var j=0; j<c.targets.length; j++)
		{
			isReady = isReady && (c.targets[j].door != i || c.targets[j].isHit);
		}
		if(isReady && c.doors[i].open < 1)
		{
			if(c.doors[i].open == 0)
			{
				playSound('door', 0.4);
			}
			c.doors[i].open = min(1, c.doors[i].open + 0.025);
		}
	}
	for(var i=0; i<c.turrets.length; i++)
	{
		var t = c.turrets[i];
		var away = dist(body.x, body.y, t.x, t.y + 24);
		if(t.out == 0 && away < 430 && !isFlying)
		{
			t.wait -= 1;
			if(t.wait <= 0)
			{
				t.wait = 150;
				c.bolts.push({x:t.x, y:t.y + 40, vx:(body.x - t.x)/away*3.6, vy:(body.y - t.y - 24)/away*3.6, time:0});
				playSound('laser', 0.2);
			}
		}
	}
}

function updateSpaceBolts(body)
{
	var c = space;
	for(var i=c.bolts.length-1; i>=0; i--)
	{
		var b = c.bolts[i];
		b.time += 1;
		b.x += b.vx;
		b.y += b.vy;
		var isGone = b.time > 230;
		for(var j=0; j<PLANETS.length; j++) // a planet is a good place to hide
		{
			isGone = isGone || dist(b.x, b.y, PLANETS[j].x, PLANETS[j].y) < PLANETS[j].r - 6;
		}
		if(b.isBomb)
		{
			b.vy += 0.09;
			if(b.y > MOON_Y - 8)
			{
				isGone = true;
				addSpaceDust(b.x, MOON_Y - 10, [255,150,70]);
				playSound('boom', 0.2);
				if(dist(body.x, body.y, b.x, MOON_Y) < 78 && hurtSpaceman(15))
				{
					pushSpaceman(b.x, MOON_Y);
				}
			}
		}
		if(!isGone && dist(body.x, body.y, b.x, b.y) < 36 && hurtSpaceman(b.isBomb ? 15 : 10))
		{
			isGone = true;
		}
		if(isGone)
		{
			c.bolts.splice(i, 1);
		}
	}
	for(var i=c.capsules.length-1; i>=0; i--) // energy that floats down
	{
		var k = c.capsules[i];
		k.y = min(MOON_Y - 24, k.y + 1.6);
		if(dist(body.x, body.y, k.x, k.y) < 56)
		{
			c.energy = min(100, c.energy + 40);
			c.hits.push({x:c.x, y:c.y - 90, time:0, words:"+40", isGood:true});
			playSound('heal', 0.4);
			c.capsules.splice(i, 1);
		}
	}
}

// ------------------------------
// The mothership
// ------------------------------
function getShipPhase()
{
	var t = space.ship.time;
	return t < 230 ? 'bombs' : (t < 290 ? 'aim' : (t < 410 ? 'beam' : (t < 450 ? 'drop' : 'hot')));
}

function updateMothership(body)
{
	var c = space;
	var b = c.ship;
	if(b.gone > 0)
	{
		b.gone += 1;
		if(b.gone < 120)
		{
			b.x += 0.8;
			b.y += b.gone*0.035;
			if(b.gone % 12 == 0)
			{
				addSpaceDust(b.x + random(-110, 110), b.y + random(-50, 50), [255,170,80]);
				playSound('boom', 0.25);
			}
		}
		return;
	}
	if(!b.isAwake)
	{
		if(c.x > SHIP_LEFT + 60 && c.x < SHIP_RIGHT && !isFlying)
		{
			b.isAwake = true;
			b.time = -80;
			showSpaceMessage("The mothership! Shoot it, and watch out for the beam");
			playSound('alarm', 0.4);
		}
		return;
	}
	b.time += 1;
	b.hurt = max(0, b.hurt - 1);
	var phase = getShipPhase();
	var middle = (SHIP_LEFT + SHIP_RIGHT)/2;
	var wanted_y = phase == 'hot' ? 800 : 715;
	b.y += (wanted_y - b.y)*0.05;
	if(phase == 'bombs')
	{
		b.x += (middle + 430*sin(c.clock*0.017) - b.x)*0.06;
		if(b.time > 0 && b.time % 58 == 0)
		{
			c.bolts.push({x:b.x, y:b.y + 60, vx:0, vy:0.5, time:0, isBomb:true});
			playSound('swoosh', 0.25);
		}
	}
	else if(phase == 'aim')
	{
		b.x += constrain(c.x - b.x, -5, 5);
		if(b.time == 232)
		{
			playSound('ufo', 0.4);
		}
	}
	else if(phase == 'beam')
	{
		if(abs(c.x - b.x) < 84 && c.y > b.y + 40 && !isFlying) // pulls the player up
		{
			c.vy -= 0.36;
			c.vx += (b.x - c.x)*0.004;
			c.isGrounded = false;
			c.flung = 1;
			if(c.y < b.y + 150)
			{
				hurtSpaceman(20);
				c.vx = c.x < b.x ? -7 : 7;
				c.vy = 2;
				c.lock = 30;
				b.time = 410;
			}
		}
	}
	else if(phase == 'drop')
	{
		if(b.time == 420 && countShipAliens() < 3)
		{
			c.aliens.push({x:constrain(b.x - 130, SHIP_LEFT + 40, SHIP_RIGHT - 40), y:MOON_Y, from:SHIP_LEFT + 40, to:SHIP_RIGHT - 40, dir:-1, out:0, hop:0, isShip:true});
			addSpaceDust(b.x - 130, MOON_Y - 30, [130,255,130]);
			playSound('squeak', 0.3);
		}
		if(b.time == 440 && c.energy <= 60 && c.capsules.length == 0)
		{
			c.capsules.push({x:constrain(b.x + 160, SHIP_LEFT + 60, SHIP_RIGHT - 60), y:b.y});
		}
	}
	else if(b.time == 452)
	{
		showSpaceMessage("It's too hot! Shoot it now, every hit counts more");
		playSound('sizzle', 0.4);
	}
	if(b.time > 690)
	{
		b.time = 0;
	}
	if(abs(c.x - b.x) < 120 && body.y < b.y + 62 && body.y > b.y - 60 && hurtSpaceman(15))
	{
		c.vx = c.x < b.x ? -6 : 6;
		c.vy = 3;
		c.lock = 14;
	}
}

function countShipAliens()
{
	return space.aliens.filter(function(a){ return a.isShip && a.out == 0; }).length;
}

function hitMothership()
{
	var b = space.ship;
	if(b.time < 0)
	{
		return;
	}
	b.lives -= getShipPhase() == 'hot' ? 3 : 1;
	b.hurt = 6;
	playSound('clang', 0.12);
	if(b.lives <= 0)
	{
		b.gone = 1;
		spaceProgress.shipBeaten = true;
		space.bolts = [];
		showSpaceMessage("You did it! Now the rocket is free");
		playSound('powerdown', 0.4);
		levelcompleteSound.play();
	}
}

// ------------------------------
// Getting hurt
// ------------------------------
function hurtSpaceman(amount)
{
	var c = space;
	if(c.safe > 0 || isFlying || c.dead > 0)
	{
		return false;
	}
	c.energy = max(0, c.energy - amount);
	c.safe = 90;
	c.hits.push({x:c.x, y:c.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function loseInSpace(why)
{
	if(space.dead > 0 || isFlying)
	{
		return;
	}
	space.dead = 1;
	space.why = why;
	space.isJetting = false;
	fallSound.play();
}

function updateSpaceDeath()
{
	space.dead += 1;
	if(space.dead > 75)
	{
		lives -= 1;
		if(lives > 0)
		{
			startGame();
		}
		else
		{
			gameState = 'gameover';
		}
	}
}

function addSpaceDust(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		space.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function showSpaceMessage(words)
{
	space.words = words;
	space.message = 200;
}

// ------------------------------
// Drawing space
// ------------------------------
function drawSpaceWorld()
{
	if(space.side)
	{
		drawSideWorld();
		return;
	}
	drawSpaceBack();
	push();
	translate(scrollPos, -space.camera_y);
	drawPlanets();
	drawSpaceStation();
	drawMoonGround();
	drawHolograms();
	drawPortals();
	drawFriendsWaving();
	drawSpaceThings();
	drawSpaceLamps();
	if(!space.hasConsole && spaceProgress.shipBeaten && isInView(15000, 60))
	{
		drawGlow(15000, MOON_Y - 40, 60, 255, 90, 200, 0.8);
		fill(200,204,226);
		rect(14984, MOON_Y - 66 + 3*sin(frameCount*0.07), 32, 50, 4);
		fill(frameCount % 30 < 15 ? color(110,255,160) : color(40,110,80));
		rect(14989, MOON_Y - 61 + 3*sin(frameCount*0.07), 22, 18);
		fill(232,60,74);
		ellipse(15009, MOON_Y - 30 + 3*sin(frameCount*0.07), 7, 7);
	}
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	drawRocket();
	drawAliens();
	drawMothership();
	drawSpaceShots();
	drawBuggy();
	if(space.launch == 0)
	{
		drawSpaceman();
	}
	drawSpacePuffs();
	drawSpaceHints();
	pop();
	drawWarp();
	if(space.dead > 0)
	{
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(34);
		stroke(10,10,40);
		strokeWeight(5);
		fill(255,150,130);
		text(space.why, width/2, 260);
		pop();
	}
}

function drawSpaceBack()
{
	background(10,8,34);
	drawGlow(300 + scrollPos*0.02 % 200, 180, 420, 90, 40, 150, 0.45); // soft clouds of colour
	drawGlow(820 + scrollPos*0.015 % 200, 420, 460, 20, 90, 150, 0.4);
	noStroke();
	for(var i=0; i<130; i++) // stars at three distances
	{
		var far = 1 + i % 3;
		var x = ((i*197 + scrollPos*0.03*far) % 1064 + 1064) % 1064 - 20;
		var y = ((i*113 - space.camera_y*0.03*far) % 596 + 596) % 596 - 10;
		fill(255, 255, 220 + i % 36, 120 + 110*sin(frameCount*0.03 + i));
		ellipse(x, y, far, far);
	}
	drawSpaceSky();
	// the earth gets bigger near the end
	var near = constrain(space.x/15000, 0, 1);
	var size = 90 + 110*near;
	var ex = 830 - 40*near;
	var ey = 190;
	drawGlow(ex, ey, size*0.95, 90, 170, 255, 0.45);
	fill(50,120,220);
	ellipse(ex, ey, size, size);
	fill(80,180,100);
	ellipse(ex - size*0.18, ey - size*0.14, size*0.36, size*0.28);
	ellipse(ex - size*0.08, ey + size*0.2, size*0.22, size*0.3);
	ellipse(ex + size*0.24, ey - size*0.02, size*0.26, size*0.36);
	fill(255,255,255,150);
	ellipse(ex, ey - size*0.3, size*0.5, size*0.08);
	ellipse(ex + size*0.1, ey + size*0.1, size*0.5, size*0.06);
	ellipse(ex - size*0.12, ey + size*0.36, size*0.36, size*0.07);
	var s = (frameCount*7) % 1900; // a shooting star
	if(s < 500)
	{
		stroke(255,255,255,200 - s*0.4);
		strokeWeight(2);
		line(200 + s, 60 + s*0.35, 160 + s, 46 + s*0.35);
		noStroke();
	}
	if(space.x < PLANETS_FROM + 500 || space.x > STATION_TO - 600) // hills of the moon, far away
	{
		for(var k=0; k<2; k++)
		{
			fill(k == 0 ? color(52,50,86) : color(74,72,108));
			beginShape();
			vertex(0, height);
			for(var x=0; x<=width+32; x+=32)
			{
				var w = x - scrollPos*(0.12 + k*0.12);
				vertex(x, 340 + k*44 + 30*sin(w*0.006 + k*2) + 16*sin(w*0.017 + k) + (600 - space.camera_y)*0.3);
			}
			vertex(width + 32, height);
			endShape(CLOSE);
		}
	}
}

function drawMoonGround()
{
	noStroke();
	for(var i=0; i<space.ground.length; i++)
	{
		var g = space.ground[i];
		if(g.isStation || g.isSide || g.x > -scrollPos + width + 50 || g.x + g.w < -scrollPos - 50)
		{
			continue;
		}
		fill(124,124,146);
		rect(g.x, MOON_Y, g.w, 600);
		fill(196,196,212);
		rect(g.x, MOON_Y, g.w, 16);
		fill(160,160,180);
		rect(g.x, MOON_Y + 16, g.w, 10);
		var from = max(g.x, floor((-scrollPos - 80)/150)*150);
		for(var x = ceil(from/150)*150; x < min(g.x + g.w - 50, -scrollPos + width + 80); x += 150)
		{
			var k = abs(floor(x/150)*37) % 5;
			if(x < g.x + 50)
			{
				continue;
			}
			fill(100,100,122); // small craters
			ellipse(x + 10, MOON_Y + 62 + k*18, 62 + k*8, 22 + k*2);
			fill(142,142,164);
			ellipse(x + 12, MOON_Y + 66 + k*18, 52 + k*8, 15 + k*2);
		}
	}
	for(var i=0; i<space.rocks.length; i++)
	{
		var r = space.rocks[i];
		if(isInView(r.x + r.w/2, r.w))
		{
			fill(108,106,132);
			quad(r.x, r.y + 14, r.x + r.w, r.y + 14, r.x + r.w + 16, r.y + r.h, r.x - 16, r.y + r.h);
			fill(196,196,212);
			rect(r.x, r.y, r.w, 18, 8);
			fill(88,86,112);
			ellipse(r.x + r.w*0.3, r.y + 60, 30, 18);
			ellipse(r.x + r.w*0.7, r.y + 120, 38, 22);
		}
	}
	if(isInView(6880, 200)) // the ramp
	{
		fill(150,150,176);
		triangle(6760, MOON_Y, 6950, MOON_Y - 90, 6950, MOON_Y);
		fill(255,200,60);
		for(var i=0; i<3; i++)
		{
			quad(6810 + i*44, MOON_Y - 24 - i*21, 6826 + i*44, MOON_Y - 31 - i*21, 6826 + i*44, MOON_Y - 18 - i*21, 6810 + i*44, MOON_Y - 11 - i*21);
		}
	}
}

function drawPlanets()
{
	noStroke();
	for(var i=0; i<PLANETS.length; i++)
	{
		var p = PLANETS[i];
		if(!isInView(p.x, p.r*2))
		{
			continue;
		}
		var c = p.c;
		drawGlow(p.x, p.y, p.r*1.5, c[0], c[1], c[2], 0.35);
		if(p.hasRing)
		{
			noFill();
			stroke(255,226,160,130);
			strokeWeight(16);
			arc(p.x, p.y, p.r*3.1, p.r*0.7, PI, TWO_PI);
			noStroke();
		}
		fill(c[0], c[1], c[2]);
		ellipse(p.x, p.y, p.r*2, p.r*2);
		fill(c[0]*0.8, c[1]*0.8, c[2]*0.8);
		arc(p.x, p.y, p.r*2, p.r*2, -0.5, PI - 0.5, CHORD); // the dark side
		fill(c[0]*0.68, c[1]*0.68, c[2]*0.68);
		for(var j=0; j<5; j++)
		{
			var a = j*1.9 + i;
			var far = p.r*(0.3 + 0.12*(j % 4));
			ellipse(p.x + far*cos(a), p.y + far*sin(a), p.r*0.24, p.r*0.18);
		}
		for(var j=0; j<18; j++) // little plants all the way around
		{
			var a = j*TWO_PI/18 + i;
			push();
			translate(p.x + p.r*cos(a), p.y + p.r*sin(a));
			rotate(a + HALF_PI);
			fill(min(255, c[0] + 40), min(255, c[1] + 40), min(255, c[2] + 40));
			if(j % 3 == 0)
			{
				rect(-1.5, -14, 3, 16);
				ellipse(0, -16, 9, 9);
			}
			else
			{
				triangle(-5, 2, 5, 2, 3*sin(frameCount*0.04 + j), -9);
			}
			pop();
		}
		if(p.hasRing)
		{
			noFill();
			stroke(255,226,160,170);
			strokeWeight(16);
			arc(p.x, p.y, p.r*3.1, p.r*0.7, 0, PI);
			noStroke();
		}
	}
	if(isInView(BLACK_HOLE.x, 220))
	{
		push();
		translate(BLACK_HOLE.x, BLACK_HOLE.y);
		drawGlow(0, 0, 200, 150, 70, 255, 0.45);
		noFill();
		for(var i=0; i<5; i++)
		{
			stroke(190 - i*20, 110 + i*14, 255, 190 - i*30);
			strokeWeight(5 - i*0.6);
			var a = frameCount*(0.07 - i*0.008) + i;
			arc(0, 0, 90 + i*52, 90 + i*52, a, a + 3.6);
		}
		noStroke();
		fill(4,2,14);
		ellipse(0, 0, 78, 78);
		pop();
	}
}

function drawSpaceStation()
{
	if(-scrollPos > STATION_TO + 100 || -scrollPos + width < STATION_FROM - 100)
	{
		return;
	}
	noStroke();
	fill(38,42,74);
	rect(STATION_FROM + 120, STATION_TOP, STATION_TO - STATION_FROM - 120, MOON_Y - STATION_TOP);
	for(var x = STATION_FROM + 180; x < STATION_TO - 160; x += 220) // big windows
	{
		if(isInView(x + 70, 100))
		{
			fill(90,100,150);
			rect(x - 6, STATION_TOP + 76, 152, 122, 26);
			fill(14,12,44);
			rect(x, STATION_TOP + 82, 140, 110, 22);
			fill(255);
			for(var i=0; i<6; i++)
			{
				ellipse(x + 14 + (i*47 + x) % 112, STATION_TOP + 96 + (i*31) % 84, 3, 3);
			}
			fill(60,66,108);
			rect(x + 168, STATION_TOP, 12, MOON_Y - STATION_TOP);
		}
	}
	for(var i=0; i<space.ground.length; i++)
	{
		var g = space.ground[i];
		if(g.isStation)
		{
			fill(92,98,140);
			rect(g.x, MOON_Y, g.w, 120, 8);
			fill(170,180,215);
			rect(g.x, MOON_Y, g.w, 14, 5);
			fill(90,240,255);
			for(var x=g.x + 40; x<g.x + g.w - 30; x+=90)
			{
				rect(x, MOON_Y + 34, 40, 7, 3);
			}
		}
	}
	fill(92,98,140);
	rect(STATION_FROM + 120, min(STATION_TOP - 90, space.camera_y - 20), STATION_TO - STATION_FROM - 120, max(90, STATION_TOP - space.camera_y + 20));
	fill(62,68,108);
	rect(STATION_FROM + 120, STATION_TOP - 14, STATION_TO - STATION_FROM - 120, 14);
}

function drawSpaceBeam(x, y, h, red, green, blue) // the light walls and the lasers
{
	fill(red, green, blue, 70 + 20*sin(frameCount*0.2));
	rect(x - 12, y, 24, h);
	fill(red, green, blue, 210);
	rect(x - 4, y, 8, h);
	fill(255,255,255,220);
	rect(x - 1.5, y, 3, h);
}

function drawSpaceThings()
{
	var c = space;
	noStroke();
	if(!spaceProgress.parts[0] && isInView(3200, 40))
	{
		drawSpaceBeam(3202, c.camera_y, MOON_Y - c.camera_y, 255, 90, 200);
	}
	if(!spaceProgress.parts[1] && isInView(STATION_FROM, 40))
	{
		drawSpaceBeam(STATION_FROM, c.camera_y, height, 255, 90, 200);
	}
	if(!spaceProgress.parts[2] && isInView(13100, 40))
	{
		drawSpaceBeam(13102, STATION_TOP, 360, 255, 90, 200);
	}
	if(isFightingShip())
	{
		drawSpaceBeam(SHIP_LEFT - 12, c.camera_y, MOON_Y - c.camera_y, 255, 90, 90);
		drawSpaceBeam(SHIP_RIGHT + 12, c.camera_y, MOON_Y - c.camera_y, 255, 90, 90);
	}
	for(var i=0; i<c.boulders.length; i++)
	{
		var k = c.boulders[i];
		if(!k.isBroken && isInView(k.x, 80))
		{
			fill(92,90,116);
			ellipse(k.x, MOON_Y - k.h*0.44, k.h*1.5, k.h*1.12);
			fill(132,130,156);
			ellipse(k.x - k.h*0.15, MOON_Y - k.h*0.6, k.h*0.8, k.h*0.5);
			fill(78,76,102);
			ellipse(k.x + k.h*0.3, MOON_Y - k.h*0.35, k.h*0.28, k.h*0.22);
		}
	}
	for(var i=0; i<c.lasers.length; i++)
	{
		var l = c.lasers[i];
		if(!isInView(l.x, 40))
		{
			continue;
		}
		var on = getLaserState(l);
		var low = hasMoonAt(l.x) ? MOON_Y : MOON_Y + 100;
		if(on == 2)
		{
			drawSpaceBeam(l.x, STATION_TOP, low - STATION_TOP, 255, 70, 60);
		}
		else if(on == 1 && frameCount % 8 < 4)
		{
			fill(255,90,80,150);
			rect(l.x - 1, STATION_TOP, 2, low - STATION_TOP);
		}
		fill(130,138,180);
		rect(l.x - 16, STATION_TOP, 32, 20, 5);
		fill(on == 0 ? color(90,230,130) : color(255,80,70));
		ellipse(l.x, STATION_TOP + 10, 10, 10);
	}
	for(var i=0; i<c.doors.length; i++)
	{
		var d = c.doors[i];
		if(d.open < 1 && isInView(d.x, 60))
		{
			var h = 360*(1 - d.open);
			fill(130,138,180);
			rect(d.x, STATION_TOP, 34, h, 5);
			fill(255,200,60);
			for(var y=20; y<h - 20; y+=50)
			{
				quad(d.x, STATION_TOP + y + 16, d.x + 34, STATION_TOP + y, d.x + 34, STATION_TOP + y + 14, d.x, STATION_TOP + y + 30);
			}
		}
	}
	for(var i=0; i<c.targets.length; i++)
	{
		var t = c.targets[i];
		if(isInView(t.x, 60))
		{
			var isOn = t.isHit || c.doors[t.door].open > 0;
			drawGlow(t.x, t.y, 52, isOn ? 90 : 255, isOn ? 255 : 80, isOn ? 140 : 80, 0.55);
			fill(210,216,240);
			ellipse(t.x, t.y, 46, 46);
			fill(isOn ? color(90,220,130) : color(230,60,70));
			ellipse(t.x, t.y, 34, 34);
			fill(255);
			ellipse(t.x, t.y, 20, 20);
			fill(isOn ? color(90,220,130) : color(230,60,70));
			ellipse(t.x, t.y, 9, 9);
		}
	}
	for(var i=0; i<c.turrets.length; i++)
	{
		var t = c.turrets[i];
		if(t.out == 0 && isInView(t.x, 60))
		{
			fill(150,156,196);
			arc(t.x, t.y, 62, 62, 0, PI);
			push();
			translate(t.x, t.y + 16);
			rotate(atan2(c.y - 40 - t.y, c.x - t.x));
			fill(84,90,130);
			rect(0, -7, 38, 14, 4);
			pop();
			fill(t.wait < 30 && frameCount % 8 < 4 ? color(255,240,120) : color(255,80,70));
			ellipse(t.x, t.y + 14, 14, 14);
		}
	}
	for(var i=0; i<c.meteors.length; i++)
	{
		var m = c.meteors[i];
		fill(30,20,50,60 + m.time*1.4);
		ellipse(m.x, MOON_Y + 6, 40 + m.time*0.8, 12);
		var y = MOON_Y - (80 - m.time)*9;
		drawGlow(m.x, y - 10, 60, 255, 140, 60, 0.7);
		fill(120,80,70);
		ellipse(m.x, y - 14, 36, 36);
	}
	for(var i=0; i<c.asteroids.length; i++)
	{
		var a = c.asteroids[i];
		if(a.out == 0 && isInView(a.x, 60))
		{
			push();
			translate(a.x, a.y);
			rotate(c.clock*0.02 + i);
			fill(140,118,104);
			ellipse(0, 0, 58, 48);
			fill(106,88,80);
			ellipse(-10, -6, 16, 12);
			ellipse(12, 8, 12, 10);
			pop();
		}
	}
	if(!spaceProgress.hasPack && isInView(520, 60))
	{
		drawGlow(520, MOON_Y - 44, 70, 255, 210, 90, 0.7);
		drawJetpack(520, MOON_Y - 44 + 4*sin(frameCount*0.06), 1.5);
	}
	if(!spaceProgress.hasBlaster && isInView(1330, 60))
	{
		drawGlow(1330, MOON_Y - 44, 70, 90, 240, 255, 0.7);
		drawSpaceGun(1330, MOON_Y - 44 + 4*sin(frameCount*0.06), 0, 1.7);
	}
	for(var i=0; i<3; i++)
	{
		if(!spaceProgress.parts[i] && isInView(PARTS[i].x, 80))
		{
			drawGlow(PARTS[i].x, PARTS[i].y, 90, 255, 230, 120, 0.75);
			drawRocketPart(i, PARTS[i].x, PARTS[i].y + (i == 1 ? 0 : 5*sin(frameCount*0.05)), 1);
		}
	}
}

function drawRocketPart(i, x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	if(i == 0) // the nose
	{
		fill(230,60,70);
		arc(0, 18, 44, 80, PI, TWO_PI);
		fill(255,140,140);
		ellipse(-7, 0, 7, 18);
	}
	else if(i == 1) // the engine
	{
		fill(120,126,160);
		quad(-14, -20, 14, -20, 25, 18, -25, 18);
		fill(255,160,60);
		ellipse(0, 18, 40, 12);
		fill(180,186,216);
		rect(-16, -26, 32, 10, 4);
	}
	else // the fuel
	{
		fill(60,200,120);
		rect(-17, -24, 34, 48, 9);
		fill(190,255,210);
		rect(-10, -16, 20, 26, 4);
		fill(30,120,70);
		triangle(3, -14, -7, 0, 0, 0);
		triangle(-2, 8, 7, -5, 0, -5);
		fill(220,226,244);
		rect(-8, -30, 16, 8, 3);
	}
	pop();
}

function drawJetpack(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(210,216,236);
	rect(-10, -13, 9, 24, 4);
	rect(1, -13, 9, 24, 4);
	fill(255,140,40);
	rect(-10, -5, 9, 5);
	rect(1, -5, 9, 5);
	fill(90,96,130);
	triangle(-10, 11, -1, 11, -5.5, 5);
	triangle(1, 11, 10, 11, 5.5, 5);
	pop();
}

function drawSpaceGun(x, y, angle, size)
{
	push();
	translate(x, y);
	rotate(angle);
	scale(size, cos(angle) < 0 ? -size : size);
	noStroke();
	fill(226,232,250);
	rect(-4, -5, 24, 9, 4);
	fill(90,240,255);
	rect(17, -3, 9, 5, 2);
	ellipse(3, -1, 6, 6);
	fill(96,102,140);
	rect(-2, 2, 7, 10, 2);
	pop();
}

function drawSpaceman()
{
	var c = space;
	if(c.dead == 0 && c.safe > 0 && c.safe % 10 < 4) // blinks after a hit.
	{
		return;
	}
	push();
	translate(c.x, c.y);
	rotate(c.tilt + (c.dead > 0 ? c.dead*0.09 : 0));
	if(c.dead > 0)
	{
		scale(max(0.1, 1 - c.dead*0.01));
	}
	if(spaceProgress.hasPack)
	{
		if(c.isJetting)
		{
			drawGlow(-c.facing*12, -12, 40, 255, 160, 60, 0.7);
			fill(255,170,50);
			triangle(-c.facing*12 - 9, -26, -c.facing*12, -26, -c.facing*12 - 5, -4 + random(8));
			triangle(-c.facing*12, -26, -c.facing*12 + 9, -26, -c.facing*12 + 5, -4 + random(8));
		}
		drawJetpack(-c.facing*12, -38, 1.05);
	}
	push();
	translate(-gameChar_x, 0); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = 0;
	drawGameChar();
	gameChar_y = real_y;
	pop();
	noStroke();
	fill(170,230,255,60); // the helmet
	ellipse(0, -59, 42, 42);
	noFill();
	stroke(235,245,255,220);
	strokeWeight(3);
	ellipse(0, -59, 42, 42);
	stroke(255,255,255,200);
	strokeWeight(3);
	arc(0, -59, 32, 32, PI + 0.3, PI + 1.2);
	noStroke();
	pop();
	if(spaceProgress.hasBlaster && c.dead == 0)
	{
		var body = getSpaceBody();
		var angle = aim.isOn ? atan2(aim.y, aim.x) : (c.reload > 0 ? c.angle : c.tilt + (c.facing > 0 ? 0 : PI));
		drawSpaceGun(body.x + 14*cos(angle), body.y + 6 + 12*sin(angle), angle, 1);
	}
}

function drawBuggy()
{
	var b = space.buggy;
	if(b.isDone || !isInView(b.x, 100))
	{
		return;
	}
	var y = MOON_Y - b.up;
	push();
	translate(b.x, y);
	rotate(b.up > 0 ? -b.vup*0.03 : 0);
	noStroke();
	fill(220,226,244);
	rect(-52, -40, 100, 16, 7);
	fill(255,140,40);
	rect(-52, -30, 100, 7, 3);
	fill(120,126,160);
	rect(-54, -66, 9, 34, 3); // the back of the seat
	stroke(120,126,160);
	strokeWeight(4);
	line(34, -38, 26, -58);
	line(-46, -66, -52, -100);
	noStroke();
	fill(255,80,90);
	ellipse(-52, -100, 9, 9);
	fill(255,240,160);
	ellipse(48, -33, 11, 11);
	for(var i=-1; i<=1; i++)
	{
		push();
		translate(i*36, -15);
		rotate(b.x*0.05);
		fill(54,56,84);
		ellipse(0, 0, 32, 32);
		fill(170,176,206);
		ellipse(0, 0, 14, 14);
		rect(-1.5, -14, 3, 28);
		pop();
	}
	pop();
}

function drawOneAlien(size, isHappy, number) // drawn around 0,0
{
	push();
	scale(size);
	noStroke();
	stroke(90,200,90);
	strokeWeight(3);
	line(-6, -18, -11, -30);
	line(6, -18, 11, -30);
	noStroke();
	fill(190,255,150);
	ellipse(-11, -31, 7, 7);
	ellipse(11, -31, 7, 7);
	fill(110,220,100);
	ellipse(0, 9, 26, 26);
	rect(-10, 14, 7, 9, 3);
	rect(3, 14, 7, 9, 3);
	fill(130,240,120);
	ellipse(0, -7, 42, 32);
	fill(20,20,50);
	push();
	translate(-9, -7);
	rotate(0.4);
	ellipse(0, 0, 10, 16);
	pop();
	push();
	translate(9, -7);
	rotate(-0.4);
	ellipse(0, 0, 10, 16);
	pop();
	fill(255);
	ellipse(-10, -11, 4, 4);
	ellipse(8, -11, 4, 4);
	noFill();
	stroke(30,90,40);
	strokeWeight(2);
	if(isHappy)
	{
		arc(0, 1, 12, 8, 0.2, PI - 0.2);
	}
	else
	{
		arc(0, 6, 11, 7, PI + 0.2, TWO_PI - 0.2);
		line(-15, -20, -5, -16);
		line(15, -20, 5, -16);
	}
	noStroke();
	pop();
}

function drawAliens()
{
	var c = space;
	for(var i=0; i<c.aliens.length; i++)
	{
		var a = c.aliens[i];
		var b = getAlienBody(a);
		if(a.out < 14 && isInView(b.x, 50))
		{
			push();
			translate(b.x, b.y);
			rotate(b.turn);
			drawOneAlien(1 - a.out*0.07, spaceProgress.shipBeaten, i);
			pop();
		}
	}
	for(var i=0; i<c.saucers.length; i++)
	{
		var s = c.saucers[i];
		if(s.out == 0 && isInView(s.x, 60))
		{
			push();
			translate(s.x, s.y + 4*sin(c.clock*0.08 + i));
			fill(170,230,255,130);
			arc(0, -2, 38, 42, PI, TWO_PI);
			push();
			translate(0, -7);
			drawOneAlien(0.42, false, i);
			pop();
			fill(170,176,206);
			ellipse(0, 3, 76, 22);
			fill(120,126,160);
			ellipse(0, 8, 50, 12);
			for(var j=-1; j<=1; j++)
			{
				fill((floor(c.clock/10) + j) % 2 == 0 ? color(255,90,200) : color(255,230,110));
				ellipse(j*22, 3, 7, 7);
			}
			pop();
		}
	}
}

function drawMothership()
{
	var c = space;
	var b = c.ship;
	if(b.gone >= 120 || !isInView(b.x, 260))
	{
		return;
	}
	var phase = b.isAwake && b.gone == 0 ? getShipPhase() : 'bombs';
	if(phase == 'aim')
	{
		stroke(120,255,190,120 + 100*sin(frameCount*0.4));
		strokeWeight(2);
		line(b.x - 60, b.y + 50, b.x - 84, MOON_Y);
		line(b.x + 60, b.y + 50, b.x + 84, MOON_Y);
		noStroke();
	}
	else if(phase == 'beam')
	{
		noStroke();
		fill(120,255,190,80 + 24*sin(frameCount*0.3));
		quad(b.x - 46, b.y + 50, b.x + 46, b.y + 50, b.x + 90, MOON_Y, b.x - 90, MOON_Y);
		noFill();
		stroke(210,255,230,170);
		strokeWeight(3);
		for(var i=0; i<4; i++)
		{
			var part = 1 - (frameCount*0.018 + i/4) % 1;
			ellipse(b.x, b.y + 50 + (MOON_Y - b.y - 50)*part, 92 + 88*part, 16);
		}
		noStroke();
	}
	var isHot = phase == 'hot';
	drawGlow(b.x, b.y + 10, 230, isHot ? 255 : 150, isHot ? 110 : 90, isHot ? 50 : 255, 0.5);
	push();
	translate(b.x + (b.hurt > 0 ? random(-3, 3) : 0), b.y + 5*sin(c.clock*0.05));
	rotate(b.gone > 0 ? b.gone*0.004 : 0.03*sin(c.clock*0.03));
	noStroke();
	fill(170,230,255,120);
	arc(0, -14, 168, 164, PI, TWO_PI);
	push(); // their queen
	translate(0, -40);
	drawOneAlien(1.7, b.gone > 0, 0);
	fill(255,215,60);
	triangle(-20, -36, -12, -52, -6, -36);
	triangle(-8, -36, 0, -58, 8, -36);
	triangle(6, -36, 12, -52, 20, -36);
	rect(-20, -38, 40, 7);
	pop();
	noFill();
	stroke(235,245,255,170);
	strokeWeight(3);
	arc(0, -14, 168, 164, PI, TWO_PI);
	noStroke();
	fill(b.hurt > 0 ? color(255,255,255) : (isHot ? color(226,120,100) : color(150,156,196)));
	ellipse(0, 6, 330, 84);
	fill(isHot ? color(170,70,70) : color(98,104,146));
	ellipse(0, 22, 236, 52);
	for(var i=-3; i<=3; i++)
	{
		fill((floor(c.clock/9) + i + 8) % 3 == 0 ? color(255,90,200) : (isHot ? color(255,240,140) : color(90,240,255)));
		ellipse(i*42, 8 + 10 - abs(i)*4, 17, 17);
	}
	fill(isHot ? color(255,230,120) : color(120,255,190)); // the light under it
	ellipse(0, 40, 74, 20);
	pop();
	if(isHot)
	{
		for(var i=0; i<4; i++)
		{
			var t = (c.clock*2 + i*25) % 100;
			fill(230,230,240,150 - t*1.5);
			ellipse(b.x - 100 + i*66, b.y - 30 - t, 24 + t*0.4, 24 + t*0.4);
		}
	}
}

function drawSpaceShots()
{
	var c = space;
	for(var i=0; i<c.shots.length; i++)
	{
		var s = c.shots[i];
		stroke(90,240,255,120);
		strokeWeight(9);
		line(s.x, s.y, s.x - s.vx*1.3, s.y - s.vy*1.3);
		stroke(235,255,255);
		strokeWeight(3.5);
		line(s.x, s.y, s.x - s.vx*1.3, s.y - s.vy*1.3);
	}
	noStroke();
	for(var i=0; i<c.bolts.length; i++)
	{
		var b = c.bolts[i];
		if(b.isBomb)
		{
			fill(255,120,60,60);
			ellipse(b.x, MOON_Y + 4, 150, 14); // where it lands
			fill(60,56,90);
			ellipse(b.x, b.y, 34, 34);
			fill(frameCount % 10 < 5 ? color(255,80,70) : color(255,220,120));
			ellipse(b.x, b.y, 14, 14);
		}
		else
		{
			drawGlow(b.x, b.y, 30, 255, 90, 200, 0.8);
			fill(255,200,240);
			ellipse(b.x, b.y, 15, 15);
		}
	}
	for(var i=0; i<c.capsules.length; i++)
	{
		var k = c.capsules[i];
		drawGlow(k.x, k.y, 56, 110, 255, 160, 0.7);
		fill(255);
		rect(k.x - 17, k.y - 17, 34, 34, 9);
		fill(232,60,74);
		rect(k.x - 4, k.y - 11, 8, 22, 2);
		rect(k.x - 11, k.y - 4, 22, 8, 2);
	}
}

function drawRocket() // it waits at the end for its three parts
{
	var c = space;
	var x = flagpole.x_pos + 40;
	if(!isInView(x, 240))
	{
		return;
	}
	var t = c.launch;
	var rise = t > 150 ? pow((t - 150)*0.1, 2)*1.9 : 0;
	var shake = t > 110 ? random(-2.5, 2.5) : 0;
	var has = t > 0 ? [t > 90, t > 30, t > 60] : [false, false, false];
	noStroke();
	fill(110,116,150);
	rect(x - 80, MOON_Y - 10, 160, 12, 4);
	for(var i=0; i<3; i++) // the parts fly in
	{
		var from = [60, 0, 30][i];
		if(t > from && t <= from + 30 && spaceProgress.parts[i])
		{
			var part = (t - from)/30;
			drawRocketPart(i, x - 170 + 170*part, MOON_Y - 60 - ([170, -20, 40][i] + 60*sin(part*PI))*part, 1);
		}
	}
	push();
	translate(x + shake, MOON_Y - 14 - rise);
	if(t > 110)
	{
		drawGlow(0, 26, 130, 255, 170, 60, 0.9);
		fill(255,150,40);
		triangle(-22, 2, 22, 2, 0, 70 + random(40));
		fill(255,240,160);
		triangle(-11, 2, 11, 2, 0, 38 + random(20));
	}
	fill(230,60,70);
	triangle(-34, -70, -70, 0, -34, -10);
	triangle(34, -70, 70, 0, 34, -10);
	fill(236,240,252);
	rect(-36, -170, 72, 160, 14);
	fill(206,212,234);
	rect(12, -170, 24, 160, 10);
	fill(has[0] ? color(230,60,70) : color(80,78,116));
	arc(0, -164, 72, 124, PI, TWO_PI);
	fill(has[1] ? color(120,126,160) : color(70,68,104));
	quad(-20, -14, 20, -14, 27, 4, -27, 4);
	fill(has[2] ? color(60,200,120) : color(80,78,116));
	rect(-14, -72, 28, 44, 7);
	fill(110,116,150);
	ellipse(0, -118, 48, 48);
	fill(t > 0 ? color(170,230,255) : color(40,44,84));
	ellipse(0, -118, 36, 36);
	if(t > 0) // the player looks out
	{
		fill(255,224,189);
		ellipse(0, -114, 22, 22);
		fill(30);
		ellipse(-4, -116, 3, 3);
		ellipse(4, -116, 3, 3);
	}
	pop();
	if(t > 110 && t < 320)
	{
		for(var i=0; i<8; i++)
		{
			var k = (t*3 + i*23) % 120;
			fill(220,220,236,150 - k*1.2);
			ellipse(x + (i - 3.5)*(16 + k*0.5), MOON_Y - 12 - (i % 3)*8, 40 + k*0.6, 40 + k*0.5);
		}
	}
	if(spaceProgress.shipBeaten) // happy aliens say goodbye
	{
		for(var i=0; i<4; i++)
		{
			push();
			translate(x - 330 + i*50 + (i > 1 ? 340 : 0), MOON_Y - 22 - max(0, sin(frameCount*0.1 + i*1.3))*18);
			drawOneAlien(0.95, true, i);
			pop();
		}
	}
}

function drawSpaceLamps() // small satellite dishes that save the place
{
	for(var i=0; i<space.checkpoints.length; i++)
	{
		var k = space.checkpoints[i];
		var x = k.x + (k.on === undefined ? 40 : 0);
		if(!isInView(x, 80))
		{
			continue;
		}
		var isOn = checkpoint.isReached && checkpoint.x_pos >= k.x;
		if(isOn)
		{
			drawGlow(x, k.y - 50, 70, 110, 255, 160, 0.7);
		}
		noStroke();
		fill(150,156,196);
		rect(x - 3, k.y - 44, 6, 44);
		rect(x - 14, k.y - 6, 28, 6, 3);
		push();
		translate(x, k.y - 50);
		rotate(-0.6);
		fill(220,226,244);
		arc(0, 0, 44, 40, 0, PI);
		fill(isOn ? color(110,255,160) : color(120,90,110));
		ellipse(0, -9, 11, 11);
		pop();
	}
}

function drawSpacePuffs()
{
	noStroke();
	for(var i=space.pops.length-1; i>=0; i--)
	{
		var p = space.pops[i];
		p.time += 1;
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 16 - p.time*0.25, 16 - p.time*0.25);
		if(p.time > 40)
		{
			space.pops.splice(i, 1);
		}
	}
	for(var i=space.hits.length-1; i>=0; i--)
	{
		var h = space.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(20,0,40);
		strokeWeight(3);
		fill(h.isGood ? color(130,255,170) : color(255,120,120));
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			space.hits.splice(i, 1);
		}
	}
}

function drawSpaceHint(x, y, words)
{
	var half = 230; // stays on the screen and below the objective
	drawHint(constrain(x, half - scrollPos, width - half - scrollPos), max(y, space.camera_y + (space.message > 0 ? 235 : 135)), words);
}

function drawSpaceHints()
{
	var c = space;
	if(gameState != 'playing' || c.dead > 0 || isFlying || c.launch > 0)
	{
		return;
	}
	if(findPortal() >= 0)
	{
		drawPortalHint();
	}
	else if(!spaceProgress.hasPack)
	{
		drawSpaceHint(c.x < 330 ? 260 : 500, 830, c.x < 330 ? "The aliens broke our rocket! Find its 3 parts" : "Take the jetpack!");
	}
	else if(c.x > 640 && c.x < 1160)
	{
		drawSpaceHint(1000, 700, "Jump, and keep holding Jump to fly over");
	}
	else if(c.x > 1160 && c.x < 1500 && !spaceProgress.hasBlaster)
	{
		drawSpaceHint(1330, 830, "Take the blaster!");
	}
	else if(c.x > 2420 && c.x < 3190 && !spaceProgress.parts[0])
	{
		drawSpaceHint(2860, 420, c.x < 2960 ? "A rocket part is up there! Fly up" : "Go back for the rocket part to open the light wall");
	}
	else if(c.x > 7000 && c.x < 7700 && c.on == 0 && c.message == 0)
	{
		drawSpaceHint(7350, 560, "Walk to the side of the next planet, then jump to it");
	}
	else if(c.on == 4 && !spaceProgress.parts[1])
	{
		drawSpaceHint(9250, c.y - 150, "A rocket part is under this planet. Keep walking!");
	}
	else if(c.on >= 5 && !spaceProgress.parts[1] && c.x < STATION_FROM)
	{
		drawSpaceHint(c.x, c.y - 170, "Go back: a part is under the planet with the ring");
	}
	else if(c.x > 10500 && c.x < 11020)
	{
		drawSpaceHint(10900, 700, "Wait for the green light, then go through");
	}
	else if((c.x > 11200 && c.x < 11440 && c.doors[0].open == 0) || (c.x > 12110 && c.x < 12500 && c.doors[1].open == 0))
	{
		drawSpaceHint(c.x, 830, c.x < 12000 ? "Shoot the red target to open the door" : "Shoot both red targets");
	}
	else if(c.x > 12940 && c.x < 13100 && countParts() < 3)
	{
		drawSpaceHint(c.x, 800, "Take the fuel first!");
	}
	else if(isFightingShip() && c.message == 0 && c.ship.time > 230 && c.ship.time < 410)
	{
		drawSpaceHint(c.x, c.y - 170, "Get away from the beam!");
	}
	else if(spaceProgress.shipBeaten && c.x < 14960)
	{
		drawSpaceHint(c.x + 60, 780, "Go to the rocket!");
	}
}

function drawSpaceItems() // coins, energy, the jetpack and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, space.energy, false);
	if(spaceProgress.hasPack)
	{
		fill(10,26,60,200);
		rect(752, 98, 232, 26, 13);
		drawJetpack(770, 111, 0.8);
		fill(60,76,120);
		rect(788, 105, 186, 12, 6);
		fill(space.fuel < 25 ? color(255,120,90) : color(255,190,70));
		if(space.fuel > 1)
		{
			rect(788, 105, max(12, 186*space.fuel/100), 12, 6);
		}
	}
	fill(24,18,62,215);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	var n = countParts();
	if(!space.side)
	{
		text(spaceProgress.shipBeaten ? "Objective complete!" : (n == 3 ? "Objective: free the rocket" : "Objective: find the rocket parts"), 200, 32);
		text(spaceProgress.shipBeaten ? "Fly home!" : (n == 3 ? "Beat the mothership" : "Rocket parts"), 200, 57);
	}
	if(space.side) // the task of the side planet instead
	{
		drawSideTask();
	}
	else if(countFriends() > 0)
	{
		fill(24,18,62,215);
		rect(186, 76, 150, 26, 8);
		fill(255);
		text("Friends: " + countFriends() + " of 3", 200, 94);
	}
	for(var i=0; i<3 && !space.side; i++)
	{
		if(spaceProgress.parts[i])
		{
			drawRocketPart(i, 400 + i*30, 54, 0.45);
		}
		else
		{
			fill(80,74,130);
			ellipse(400 + i*30, 54, 19, 19);
		}
	}
	if(isFightingShip())
	{
		fill(24,18,62,225);
		rect(362, 540, 300, 26, 13);
		fill(70,62,110);
		rect(370, 547, 284, 12, 6);
		fill(getShipPhase() == 'hot' ? color(255,150,70) : color(255,90,200));
		rect(370, 547, max(12, 284*space.ship.lives/SHIP_LIVES), 12, 6);
	}
	if(space.message > 0)
	{
		textAlign(CENTER);
		fill(24,18,62,235);
		rect(width/2 - 310, 150, 620, 54, 14);
		fill(190,245,255);
		textSize(22);
		text(space.words, width/2, 185);
	}
	pop();
}
