// ------------------------------------------------------------
// LEVEL 10: The desert pyramid, the big finale
// Dunes -> camel race -> block room -> ropes -> symbol room -> rolling stone -> the mummy -> the party
// ------------------------------------------------------------
var desert;         // everything that moves or changes in level 10.
var desertProgress; // the boomerang, the scarabs and the mummy, kept after losing a life

var DUNE_Y = 1000;
var CAMEL_FROM = 3300;
var CAMEL_TO = 6560;
var PYRAMID_FROM = 6980;
var PYRAMID_TO = 14700;
var ROPE_TOP = 580;
var VINE_LENGTH = 285;
var CHASE_FROM = 10660;
var CHASE_TO = 12980;
var MUMMY_X = 14340;
var MUMMY_LEFT = 13360;
var MUMMY_LIVES = 6;
var SYMBOLS = ['sun', 'eye', 'moon'];
var GOLD_SCARABS = [{x:7990, y:752}, {x:10230, y:950}, {x:10620, y:905}];

function resetDesertProgress()
{
	desertProgress = {hasBoomerang:false, scarabs:[false, false, false], mummyBeaten:false};
}

function countScarabs()
{
	return desertProgress.scarabs.filter(function(s){ return s; }).length;
}

function startLevel10(oldCollectables, oldScore)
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
	flagpole = {isReached:false, x_pos:15480};
	outOfReach = {isReached:false, x_pos:-300};
	
	desert = {
		x:120, y:DUNE_Y, vx:0, vy:0, facing:1, isGrounded:true, isDucking:false, slide:0, flung:0, lock:0,
		sink:0, rope:-1, ropeRest:0, wasJump:true, wasGo:0,
		camera_y:560, energy:100, safe:60, dead:0, why:"", message:0, words:"", clock:0,
		boomerang:{isOut:false, x:0, y:0, vx:0, vy:0, time:0, rest:0, hit:[]},
		pops:[], hits:[], spits:[], wind:0,
		checkpoints:[1300, 3130, 6740, 8230, 9500, 10500, 13140, 14780],
		ground:[{x:-500, w:8900}, {x:9420, w:1680}, {x:11250, w:900}, {x:12310, w:560}, {x:13050, w:3400}],
		quicksand:[{x:820, w:200}, {x:1900, w:380}, {x:2560, w:330}],
		rocks:[{x:1480, y:930, w:90, h:70}, {x:2030, y:860, w:110, h:26, isRuin:true}, {x:2680, y:850, w:100, h:26, isRuin:true},
			   {x:7930, y:790, w:130, h:28, isRuin:true}, {x:11480, y:940, w:70, h:60}, {x:12420, y:940, w:70, h:60}],
		beams:[{x:11780, w:80}, {x:12640, w:80}],
		block:{x:7380, w:72, isLocked:false}, plate:7850,
		doors:[{x:8120, open:0}, {x:10400, open:0}, {x:13290, open:0}, {x:14660, open:0}],
		ropes:[{x:8580}, {x:8910}, {x:9240}],
		symbols:[{x:9800, kind:0}, {x:9960, kind:1}, {x:10120, kind:2}], order:[], struck:0,
		scorpions:[{x:640, from:600, to:760}, {x:1180, from:1090, to:1270}, {x:1720, from:1630, to:1850}, {x:2420, from:2330, to:2520}, {x:7180, from:7120, to:7300}, {x:9680, from:9620, to:9780}],
		cobras:[{x:1400}, {x:2980}, {x:7680}, {x:10330}],
		camel:{x:CAMEL_FROM, isRiding:false, isDone:false, up:0, vup:0},
		obstacles:[{x:3780, kind:'cactus'}, {x:4120, kind:'vulture'}, {x:4460, kind:'hole'}, {x:4800, kind:'cactus'}, {x:5100, kind:'vulture'}, {x:5420, kind:'hole'},
				   {x:5720, kind:'cactus'}, {x:5980, kind:'vulture'}, {x:6290, kind:'cactus'}],
		stone:{x:0, isOn:false, isGone:false, fall:0, angle:0},
		mummy:{lives:MUMMY_LIVES, state:'sleep', time:0, kind:-1, hurt:0, gone:0, open:0, taken:0}, bands:[], slams:[], beetles:[]
	};
	var c = desert;
	for(var i=0; i<c.scorpions.length; i++)
	{
		c.scorpions[i].dir = i % 2 ? -1 : 1;
		c.scorpions[i].out = 0;
	}
	for(var i=0; i<c.cobras.length; i++)
	{
		c.cobras[i].out = 0;
		c.cobras[i].time = i*50;
	}
	var first = floor(random(3)); // the symbols have another order every time
	c.order = random(1) < 0.5 ? [first, (first + 1) % 3, (first + 2) % 3] : [first, (first + 2) % 3, (first + 1) % 3];
	
	if(checkpoint.isReached)
	{
		var x = checkpoint.x_pos;
		c.x = x;
		c.camel.isDone = x > CAMEL_FROM;
		for(var i=0; i<3; i++)
		{
			c.doors[i].open = x > c.doors[i].x ? 1 : 0;
		}
		if(x > c.plate)
		{
			c.block = {x:c.plate - 36, w:72, isLocked:true};
		}
		if(x < CHASE_TO) // the last scarab wakes the stone, so it goes back too
		{
			desertProgress.scarabs[2] = false;
		}
		else
		{
			c.stone.isGone = true;
		}
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		desertProgress.scarabs = [false, false, false];
		collectables = createDesertCoins();
		game_score = startScore;
	}
	if(desertProgress.mummyBeaten)
	{
		c.mummy.state = 'gone';
		c.mummy.gone = 999;
		c.doors[3].open = 1;
	}
	followInDesert(1);
}

function createDesertCoins()
{
	var spots = [[300,960], [380,960], [880,820], [960,820], [1230,960], [1525,890], [2055,820], [2115,820], [2230,900], [2705,810], [2755,810], [2900,900], [3060,960],
				 [3600,960], [3780,850], [3950,960], [4300,960], [4460,840], [4640,960], [4800,850], [4970,960], [5260,960], [5420,840], [5600,960], [5720,850], [5860,960], [6140,960], [6290,850], [6420,960],
				 [7100,960], [7520,960], [7600,960], [8330,960], [8745,830], [9075,830], [9450,880], [9560,960], [9880,960], [10040,960], [10460,960],
				 [10900,960], [11175,850], [11515,890], [11680,960], [11960,960], [12230,850], [12455,890], [12800,960], [12960,840], [13100,960],
				 [14840,960], [14900,930], [14960,910], [15020,930], [15080,960]];
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	return coins;
}

function playDesert()
{
	if(gameState == 'playing')
	{
		desert.clock += 1;
		if(desert.dead > 0)
		{
			updateDesertDeath();
		}
		else
		{
			updateBoomerang();
			moveInDesert();
			updateDesertWorld();
		}
		followInDesert(0);
	}
	drawDesertWorld();
	drawDesertItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingMummy()
{
	return level == 10 && desert.mummy.state != 'sleep' && !desertProgress.mummyBeaten;
}

function isInPyramid(x)
{
	return x > PYRAMID_FROM && x < PYRAMID_TO;
}

function followInDesert(speed)
{
	var c = desert;
	var wanted = 512 - c.facing*LOOK_AHEAD;
	if(c.camel.isRiding)
	{
		wanted = 290; // more to see ahead
	}
	else if(c.stone.isOn)
	{
		wanted = 560; // the stone behind and the way ahead
	}
	else if(isFightingMummy())
	{
		wanted = max(120, c.x - 13490); // the whole mummy fits on the screen
	}
	gameChar_x += (wanted - gameChar_x)*(speed == 1 ? 1 : 0.07);
	scrollPos = gameChar_x - c.x;
	c.camera_y += (min(c.y - 400, 560) - c.camera_y)*(speed == 1 ? 1 : 0.09);
	gameChar_y = min(c.y - c.camera_y, height - 1);
	gameChar_world_x = c.x;
}

function getDesertWalls() // everything solid right now
{
	var c = desert;
	var walls = [];
	for(var i=0; i<c.ground.length; i++)
	{
		walls.push({x:c.ground[i].x, y:DUNE_Y, w:c.ground[i].w, h:700});
	}
	walls = walls.concat(c.rocks);
	walls.push({x:c.block.x, y:DUNE_Y - 72, w:72, h:72, isBlock:true});
	for(var i=0; i<c.beams.length; i++)
	{
		walls.push({x:c.beams[i].x, y:300, w:c.beams[i].w, h:DUNE_Y - 354});
	}
	for(var i=0; i<c.doors.length; i++)
	{
		if(c.doors[i].open < 1)
		{
			walls.push({x:c.doors[i].x, y:300, w:36, h:700 - 400*c.doors[i].open});
		}
	}
	if(isFightingMummy())
	{
		walls.push({x:MUMMY_LEFT - 60, y:300, w:40, h:700});
	}
	return walls;
}

function moveInDesert()
{
	var c = desert;
	var isJump = keyIsDown(UP_ARROW) || keyIsDown(32) || isHopping();
	var newJump = isJump && !c.wasJump;
	c.wasJump = isJump;
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var newGo = go != 0 && go != c.wasGo;
	c.wasGo = go;
	c.lock = max(0, c.lock - 1);
	c.slide = max(0, c.slide - 1);
	c.ropeRest = max(0, c.ropeRest - 1);
	if(isFlying)
	{
		c.camel.isRiding = false;
		c.rope = -1;
		c.sink = 0;
		c.x = constrain(c.x + go*10, -280, 15700);
		c.y = constrain(c.y + ((isDownHeld() ? 1 : 0) - (isJump || isUpHeld() ? 1 : 0))*7, 520, DUNE_Y);
		c.facing = go != 0 ? go : c.facing;
		c.vx = 0;
		c.vy = 0;
		c.isGrounded = false;
		c.isDucking = false;
		isFalling = true;
		return;
	}
	if(c.camel.isRiding)
	{
		rideCamel(newJump);
		return;
	}
	if(c.rope >= 0)
	{
		hangOnRope(go, newGo, newJump);
		return;
	}
	if(go != 0 && c.lock == 0)
	{
		c.facing = go;
	}
	var isDown = keyIsDown(DOWN_ARROW);
	if(isDown && !c.isDucking && c.isGrounded && abs(c.vx) > 3)
	{
		c.slide = 30; // running and ducking is a slide
		playSound('swoosh', 0.2);
	}
	var tall = c.isDucking ? 42 : 70;
	c.isDucking = c.isGrounded && c.sink == 0 && (isDown || c.slide > 0 || (c.isDucking && isUnderBeam()));
	
	var quick = getQuicksand();
	if(quick && c.isGrounded) // slowly down. Every new jump pulls the player up a bit
	{
		c.sink += 0.5;
		c.vx = go*1.5;
		if(newJump)
		{
			c.sink -= 17;
			playSound('bubble', 0.25);
			if(c.sink <= 0)
			{
				c.sink = 0;
				c.vy = -10.5;
				c.vx = go*4.7;
				c.isGrounded = false;
				jumpSound.play();
			}
		}
		if(c.sink > 78)
		{
			loseInDesert("Swallowed by the sand!");
		}
	}
	else
	{
		c.sink = max(0, c.sink - 6);
		if(c.lock == 0)
		{
			var speed = c.slide > 0 ? c.facing*5.4 : go*(c.isDucking ? 1.6 : 4.7);
			var wind = c.isDucking ? 0 : c.wind;
			c.vx += (speed + wind - c.vx)*(c.flung ? 0.05 : 0.3);
		}
		if(newJump && c.isGrounded && !isUnderBeam())
		{
			c.vy = -JUMP_SPEED;
			c.isGrounded = false;
			c.isDucking = false;
			c.slide = 0;
			c.flung = 0;
			jumpSound.play();
		}
		else if(!isJump && c.vy < -4 && c.flung == 0) // a short press is a short hop
		{
			c.vy = -4;
		}
	}
	var boost = boostHop(c.y, c.isGrounded, GRAVITY, JUMP_SPEED*JUMP_SPEED/(2*GRAVITY));
	if(boost > 0)
	{
		c.vy = -boost;
	}
	c.vy = min(13, c.vy + GRAVITY);
	
	var walls = getDesertWalls();
	c.x = constrain(c.x + c.vx, -280, 15700);
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 14 > w.x && c.x - 14 < w.x + w.w && c.y - 3 > w.y && c.y - tall < w.y + w.h)
		{
			if(c.y - w.y < 18 && c.vy >= 0 && !w.isBlock) // helps the player up when the jump was almost enough
			{
				c.y = w.y;
				continue;
			}
			var way = c.x < w.x + w.w/2 ? 1 : -1;
			if(w.isBlock && c.isGrounded && go == way && !c.block.isLocked)
			{
				pushBlock(way);
			}
			var wall_x = w.isBlock ? c.block.x : w.x;
			c.x = way > 0 ? wall_x - 14 : wall_x + w.w + 14;
			c.vx = 0;
			c.slide = 0;
		}
	}
	var old_y = c.y;
	c.y += c.vy;
	c.isGrounded = false;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 13 > w.x && c.x - 13 < w.x + w.w)
		{
			if(c.vy >= 0 && old_y <= w.y + 6 && c.y >= w.y)
			{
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
	isFalling = !c.isGrounded;
	grabRope();
	if(c.y > DUNE_Y + 260)
	{
		loseInDesert(c.x < CHASE_FROM ? "Ouch, spikes!" : "Watch your step!");
	}
}

function getQuicksand()
{
	var c = desert;
	for(var i=0; i<c.quicksand.length; i++)
	{
		if(abs(c.y - DUNE_Y) < 4 && c.x > c.quicksand[i].x + 8 && c.x < c.quicksand[i].x + c.quicksand[i].w - 8)
		{
			return c.quicksand[i];
		}
	}
	return null;
}

function isUnderBeam()
{
	var c = desert;
	return c.beams.some(function(b){ return c.x + 16 > b.x && c.x - 16 < b.x + b.w && c.y > DUNE_Y - 20; });
}

function pushBlock(way)
{
	var b = desert.block;
	b.x = constrain(b.x + way*2.1, 7240, desert.plate - 36);
	if(desert.clock % 26 == 0)
	{
		playSound('stone', 0.2);
	}
	if(b.x >= desert.plate - 37)
	{
		b.x = desert.plate - 36;
		b.isLocked = true;
		playSound('lever', 0.4);
		showDesertMessage(desertProgress.scarabs[0] ? "Click! The door opens" : "Click! Now climb up from the block and take the scarab");
	}
}

// ------------------------------
// The ropes swing by themselves, like in the oldest jungle games
// ------------------------------
function getRopeAngle()
{
	return 0.72*sin(desert.clock*0.045);
}

function getRopeEnd(i)
{
	var a = getRopeAngle();
	return {x:desert.ropes[i].x + VINE_LENGTH*sin(a), y:ROPE_TOP + VINE_LENGTH*cos(a)};
}

function grabRope()
{
	var c = desert;
	if(c.isGrounded || c.ropeRest > 0 || c.x < 8300 || c.x > 9520)
	{
		return;
	}
	var a = getRopeAngle();
	for(var i=0; i<c.ropes.length; i++)
	{
		for(var part=0.55; part<=1; part+=0.075) // the lower half can be grabbed
		{
			var x = c.ropes[i].x + VINE_LENGTH*part*sin(a);
			var y = ROPE_TOP + VINE_LENGTH*part*cos(a);
			if(dist(x, y, c.x, c.y - 62) < 34)
			{
				c.rope = i;
				c.vy = 0;
				playSound('twang', 0.25);
				return;
			}
		}
	}
}

function hangOnRope(go, newGo, newJump)
{
	var c = desert;
	var a = getRopeAngle();
	var end = getRopeEnd(c.rope);
	c.x += (end.x - c.x)*0.4;
	c.y += (end.y + 62 - c.y)*0.4;
	c.isGrounded = false;
	c.isDucking = false;
	isFalling = true;
	var speed = 0.72*0.045*cos(c.clock*0.045)*VINE_LENGTH; // how fast the end moves now
	if(go != 0)
	{
		c.facing = go;
	}
	var isTop = go != 0 && a*go > 0.5 && speed*go > 0; // holding the arrow leaps off near the top
	if(isTop || newJump || (newGo && a*go > 0.05))
	{
		c.rope = -1;
		c.ropeRest = 16;
		c.vx = speed*0.4 + go*5.4;
		c.vy = -8.2;
		c.flung = 1;
		playSound('swing', 0.3);
	}
	else if(keyIsDown(DOWN_ARROW))
	{
		c.rope = -1;
		c.ropeRest = 30;
	}
}

// ------------------------------
// The camel race
// ------------------------------
function rideCamel(newJump)
{
	var c = desert;
	var k = c.camel;
	c.facing = 1;
	c.sink = 0;
	k.x += 6.8;
	if(newJump && k.up == 0)
	{
		k.vup = 11;
		jumpSound.play();
	}
	k.up = max(0, k.up + k.vup);
	k.vup = k.up > 0 ? k.vup - 0.55 : 0;
	c.isDucking = keyIsDown(DOWN_ARROW);
	c.x = k.x;
	c.y = DUNE_Y - 62 - k.up;
	c.isGrounded = false;
	isFalling = false;
	for(var i=0; i<c.obstacles.length; i++)
	{
		var o = c.obstacles[i];
		var away = abs(o.x - k.x);
		if(o.isPassed || o.isBroken)
		{
			continue;
		}
		var isHit = (o.kind == 'cactus' && away < 42 && k.up < 50) || (o.kind == 'hole' && away < 46 && k.up < 8) || (o.kind == 'vulture' && away < 40 && (!c.isDucking || k.up > 14));
		if(isHit)
		{
			o.isPassed = true;
			if(hurtInDesert(20))
			{
				k.vup = 8; // the camel hops on
				addDesertDust(k.x + 30, DUNE_Y - 20, [240,214,150]);
			}
		}
	}
	if(k.x > CAMEL_TO)
	{
		k.isRiding = false;
		k.isDone = true;
		c.y = DUNE_Y - 70;
		c.vy = -7;
		c.vx = 4;
		showDesertMessage("Thank you, camel! The pyramid is right ahead");
	}
}

// ------------------------------
// The boomerang
// ------------------------------
function getDesertGoals() // everything the boomerang can hit
{
	var c = desert;
	var goals = [];
	c.scorpions.forEach(function(s){ if(s.out == 0) { goals.push({kind:'scorpion', thing:s, x:s.x, y:DUNE_Y - 20, r:36}); } });
	c.cobras.forEach(function(s){ if(s.out == 0) { goals.push({kind:'cobra', thing:s, x:s.x, y:DUNE_Y - 66, r:40}); } });
	c.beetles.forEach(function(s){ goals.push({kind:'beetle', thing:s, x:s.x, y:DUNE_Y - 16, r:34}); });
	if(c.camel.isRiding)
	{
		c.obstacles.forEach(function(o){ if(o.kind == 'vulture' && !o.isBroken && o.x > c.x) { goals.push({kind:'vulture', thing:o, x:o.x, y:DUNE_Y - 128, r:40}); } });
	}
	if(!desertProgress.scarabs[1] && c.struck < 3)
	{
		c.symbols.forEach(function(s){ if(!s.isLit) { goals.push({kind:'symbol', thing:s, x:s.x, y:770, r:42}); } });
	}
	if(c.mummy.state == 'open')
	{
		goals.push({kind:'gem', thing:c.mummy, x:MUMMY_X - 26, y:842, r:62});
	}
	return goals;
}

function findDesertAngle() // without aiming, it flies to the nearest thing in front
{
	var c = desert;
	var goals = getDesertGoals();
	var best = null;
	var bestAway = 430;
	for(var i=0; i<goals.length; i++)
	{
		var away = dist(goals[i].x, goals[i].y, c.x, c.y - 40) + ((goals[i].x - c.x)*c.facing < -20 ? 260 : 0);
		if(away < bestAway)
		{
			best = goals[i];
			bestAway = away;
		}
	}
	return best ? atan2(best.y - c.y + 40, best.x - c.x) : (c.facing > 0 ? 0 : PI);
}

function throwBoomerang(angle) // the S key, the mouse or the Throw stick
{
	var c = desert;
	var b = c.boomerang;
	if(!desertProgress.hasBoomerang || b.isOut || b.rest > 0 || c.dead > 0 || isFlying || gameState != 'playing')
	{
		return;
	}
	if(angle === undefined)
	{
		angle = findDesertAngle();
	}
	else if(abs(cos(angle)) > 0.2 && !c.camel.isRiding)
	{
		c.facing = cos(angle) < 0 ? -1 : 1;
	}
	c.boomerang = {isOut:true, x:c.x + 20*cos(angle), y:c.y - 40 + 20*sin(angle), vx:16*cos(angle), vy:16*sin(angle), time:0, rest:0, hit:[]};
	playSound('swoosh', 0.3);
}

function updateBoomerang()
{
	var c = desert;
	pointAtMouse(gameChar_x, gameChar_y - 40);
	if(aim.isOn)
	{
		throwBoomerang(atan2(aim.y, aim.x));
	}
	else if(keyIsDown(83))
	{
		throwBoomerang();
	}
	var b = c.boomerang;
	b.rest = max(0, b.rest - 1);
	if(!b.isOut)
	{
		return;
	}
	b.time += 1;
	if(b.time < 26)
	{
		b.x += b.vx*(1 - b.time/34) + (c.camel.isRiding ? 6.8 : 0);
		b.y += b.vy*(1 - b.time/34);
	}
	else // back to the hand
	{
		var away = max(1, dist(b.x, b.y, c.x, c.y - 40));
		var speed = min(away, 9 + (b.time - 26)*0.6);
		b.x += (c.x - b.x)/away*speed + (c.camel.isRiding ? 6.8 : 0);
		b.y += (c.y - 40 - b.y)/away*speed;
		if(away < 34 || b.time > 130)
		{
			b.isOut = false;
			b.rest = 6;
			return;
		}
	}
	var goals = getDesertGoals();
	for(var i=0; i<goals.length; i++)
	{
		if(b.hit.indexOf(goals[i].thing) < 0 && dist(b.x, b.y, goals[i].x, goals[i].y) < goals[i].r)
		{
			b.hit.push(goals[i].thing);
			hitDesertThing(goals[i]);
		}
	}
}

function hitDesertThing(g)
{
	var c = desert;
	if(g.kind == 'gem')
	{
		hitMummy();
		return;
	}
	if(g.kind == 'symbol')
	{
		strikeSymbol(g.thing);
		return;
	}
	if(g.kind == 'beetle')
	{
		c.beetles.splice(c.beetles.indexOf(g.thing), 1);
	}
	else if(g.kind == 'vulture')
	{
		g.thing.isBroken = true;
	}
	else
	{
		g.thing.out = 1;
	}
	addDesertDust(g.x, g.y, [255,220,140]);
	playSound('thud', 0.35);
}

function strikeSymbol(s)
{
	var c = desert;
	if(c.order[c.struck] == s.kind)
	{
		s.isLit = true;
		c.struck += 1;
		playSound('bell', 0.3);
		if(c.struck == 3)
		{
			showDesertMessage("Right! The wall opens and a scarab appears");
			playSound('stone', 0.4);
		}
		return;
	}
	c.struck = 0;
	c.symbols.forEach(function(k){ k.isLit = false; });
	showDesertMessage("Wrong order. Look at the picture on the wall!");
	playSound('powerdown', 0.25);
}

// ------------------------------
// The world, once every frame
// ------------------------------
function updateDesertWorld()
{
	var c = desert;
	c.safe = max(0, c.safe - 1);
	c.message = max(0, c.message - 1);
	for(var i=0; i<c.checkpoints.length; i++)
	{
		var k = c.checkpoints[i];
		if(c.x >= k && c.x < k + 400 && c.isGrounded && !isFlying && (!checkpoint.isReached || checkpoint.x_pos < k))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = k;
			c.energy = 100;
			playSound('heal', 0.3);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		var k = collectables[i];
		if(!k.isFound && dist(c.x, c.y - 36, k.x_pos, k.y_pos) < (c.camel.isRiding ? 74 : 52))
		{
			k.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!desertProgress.hasBoomerang && c.x > 484 && !isFlying)
	{
		desertProgress.hasBoomerang = true;
		showDesertMessage("A boomerang! It always comes back to you");
		levelcompleteSound.play();
	}
	if(!c.camel.isDone && !c.camel.isRiding && !isFlying && c.x > CAMEL_FROM + 20 && c.x < CAMEL_FROM + 60) // nobody jumps over the camel
	{
		c.x = CAMEL_FROM + 20;
		c.vx = 0;
	}
	if(!c.camel.isDone && !c.camel.isRiding && !isFlying && abs(c.x - CAMEL_FROM) < 34 && c.isGrounded)
	{
		c.camel.isRiding = true;
		c.camel.x = c.x;
		showDesertMessage("Yalla! Jump the cacti and holes, duck under the vultures");
		playSound('neigh', 0.3);
	}
	updateScarabs();
	updateDesertDoors();
	updateSandstorm();
	updateScorpions();
	updateCobras();
	updateRollingStone();
	updateMummy();
	if(c.energy <= 0)
	{
		loseInDesert("Out of energy!");
	}
	if(c.x > flagpole.x_pos - 15 && c.dead == 0 && isObjectiveDone())
	{
		flagpole.isReached = true;
		c.message = 0;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function updateScarabs()
{
	var c = desert;
	for(var i=0; i<3; i++)
	{
		if(desertProgress.scarabs[i] || (i == 1 && c.struck < 3) || dist(c.x, c.y - 36, GOLD_SCARABS[i].x, GOLD_SCARABS[i].y) > (i == 2 ? 78 : 58))
		{
			continue;
		}
		desertProgress.scarabs[i] = true;
		addDesertDust(GOLD_SCARABS[i].x, GOLD_SCARABS[i].y, [255,226,110]);
		levelcompleteSound.play();
		showDesertMessage(["The first golden scarab!", "The second golden scarab!", "The last scarab! Wait... what is that noise? RUN!"][i]);
		if(i == 2 && !isFlying)
		{
			c.stone = {x:c.x - 520, isOn:true, isGone:false, fall:0, angle:0};
			playSound('boom', 0.5);
		}
	}
}

function updateDesertDoors()
{
	var c = desert;
	var isOpen = [c.block.isLocked && desertProgress.scarabs[0], desertProgress.scarabs[1], countScarabs() == 3 && c.x > 13100, desertProgress.mummyBeaten];
	for(var i=0; i<4; i++)
	{
		if(isOpen[i] && c.doors[i].open < 1)
		{
			if(c.doors[i].open == 0)
			{
				playSound('stone', 0.45);
			}
			c.doors[i].open = min(1, c.doors[i].open + 0.02);
		}
	}
}

function getStorm() // 0 quiet, 1 it begins to howl, 2 the wind blows
{
	var c = desert;
	if(c.x < 1560 || c.x > 3050)
	{
		return 0;
	}
	var t = c.clock % 330;
	return t < 170 ? 0 : (t < 230 ? 1 : 2);
}

function updateSandstorm()
{
	var c = desert;
	var storm = getStorm();
	c.wind += ((storm == 2 ? -4.2 : 0) - c.wind)*0.08;
	if(abs(c.wind) < 0.05)
	{
		c.wind = 0;
	}
	if(storm == 1 && c.clock % 330 == 171)
	{
		playSound('ghost', 0.3);
	}
}

function updateScorpions()
{
	var c = desert;
	for(var i=0; i<c.scorpions.length; i++)
	{
		var s = c.scorpions[i];
		if(s.out > 0)
		{
			s.out += 1;
			continue;
		}
		s.x += s.dir*1.1;
		if(s.x < s.from || s.x > s.to)
		{
			s.x = constrain(s.x, s.from, s.to);
			s.dir *= -1;
		}
		if(abs(s.x - c.x) < 34 && c.y > DUNE_Y - 34 && hurtInDesert(15))
		{
			pushInDesert(s.x);
			playSound('sting', 0.3);
		}
	}
}

function getCobraTime(s) // hides in the pot, comes out, spits once
{
	return (desert.clock + s.time) % 200;
}

function updateCobras()
{
	var c = desert;
	for(var i=0; i<c.cobras.length; i++)
	{
		var s = c.cobras[i];
		if(s.out > 0)
		{
			s.out += 1;
			continue;
		}
		if(abs(s.x - c.x) < 520 && getCobraTime(s) == 130 && !c.camel.isRiding)
		{
			var way = c.x < s.x ? -1 : 1;
			c.spits.push({x:s.x + way*20, y:DUNE_Y - 92, vx:way*4.4, vy:-1.2, time:0});
			playNear('sizzle', s.x, 0.25);
		}
		if(abs(s.x - c.x) < 30 && c.y > DUNE_Y - 60 && hurtInDesert(15))
		{
			pushInDesert(s.x);
		}
	}
	for(var i=c.spits.length-1; i>=0; i--)
	{
		var p = c.spits[i];
		p.time += 1;
		p.vy += 0.06;
		p.x += p.vx;
		p.y += p.vy;
		var top = c.y - (c.isDucking ? 42 : 68);
		if(abs(p.x - c.x) < 22 && p.y > top && p.y < c.y && hurtInDesert(10))
		{
			p.time = 999;
		}
		if(p.time > 150 || p.y > DUNE_Y - 4)
		{
			c.spits.splice(i, 1);
		}
	}
}

function updateRollingStone()
{
	var c = desert;
	var s = c.stone;
	if(!s.isOn)
	{
		return;
	}
	if(isFlying)
	{
		s.isOn = false;
		s.isGone = true;
		return;
	}
	if(s.fall > 0) // down the last hole
	{
		s.fall += 1;
		s.x = min(s.x + 2, 12960);
		if(s.fall == 40)
		{
			playSound('boom', 0.6);
			showDesertMessage("Phew! Now to the pharaoh's door");
		}
		if(s.fall > 80)
		{
			s.isOn = false;
			s.isGone = true;
		}
		return;
	}
	s.x = max(s.x + 4.3, c.x - 620); // never too far behind
	s.angle += 0.046;
	if(c.clock % 34 == 0)
	{
		playNear('thud', s.x, 0.6);
	}
	if(s.x > 12900)
	{
		s.fall = 1;
	}
	else if(c.x - s.x < 96 && c.x > s.x - 60 && c.y > DUNE_Y - 200)
	{
		c.safe = 0;
		loseInDesert("Flat as a pancake!");
	}
}

// ------------------------------
// The mummy
// ------------------------------
function updateMummy()
{
	var c = desert;
	var m = c.mummy;
	m.hurt = max(0, m.hurt - 1);
	if(m.state == 'gone')
	{
		m.gone += 1;
		return;
	}
	if(m.state == 'sleep')
	{
		if(c.x > MUMMY_LEFT + 60 && c.x < 14600 && !isFlying)
		{
			m.state = 'wake';
			m.time = 0;
			playSound('roar', 0.5);
			showDesertMessage("WHO WAKES THE PHARAOH?");
		}
		return;
	}
	m.time += 1;
	if(m.state == 'wake' && m.time > 110)
	{
		startMummyAttack(0);
	}
	else if(m.state == 'attack')
	{
		var end = 0;
		if(m.kind == 0) // bandages along the floor or at head height
		{
			if(m.time % 76 == 1 && m.time < 200)
			{
				m.isHigh = random(1) < 0.5;
			}
			if(m.time % 76 == 46 && m.time < 230)
			{
				c.bands.push({x:MUMMY_X - 90, isHigh:m.isHigh});
				playSound('whistle', 0.12);
				playSound('swoosh', 0.35);
			}
			end = 320;
		}
		else if(m.kind == 1) // big hands from above
		{
			if(m.time % 74 == 10 && m.time < 230)
			{
				c.slams.push({x:constrain(c.x + c.vx*8, MUMMY_LEFT + 40, MUMMY_X - 130), time:0});
			}
			end = 300;
		}
		else // small beetles
		{
			if(m.time % 44 == 10 && m.time < 170)
			{
				c.beetles.push({x:MUMMY_X - 100});
				playSound('squeak', 0.2);
			}
			end = 260;
		}
		if(m.time > end)
		{
			m.state = 'open';
			m.time = 0;
			m.taken = 0;
			playSound('powerup', 0.25);
		}
	}
	else if(m.state == 'open' && (m.time > 250 || m.taken >= 2))
	{
		startMummyAttack((m.kind + 1) % 3);
	}
	if(c.x > MUMMY_X - 112 && hurtInDesert(15))
	{
		pushInDesert(MUMMY_X);
	}
	c.x = min(c.x, MUMMY_X - 90);
	updateBands();
}

function startMummyAttack(kind)
{
	var m = desert.mummy;
	m.state = 'attack';
	m.kind = kind;
	m.time = 0;
}

function updateBands() // bandages, hands and beetles
{
	var c = desert;
	for(var i=c.bands.length-1; i>=0; i--)
	{
		var b = c.bands[i];
		b.x -= 8.5;
		var top = c.y - (c.isDucking ? 42 : 68);
		var isHit = b.isHigh ? (top < DUNE_Y - 58 && c.y > DUNE_Y - 98) : c.y > DUNE_Y - 38;
		if(abs(b.x - c.x) < 44 && isHit)
		{
			hurtInDesert(15);
		}
		if(b.x < MUMMY_LEFT - 80)
		{
			c.bands.splice(i, 1);
		}
	}
	for(var i=c.slams.length-1; i>=0; i--)
	{
		var s = c.slams[i];
		s.time += 1;
		if(s.time == 54)
		{
			playSound('boom', 0.4);
			addDesertDust(s.x, DUNE_Y - 10, [230,206,150]);
			if(abs(c.x - s.x) < 70 && c.y > DUNE_Y - 110 && hurtInDesert(20))
			{
				pushInDesert(s.x);
			}
		}
		if(s.time > 84)
		{
			c.slams.splice(i, 1);
		}
	}
	for(var i=c.beetles.length-1; i>=0; i--)
	{
		var b = c.beetles[i];
		b.x -= 3.2;
		if(abs(b.x - c.x) < 32 && c.y > DUNE_Y - 30)
		{
			hurtInDesert(10);
		}
		if(b.x < MUMMY_LEFT)
		{
			c.beetles.splice(i, 1);
		}
	}
}

function hitMummy()
{
	var c = desert;
	var m = c.mummy;
	m.lives -= 1;
	m.taken += 1;
	m.hurt = 24;
	addDesertDust(MUMMY_X - 26, 842, [255,120,120]);
	playSound('hurt', 0.4);
	playSound('chop', 0.4);
	if(m.lives > 0)
	{
		return;
	}
	desertProgress.mummyBeaten = true;
	m.state = 'gone';
	m.gone = 0;
	c.bands = [];
	c.slams = [];
	c.beetles = [];
	c.energy = 100;
	showDesertMessage("Meow! 3000 years in those bandages. Thank you!");
	levelcompleteSound.play();
}

// ------------------------------
// Getting hurt
// ------------------------------
function hurtInDesert(amount)
{
	var c = desert;
	if(c.safe > 0 || isFlying || c.dead > 0)
	{
		return false;
	}
	c.energy = max(0, c.energy - amount);
	c.safe = 85;
	c.hits.push({x:c.x, y:c.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function pushInDesert(from_x)
{
	var c = desert;
	c.vx = c.x < from_x ? -5 : 5;
	c.vy = -5;
	c.lock = 14;
	c.flung = 1;
	c.isGrounded = false;
}

function loseInDesert(why)
{
	if(desert.dead > 0 || isFlying)
	{
		return;
	}
	desert.dead = 1;
	desert.why = why;
	desert.stone.isOn = false;
	fallSound.play();
}

function updateDesertDeath()
{
	desert.dead += 1;
	if(desert.dead > 75)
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

function addDesertDust(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		desert.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function showDesertMessage(words)
{
	desert.words = words;
	desert.message = 210;
}
