// ------------------------------------------------------------
// LEVEL 7: The time machine
// Laboratory -> Stone Age -> Middle Ages -> the future -> the end of time
// The time watch: a tap slows time down, holding it turns time back.
// Almost everything moves with chrono.clock, so turning the clock back really turns the world back.
// ------------------------------------------------------------
var chrono;       // everything that moves or changes in level 7.
var timeProgress; // the watch, the gears and the evil double, kept after losing a life.

var TIME_FLOOR = 1000;
var TIME_HISTORY = 420; // how many frames can be turned back
var PIT_LEFT = 3760;
var PIT_RIGHT = 3900;
var CATAPULT_X = 9700;
var DRAGON_X = 11680;
var ARENA_LEFT = 19980;
var ARENA_RIGHT = 20900;
var HAMMER_X = 20450;
var ERAS = [{from:0, to:900, name:"The laboratory"}, {from:1960, to:6500, name:"The Stone Age"}, {from:7960, to:12500, name:"The Middle Ages"},
			{from:13960, to:17700, name:"The year 3000"}, {from:19980, to:22000, name:"The end of time"}];
var GEAR_PLACES = [{x:3830, y:1185}, {x:11880, y:960}, {x:17120, y:960}];
var ERA_COLOURS = [[240,160,70], [120,200,110], [90,200,250]]; // the three gears

function resetTimeProgress()
{
	timeProgress = {hasWatch:false, gears:[false, false, false], evilBeaten:false};
}

function countGears()
{
	return timeProgress.gears.filter(Boolean).length;
}

function startLevel7(oldCollectables, oldScore)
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
	flagpole = {isReached:false, x_pos:21560};
	outOfReach = {isReached:false, x_pos:-300};
	
	chrono = {
		x:90, y:TIME_FLOOR, vx:0, vy:0, facing:1,
		isGrounded:true, isDucking:false, flung:0, ledge:-1,
		camera_y:560,
		energy:100, safe:60,
		dead:0, why:"", sink:0,
		wasUp:true, wasSpace:true,
		message:0, words:"",
		clock:0, rate:1,
		charge:100, slow:0, press:0, isRewinding:false, isTired:false,
		history:[], popped:[], echo:null, echoTime:0,
		crumble:[0, 0, 0, 0], down:[], paid:[], doorOpen:[0, 0], load:0,
		travel:0, travelTo:0,
		pops:[], hits:[],
		checkpoints:[2060, 3580, 4010, 5960, 8060, 9480, 10450, 12120, 14060, 14970, 16540, 17230, 20010],
		machines:[{x:720, gear:-1, to:2060}, {x:6320, gear:0, to:8060}, {x:12280, gear:1, to:14060}, {x:17480, gear:2, to:20050}],
		solids:[{x:-500, y:TIME_FLOOR, w:1700, h:400}, {x:1500, y:TIME_FLOOR, w:1400, h:400}, {x:3520, y:TIME_FLOOR, w:240, h:400}, {x:3900, y:TIME_FLOOR, w:1180, h:400},
				{x:PIT_LEFT, y:1236, w:140, h:200, isTar:true}, {x:5900, y:TIME_FLOOR, w:1200, h:400},
				{x:7400, y:TIME_FLOOR, w:2450, h:400}, {x:10400, y:780, w:300, h:620, isTower:true}, {x:10700, y:TIME_FLOOR, w:2300, h:400},
				{x:11120, y:922, w:50, h:78, isBlock:true}, {x:11300, y:922, w:50, h:78, isBlock:true}, {x:11480, y:922, w:50, h:78, isBlock:true},
				{x:13400, y:TIME_FLOOR, w:2160, h:400}, {x:16500, y:TIME_FLOOR, w:1900, h:400}, {x:19300, y:TIME_FLOOR, w:3300, h:400}],
		stones:[2970, 3115, 3260, 3400],
		cars:[{c:15725, r:70, y:930, half:46}, {c:15985, r:90, y:870, half:54}, {c:16270, r:100, y:910, half:62}],
		gates:[{x:8990, off:0}, {x:9150, off:27}, {x:9310, off:54}],
		doors:[{x:14900, button:14560}, {x:17000, button:16640}],
		lasers:[{x:15090, off:0}, {x:15230, off:20}, {x:15370, off:40}, {x:16830, off:10}],
		// bones fly in a curve, arrows are fast and drones shoot down
		shooters:[{x:2640, y:TIME_FLOOR, kind:'caveman', period:170, off:0}, {x:3680, y:TIME_FLOOR, kind:'caveman', period:190, off:60}, {x:6120, y:TIME_FLOOR, kind:'caveman', period:150, off:20},
				  {x:8520, y:TIME_FLOOR, kind:'archer', period:92, off:0}, {x:8780, y:TIME_FLOOR, kind:'archer', period:78, off:30}, {x:10960, y:TIME_FLOOR, kind:'archer', period:110, off:10},
				  {x:15490, y:880, kind:'drone', period:120, off:0}, {x:17330, y:880, kind:'drone', period:110, off:50}],
		evil:{lives:4, hurt:0, away:60, trail:[], hammer:0, side:0, junk:[], junkWait:120, gone:0}
	};
	for(var i=0; i<chrono.shooters.length; i++)
	{
		chrono.down.push(0);
	}
	if(checkpoint.isReached)
	{
		chrono.x = checkpoint.x_pos;
		chrono.y = getTimeFloor(chrono.x);
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createTimeCoins();
		game_score = startScore;
	}
	if(timeProgress.evilBeaten)
	{
		chrono.evil.gone = 999;
	}
	followTraveller(1);
}

function getTimeFloor(x)
{
	return x > 10400 && x < 10700 ? 780 : TIME_FLOOR;
}

function createTimeCoins()
{
	var spots = [[250,970], [330,970], [560,970], [2200,970], [2290,970], [2400,890], [2480,970], [3015,890], [3160,870], [3305,870], [3445,890], [3600,970],
				 [3795,1120], [3865,1120], [4150,970], [4300,860], [4500,860], [4700,860], [4900,970], [5020,970], [5300,800], [5490,780], [5680,800], [5980,970], [6200,900],
				 [8180,970], [8300,970], [8650,900], [8900,970], [9085,970], [9245,970], [9400,970], [9560,970], [9900,800], [10050,710], [10200,660], [10350,680],
				 [10520,750], [10620,750], [10850,970], [11060,970], [11225,970], [11400,970], [11590,970], [11820,970], [11940,970], [12180,970],
				 [14200,970], [14300,970], [14420,890], [14700,970], [14800,970], [15010,970], [15160,970], [15300,970], [15725,860], [15985,790], [16270,840], [16580,970], [16760,970], [16920,970], [17190,970], [17400,970],
				 [21060,970], [21140,930], [21220,900], [21300,930], [21380,970]];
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
function playTime()
{
	if(gameState == 'playing')
	{
		if(chrono.travel > 0)
		{
			updateTravel();
		}
		else
		{
			updateWatch();
			if(chrono.isRewinding)
			{
				turnBackTime();
			}
			else if(chrono.dead > 0)
			{
				updateTimeDeath();
			}
			else
			{
				moveTraveller();
				updateTimeWorld();
				rememberMoment();
			}
			updateEvil();
			followTraveller(0);
		}
	}
	drawTimeWorld();
	drawTimeItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function getEra(x)
{
	for(var i=ERAS.length-1; i>0; i--)
	{
		if(x >= ERAS[i].from - 700)
		{
			return i;
		}
	}
	return 0;
}

function isFightingEvil()
{
	return !timeProgress.evilBeaten && chrono.x > ARENA_LEFT && chrono.x < ARENA_RIGHT + 20;
}

function zigzag(u) // goes from -1 to 1 and back, always at the same speed.
{
	var m = ((u % 2) + 2) % 2;
	return m < 1 ? -1 + 2*m : 3 - 2*m;
}

function followTraveller(speed)
{
	var c = chrono;
	var wanted = 512 - c.facing*60;
	if(isFightingEvil())
	{
		wanted = 512 + c.x - HAMMER_X;
	}
	gameChar_x += (wanted - gameChar_x)*(speed == 1 ? 1 : 0.06);
	scrollPos = gameChar_x - c.x;
	var wanted_y = 560 + min(0, c.y - 860)*0.55 + constrain(c.y - TIME_FLOOR, 0, 240)*0.7;
	c.camera_y += (wanted_y - c.camera_y)*(speed == 1 ? 1 : 0.08);
	gameChar_y = min(c.y - c.camera_y, height - 1);
	gameChar_world_x = c.x;
}

// ------------------------------
// The time watch
// ------------------------------
function updateWatch()
{
	var c = chrono;
	pointAtMouse(gameChar_x, gameChar_y - 45);
	var isHeld = (keyIsDown(83) || aim.isOn) && timeProgress.hasWatch && !isFlying;
	c.press = isHeld ? c.press + 1 : c.press;
	var wantsBack = isHeld && !c.isTired && (c.press > 11 || c.dead > 0);
	if(!isHeld)
	{
		if(c.press > 0 && c.press <= 11 && c.dead == 0 && !c.isTired) // it was only a tap
		{
			setSlow(c.slow == 0 && c.charge > 8);
		}
		c.press = 0;
		c.isTired = false;
	}
	if(wantsBack && !c.isRewinding && c.charge > 2 && c.history.length > 1)
	{
		c.isRewinding = true;
		c.press = max(c.press, 12); // keeps going back after a fall is undone
		c.popped = [];
		c.echo = null;
		setSlow(false);
		playSound('timeback', 0.4);
	}
	if(c.isRewinding && (!wantsBack || c.charge <= 0 || c.history.length <= 1))
	{
		c.isRewinding = false;
		c.isTired = isHeld; // the button has to be let go first
		c.safe = 45;
		c.vx = 0;
		if(getEra(c.x) == 3 && c.popped.length > 10) // in the future the watch also makes an echo
		{
			c.echo = c.popped.reverse();
			c.echoTime = 0;
			playSound('timefast', 0.3);
		}
	}
	if(c.slow > 0)
	{
		c.slow += 1;
		c.charge -= 0.3;
		if(c.charge <= 0 || isFlying)
		{
			setSlow(false);
		}
	}
	else if(!c.isRewinding && c.dead == 0)
	{
		c.charge = min(100, c.charge + 0.4);
	}
	var rate = c.slow > 0 ? 0.22 : 1;
	c.rate += (rate - c.rate)*0.2;
}

function setSlow(isOn)
{
	if(isOn && chrono.slow == 0)
	{
		playSound('timeslow', 0.4);
	}
	else if(!isOn && chrono.slow > 0)
	{
		playSound('timefast', 0.35);
	}
	chrono.slow = isOn ? 1 : 0;
}

function rememberMoment() // saves this moment, so it can come back
{
	var c = chrono;
	c.history.push({x:c.x, y:c.y, vx:c.vx, vy:c.vy, facing:c.facing, isGrounded:c.isGrounded, isDucking:c.isDucking, flung:c.flung, ledge:c.ledge, energy:c.energy, sink:c.sink,
					clock:c.clock, load:c.load, crumble:c.crumble.slice(), down:c.down.slice(), doorOpen:c.doorOpen.slice()});
	if(c.history.length > TIME_HISTORY)
	{
		c.history.shift();
	}
}

function turnBackTime() // three moments every frame
{
	var c = chrono;
	var m = null;
	for(var i=0; i<3 && c.history.length > 0; i++)
	{
		m = c.history.pop();
		c.popped.push(m);
	}
	if(!m)
	{
		return;
	}
	c.x = m.x;
	c.y = m.y;
	c.vx = m.vx;
	c.vy = m.vy;
	c.facing = m.facing;
	c.isGrounded = m.isGrounded;
	c.isDucking = m.isDucking;
	c.flung = m.flung;
	c.ledge = m.ledge;
	c.energy = max(m.energy, 10);
	c.sink = m.sink;
	c.clock = m.clock;
	c.load = m.load;
	c.crumble = m.crumble.slice();
	c.down = m.down.slice();
	c.doorOpen = m.doorOpen.slice();
	c.dead = 0; // even a lost life comes back
	c.charge = max(0, c.charge - 0.6);
	isFalling = !c.isGrounded;
}

// ------------------------------
// Walking and jumping
// ------------------------------
function getSlam(gate) // 1 is open, 0 is shut
{
	var u = (chrono.clock + gate.off) % 82;
	return u < 36 ? 1 : (u < 41 ? 1 - (u - 36)/5 : (u < 72 ? 0 : (u - 72)/10));
}

function getTimeWalls() // everything solid right now
{
	var walls = chrono.solids.slice();
	for(var i=0; i<chrono.gates.length; i++)
	{
		walls.push({x:chrono.gates[i].x, y:560, w:40, h:440 - 112*getSlam(chrono.gates[i]), isGate:true});
	}
	for(var i=0; i<chrono.doors.length; i++)
	{
		if(chrono.doorOpen[i] < 0.6)
		{
			walls.push({x:chrono.doors[i].x, y:500, w:34, h:500});
		}
	}
	if(!timeProgress.evilBeaten)
	{
		walls.push({x:ARENA_RIGHT, y:300, w:44, h:700});
	}
	return walls;
}

function getLedges(clock) // things to stand on that move, always in the same order
{
	var ledges = [];
	for(var i=0; i<chrono.stones.length; i++)
	{
		var t = chrono.crumble[i] > 0 ? clock - chrono.crumble[i] : 0;
		var fallen = t > 40 && t < 330 ? (t - 40)*(t - 40)*0.12 : 0;
		ledges.push({x:chrono.stones[i], y:TIME_FLOOR + fallen, w:96, isGone:fallen > 14});
	}
	ledges.push({x:5490 + 315*zigzag(clock/250) - 92, y:880, w:184}); // the back of the mammoth
	for(var i=0; i<chrono.cars.length; i++)
	{
		var k = chrono.cars[i];
		ledges.push({x:k.c + k.r*zigzag(clock/k.half) - 68, y:k.y + 4*sin(clock*0.05 + i), w:136});
	}
	return ledges;
}

function moveTraveller()
{
	var c = chrono;
	var up = keyIsDown(UP_ARROW) || isHopping();
	var use = isUpHeld();
	var newUse = use && c.wasUse === false; // doors, levers and other things
	c.wasUse = use;
	var space = keyIsDown(32);
	var newUp = up && !c.wasUp;
	var newSpace = space && !c.wasSpace;
	c.wasUp = up;
	c.wasSpace = space;
	var before = getLedges(c.clock);
	c.clock += c.rate;
	var ledges = getLedges(c.clock);
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	c.facing = go != 0 ? go : c.facing;
	
	if(isFlying)
	{
		c.x += go*10;
		c.y = constrain(c.y + ((isDownHeld() ? 1 : 0) - (use ? 1 : 0))*7, 520, TIME_FLOOR);
		c.vy = 0;
		c.isGrounded = false;
		c.isDucking = false;
		c.ledge = -1;
		isFalling = true;
		for(var i=0; i<ERAS.length; i++) // flies straight on to the next age
		{
			if(go > 0 && i < ERAS.length - 1 && c.x > ERAS[i].to && c.x < ERAS[i + 1].from)
			{
				c.x = ERAS[i + 1].from + 20;
				followTraveller(1);
			}
			else if(go < 0 && i > 0 && c.x < ERAS[i].from && c.x > ERAS[i - 1].to)
			{
				c.x = ERAS[i - 1].to - 20;
				followTraveller(1);
			}
		}
		c.x = constrain(c.x, 20, 21980);
		return;
	}
	if(c.ledge >= 0) // moves along with the thing below
	{
		c.x += ledges[c.ledge].x - before[c.ledge].x;
		c.y = ledges[c.ledge].y;
	}
	c.isDucking = c.isGrounded && keyIsDown(DOWN_ARROW);
	if(c.flung > 0 && !c.isGrounded)
	{
		c.vx = constrain(c.vx + go*0.08, 7, 12.5);
	}
	else
	{
		var top = c.sink > 0 ? 2 : (c.isDucking ? 1.6 : 4.7);
		c.vx += (go*top - c.vx)*0.3;
	}
	if(newUse && useTimeThing())
	{
		return;
	}
	if((newUp || newSpace) && c.isGrounded)
	{
		c.vy = c.sink > 0 ? -7 : -JUMP_SPEED;
		c.isGrounded = false;
		c.ledge = -1;
		jumpSound.play();
	}
	if(!up && !space && c.vy < -4 && c.flung == 0)
	{
		c.vy = -4;
	}
	var boost = boostHop(c.y, c.isGrounded, GRAVITY, JUMP_SPEED*JUMP_SPEED/(2*GRAVITY));
	if(boost > 0)
	{
		c.vy = -boost;
	}
	c.vy = min(c.vy + GRAVITY, 13);
	
	var tall = c.isDucking ? 42 : 72;
	var walls = getTimeWalls();
	c.x += c.vx;
	for(var i=0; i<ERAS.length; i++) // the edges of every age
	{
		if(getEra(c.x) == i)
		{
			c.x = constrain(c.x, ERAS[i].from + 24, ERAS[i].to);
		}
	}
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 14 > w.x && c.x - 14 < w.x + w.w && c.y > w.y + 1 && c.y - tall < w.y + w.h)
		{
			if(w.isGate && c.y - tall > w.y + w.h - 40) // the gate came down on the player
			{
				hurtTraveller(20);
			}
			if(c.y - w.y < 18 && c.vy >= 0 && !w.isTar)
			{
				c.y = w.y;
				continue;
			}
			c.x = c.x < w.x + w.w/2 ? w.x - 14 : w.x + w.w + 14;
			c.vx = 0;
		}
	}
	var old_y = c.y;
	c.y += c.vy;
	c.isGrounded = false;
	c.ledge = -1;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 13 > w.x && c.x - 13 < w.x + w.w && c.y > w.y && c.y - tall < w.y + w.h)
		{
			if(c.vy >= 0 && old_y <= w.y + 14)
			{
				landTraveller(w.y);
			}
			else
			{
				c.y = max(c.y, w.y + w.h + tall);
				c.vy = max(0, c.vy);
			}
		}
	}
	for(var i=0; i<ledges.length && !c.isGrounded; i++) // these can only be stood on
	{
		var g = ledges[i];
		if(!g.isGone && c.x + 13 > g.x && c.x - 13 < g.x + g.w && c.vy >= 0 && c.y >= g.y && old_y <= g.y + 16)
		{
			landTraveller(g.y);
			c.ledge = i;
			if(i < 4 && (c.crumble[i] == 0 || c.clock - c.crumble[i] > 330))
			{
				c.crumble[i] = c.clock;
				playSound('stone', 0.15);
			}
		}
	}
	isFalling = !c.isGrounded;
	c.sink = c.x > PIT_LEFT - 5 && c.x < PIT_RIGHT + 5 && c.y > 1190 ? c.sink + 1 : 0;
	if(c.sink > 200)
	{
		loseToTime("Stuck in the tar!");
	}
	if(c.y > TIME_FLOOR + 90 && !(c.x > PIT_LEFT - 5 && c.x < PIT_RIGHT + 5))
	{
		loseToTime(getEra(c.x) == 1 ? "Into the tar!" : "Fell down!");
	}
}

function landTraveller(y)
{
	chrono.y = y;
	chrono.vy = 0;
	chrono.flung = 0;
	chrono.isGrounded = true;
}

function useTimeThing() // the Up key: time machines and levers
{
	var c = chrono;
	if(!c.isGrounded)
	{
		return false;
	}
	for(var i=0; i<c.machines.length; i++)
	{
		var m = c.machines[i];
		if(abs(c.x - m.x) < 46)
		{
			if((m.gear < 0 && timeProgress.hasWatch) || (m.gear >= 0 && timeProgress.gears[m.gear]))
			{
				c.travel = 1;
				c.travelTo = m.to;
				setSlow(false);
				playSound('portal', 0.45);
			}
			return true;
		}
	}
	if(isFightingEvil() && c.evil.hammer == 0 && (abs(c.x - 20110) < 44 || abs(c.x - 20790) < 44))
	{
		c.evil.hammer = 1;
		c.evil.side = c.x < HAMMER_X ? 0 : 1;
		playSound('lever', 0.45);
		return true;
	}
	return false;
}

function updateTravel()
{
	var c = chrono;
	c.travel += 1;
	if(c.travel == 50)
	{
		c.x = c.travelTo;
		c.y = getTimeFloor(c.x);
		c.vx = 0;
		c.vy = 0;
		c.history = [];
		c.echo = null;
		c.charge = 100;
		followTraveller(1);
		showTimeMessage(ERAS[getEra(c.x)].name);
	}
	if(c.travel > 95)
	{
		c.travel = 0;
		c.safe = 60;
	}
}

// ------------------------------
// Everything that happens in the ages
// ------------------------------
function updateTimeWorld()
{
	var c = chrono;
	c.safe = max(0, c.safe - 1);
	c.message = max(0, c.message - 1);
	for(var i=0; i<c.checkpoints.length; i++)
	{
		var k = c.checkpoints[i];
		if(c.x >= k && c.x < k + 700 && (!checkpoint.isReached || checkpoint.x_pos < k) && c.isGrounded && c.ledge < 0 && abs(c.y - getTimeFloor(k)) < 5)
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
		if(!k.isFound && abs(c.x - k.x_pos) < 34 && k.y_pos > c.y - 96 && k.y_pos < c.y + 30)
		{
			k.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!timeProgress.hasWatch && abs(c.x - 480) < 34)
	{
		timeProgress.hasWatch = true;
		showTimeMessage("The time watch! Tap: slow motion. Hold: turn back time");
		levelcompleteSound.play();
	}
	for(var i=0; i<3; i++)
	{
		if(!timeProgress.gears[i] && abs(c.x - GEAR_PLACES[i].x) < 34 && abs(c.y - 40 - GEAR_PLACES[i].y) < 50)
		{
			timeProgress.gears[i] = true;
			levelcompleteSound.play();
			showTimeMessage(i == 0 ? "A gear! Hold the watch to turn back time and get out" : "A gear! Take it to the time machine");
		}
	}
	updateShooters();
	updateTimeDangers();
	updateTimeDoors();
	
	if(c.isGrounded && c.ledge < 0 && abs(c.x - CATAPULT_X) < 30 && abs(c.vx) < 1.5) // the catapult throws the player over the wall
	{
		c.load += 1;
		if(c.load > 34)
		{
			c.load = -40;
			c.vx = 11.6;
			c.vy = -17;
			c.y -= 4;
			c.flung = 1;
			c.facing = 1;
			c.isGrounded = false;
			playSound('swoosh', 0.5);
			playSound('thud', 0.4);
		}
	}
	else
	{
		c.load = c.load < 0 ? c.load + 1 : 0;
	}
	if(c.energy <= 0)
	{
		loseToTime("Out of energy!");
	}
	if(!c.hasSignal && timeProgress.evilBeaten && c.x > 21455) // a small radio, level 8 is next
	{
		c.hasSignal = true;
		showTimeMessage("A radio call from the Moon: HELP, ALIENS!");
		playSound('portal', 0.35);
	}
	if(c.x > flagpole.x_pos - 15 && c.dead == 0 && isObjectiveDone())
	{
		flagpole.isReached = true;
		c.message = 0;
		setSlow(false);
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function getShot(i) // where the bone, arrow or laser of this enemy is now, or null
{
	var s = chrono.shooters[i];
	if(chrono.down[i] > 0)
	{
		return null;
	}
	var t = (chrono.clock + s.off) % s.period - 30; // the first 30 are the warning
	if(t < 0)
	{
		return null;
	}
	if(s.kind == 'caveman')
	{
		return t < 112 ? {x:s.x - 16 - 4*t, y:s.y - 56 - 4.6*t + 0.048*t*t, t:t} : null;
	}
	if(s.kind == 'archer')
	{
		return {x:s.x - 24 - 9.5*t, y:s.y - 52, t:t};
	}
	return t < 60 ? {x:s.x - 14 - 5.6*t, y:s.y - 14 + 2.3*t, t:t} : null;
}

function updateShooters()
{
	var c = chrono;
	for(var i=0; i<c.shooters.length; i++)
	{
		var s = c.shooters[i];
		if(c.down[i] > 0 || abs(s.x - c.x) > 900 || isFlying)
		{
			continue;
		}
		var shot = getShot(i);
		var tall = c.isDucking ? 42 : 72;
		if(shot && shot.t <= c.rate + 0.01)
		{
			playNear(s.kind == 'drone' ? 'laser' : 'swoosh', s.x, 0.25);
		}
		if(shot && abs(shot.x - c.x) < 18 && shot.y > c.y - tall && shot.y < c.y + 4)
		{
			hurtTraveller(15);
		}
		var top = s.kind == 'drone' ? s.y - 34 : s.y - 74;
		if(abs(s.x - c.x) < 30 && c.y > top && c.y - tall < s.y)
		{
			if(c.vy > 0 && c.y < top + 34) // jumped on its head
			{
				c.down[i] = max(1, c.clock);
				c.vy = -9;
				c.isGrounded = false;
				addTimeDust(s.x, s.y - 40, [255,240,200]);
				playSound('boing', 0.35);
				if(!c.paid[i])
				{
					c.paid[i] = true;
					game_score += 1;
					coinSound.play();
				}
			}
			else
			{
				hurtTraveller(15);
			}
		}
	}
}

function getBoulders()
{
	var list = [];
	for(var k=0; k<2; k++)
	{
		var t = (chrono.clock % 124) + k*124;
		var x = 5010 - 6*t;
		var y = TIME_FLOOR - 40;
		if(x < PIT_RIGHT) // it falls into the pit
		{
			y += (PIT_RIGHT - x)*(PIT_RIGHT - x)*0.012;
			x = PIT_RIGHT - (PIT_RIGHT - x)*0.5;
		}
		list.push({x:x, y:y});
	}
	return list;
}

function getFire() // the breath of the dragon: 0 is nothing, below 1 is the warning, 1 is fire
{
	var u = chrono.clock % 270;
	return u > 130 && u < 176 ? (u - 130)/47 : (u >= 176 && u < 250 ? 1 : 0);
}

function isBehindBlock()
{
	for(var i=0; i<chrono.solids.length; i++)
	{
		var s = chrono.solids[i];
		if(s.isBlock && chrono.x < s.x && s.x - chrono.x < 74 && chrono.y > TIME_FLOOR - 24)
		{
			return true;
		}
	}
	return false;
}

function isLaserOn(laser)
{
	return (chrono.clock + laser.off) % 62 < 38;
}

function getPterodactyl()
{
	return {x:6200 - 4.2*(chrono.clock % 330), y:812 + 7*sin(chrono.clock*0.08)};
}

function updateTimeDangers()
{
	var c = chrono;
	if(isFlying)
	{
		return;
	}
	var tall = c.isDucking ? 42 : 72;
	if(c.x > PIT_RIGHT - 20 && c.x < 5100)
	{
		var boulders = getBoulders();
		for(var i=0; i<boulders.length; i++)
		{
			if(dist(boulders[i].x, boulders[i].y, c.x, c.y - tall/2) < 56 && c.y < TIME_FLOOR + 5)
			{
				if(hurtTraveller(20))
				{
					c.vx = -8;
				}
			}
		}
		if(c.clock % 124 < c.rate)
		{
			playNear('stone', 5010, 0.4);
		}
	}
	var bird = getPterodactyl();
	if(abs(bird.x - c.x) < 34 && bird.y > c.y - tall - 6 && bird.y < c.y)
	{
		hurtTraveller(15);
	}
	var fire = getFire();
	if(c.x > 11000 && c.x < DRAGON_X - 10 && fire == 1 && c.y > TIME_FLOOR - 150 && !isBehindBlock())
	{
		hurtTraveller(25);
	}
	if(c.x > 10700 && c.x < 12100)
	{
		var u = c.clock % 270;
		if(u >= 130 && u < 130 + c.rate)
		{
			playSound('growl', 0.4);
		}
		if(u >= 176 && u < 176 + c.rate)
		{
			playSound('roar', 0.45);
		}
	}
	for(var i=0; i<c.lasers.length; i++)
	{
		if(abs(c.lasers[i].x - c.x) < 15 && isLaserOn(c.lasers[i]))
		{
			if(hurtTraveller(20))
			{
				playSound('laser', 0.4);
			}
		}
	}
	for(var i=0; i<c.gates.length; i++)
	{
		var u = (c.clock + c.gates[i].off) % 82;
		if(u >= 41 && u < 41 + c.rate)
		{
			playNear('clang', c.gates[i].x, 0.35);
		}
	}
}

function getEchoNow()
{
	return chrono.echo ? chrono.echo[floor(chrono.echoTime)] : null;
}

function updateTimeDoors() // open while somebody stands on the button: the player or the echo
{
	var c = chrono;
	if(c.echo)
	{
		c.echoTime += c.rate;
		if(c.echoTime >= c.echo.length)
		{
			c.echo = null;
			playSound('pop', 0.3);
		}
	}
	var e = getEchoNow();
	for(var i=0; i<c.doors.length; i++)
	{
		var b = c.doors[i].button;
		var isPressed = (abs(c.x - b) < 36 && c.isGrounded && !isFlying) || (e && abs(e.x - b) < 36 && e.isGrounded);
		var old = c.doorOpen[i];
		c.doorOpen[i] = constrain(old + (isPressed ? 0.08 : -0.05)*c.rate, 0, 1);
		if(isPressed && old == 0)
		{
			playSound('door', 0.4);
		}
		if(!isPressed && abs(c.x - c.doors[i].x - 17) < 32 && c.doorOpen[i] >= 0.55) // never closes on the player
		{
			c.doorOpen[i] = max(c.doorOpen[i], 0.65);
		}
	}
}

function addTimeDust(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		chrono.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function showTimeMessage(words)
{
	chrono.words = words;
	chrono.message = 230;
}

function hurtTraveller(amount)
{
	var c = chrono;
	if(c.safe > 0 || isFlying || c.dead > 0)
	{
		return false;
	}
	c.energy = max(0, c.energy - amount);
	c.safe = 75;
	c.hits.push({x:c.x, y:c.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function loseToTime(why)
{
	if(chrono.dead > 0 || isFlying)
	{
		return;
	}
	chrono.dead = 1;
	chrono.why = why;
	chrono.press = 0;
	setSlow(false);
	fallSound.play();
}

function updateTimeDeath() // there is a moment to turn back time and be saved
{
	var c = chrono;
	c.dead += 1;
	if(c.y > TIME_FLOOR && c.dead < 50)
	{
		c.y += 1.5;
	}
	if(c.dead > 125)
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

// ------------------------------
// The evil double. It walks exactly where the player walked and cannot be turned back.
// ------------------------------
function getEvils() // one double, or two when it is nearly beaten
{
	var e = chrono.evil;
	var list = [];
	if(e.away > 0 || timeProgress.evilBeaten || !isFightingEvil())
	{
		return list;
	}
	var delays = e.lives <= 2 ? [78, 150] : [78];
	for(var i=0; i<delays.length; i++)
	{
		var m = e.trail[e.trail.length - 1 - delays[i]];
		if(m)
		{
			list.push(m);
		}
	}
	return list;
}

function updateEvil()
{
	var c = chrono;
	var e = c.evil;
	if(timeProgress.evilBeaten)
	{
		e.gone += 1;
		return;
	}
	if(!isFightingEvil() || isFlying)
	{
		e.trail = [];
		return;
	}
	if(c.dead > 0)
	{
		return;
	}
	e.away = max(0, e.away - 1);
	e.hurt = max(0, e.hurt - 1);
	e.trail.push({x:c.x, y:c.y, facing:c.facing, isGrounded:c.isGrounded, isDucking:c.isDucking, vx:c.vx});
	if(e.trail.length > 200)
	{
		e.trail.shift();
	}
	var evils = getEvils();
	for(var i=0; i<evils.length; i++)
	{
		if(abs(evils[i].x - c.x) < 24 && abs(evils[i].y - c.y) < 56 && !c.isRewinding)
		{
			if(hurtTraveller(15))
			{
				playSound('laugh', 0.3);
			}
		}
	}
	if(e.hammer > 0)
	{
		e.hammer += 1;
		if(e.hammer == 13)
		{
			playSound('bell', 0.5);
			playSound('boom', 0.3);
			addTimeDust(HAMMER_X, TIME_FLOOR - 10, [255,220,140]);
			if(abs(c.x - HAMMER_X) < 66 && c.y > TIME_FLOOR - 80)
			{
				hurtTraveller(25);
			}
			for(var i=0; i<evils.length; i++)
			{
				if(abs(evils[i].x - HAMMER_X) < 78 && evils[i].y > TIME_FLOOR - 90)
				{
					hurtEvil(evils[i]);
					break;
				}
			}
		}
		if(e.hammer > 95)
		{
			e.hammer = 0;
		}
	}
	if(e.lives <= 3 && !timeProgress.evilBeaten) // pieces of the big clock fall down
	{
		e.junkWait -= c.rate;
		if(e.junkWait <= 0)
		{
			e.junk.push({x:constrain(c.x + c.vx*20, ARENA_LEFT + 60, ARENA_RIGHT - 40), time:0});
			e.junkWait = e.lives <= 2 ? 120 : 170;
		}
	}
	for(var i=e.junk.length-1; i>=0; i--)
	{
		var j = e.junk[i];
		j.time += c.isRewinding ? 0 : c.rate;
		var y = getJunkY(j);
		if(abs(j.x - c.x) < 32 && y > c.y - 80 && y < c.y)
		{
			hurtTraveller(15);
		}
		if(y > TIME_FLOOR - 16)
		{
			addTimeDust(j.x, TIME_FLOOR - 12, [230,190,90]);
			playSound('clang', 0.2);
			e.junk.splice(i, 1);
		}
	}
}

function getJunkY(j)
{
	return 430 + (j.time > 55 ? (j.time - 55)*(j.time - 55)*0.22 : 0);
}

function hurtEvil(where)
{
	var e = chrono.evil;
	e.lives -= 1;
	e.trail = [];
	e.away = 70;
	addTimeDust(where.x, where.y - 40, [190,90,255]);
	addTimeDust(where.x, where.y - 60, [120,50,200]);
	if(e.lives <= 0)
	{
		timeProgress.evilBeaten = true;
		e.gone = 1;
		e.junk = [];
		levelcompleteSound.play();
		showTimeMessage("You beat your evil double! Time is safe again");
		return;
	}
	playSound('squeak', 0.4);
	showTimeMessage(e.lives == 2 ? "Got him! But now there are two of them" : "Got him! " + e.lives + " more");
}

// ------------------------------
// Drawing the ages
// ------------------------------
function drawTimeWorld()
{
	var era = getEra(chrono.x);
	[drawLabBack, drawStoneBack, drawCastleBack, drawFutureBack, drawClockBack][era]();
	push();
	translate(scrollPos, -chrono.camera_y);
	drawTimeGround(era);
	[drawLab, drawStoneAge, drawMiddleAges, drawFuture, drawEndOfTime][era]();
	drawTimeLamps();
	for(var i=0; i<chrono.machines.length; i++)
	{
		if(isInView(chrono.machines[i].x, 160))
		{
			drawTimeMachine(chrono.machines[i]);
		}
	}
	for(var i=0; i<3; i++)
	{
		if(!timeProgress.gears[i] && isInView(GEAR_PLACES[i].x, 80))
		{
			var y = GEAR_PLACES[i].y + 5*sin(frameCount*0.06);
			drawGlow(GEAR_PLACES[i].x, y, 80, 160, 255, 150, 0.8);
			drawGearWheel(GEAR_PLACES[i].x, y, 21, frameCount*0.02, ERA_COLOURS[i]);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	if(!chrono.hasSignal && timeProgress.evilBeaten && isInView(21470, 60)) // the radio
	{
		var y = TIME_FLOOR - 40 + 3*sin(frameCount*0.07);
		drawGlow(21470, y, 60, 130, 170, 255, 0.8);
		fill(220,226,244);
		rect(21448, y - 14, 44, 30, 6);
		fill(255,140,40);
		ellipse(21460, y + 1, 16, 16);
		fill(60,66,108);
		rect(21473, y - 6, 14, 5, 2);
		rect(21473, y + 4, 14, 5, 2);
		rect(21486, y - 34, 3, 22);
	}
	drawShooters();
	drawTimePeople();
	drawTimePuffs();
	if(era == 4)
	{
		drawHammer();
	}
	drawTimeHints();
	pop();
	drawTimeEffects();
}

function drawSkyColours(top, middle, bottom)
{
	var g = drawingContext.createLinearGradient(0, 0, 0, height);
	g.addColorStop(0, top);
	g.addColorStop(0.6, middle);
	g.addColorStop(1, bottom);
	drawingContext.fillStyle = g;
	drawingContext.fillRect(0, 0, width, height);
	noStroke();
}

function farAway(i, space, slow) // the place on the screen of thing number i in the background
{
	var all = space*8;
	return (((i*space + scrollPos*slow) % all) + all) % all - space*1.5;
}

function getLift()
{
	return (560 - chrono.camera_y)*0.5;
}

function drawLabBack()
{
	drawSkyColours('#27304f', '#3b4a75', '#2a3354');
	fill(255,255,255,12);
	for(var x=(scrollPos*0.5) % 80 - 80; x<width; x+=80)
	{
		rect(x, 0, 3, height);
	}
	for(var y=20; y<height; y+=80)
	{
		rect(0, y, width, 3);
	}
}

function drawStoneBack()
{
	drawSkyColours('#7fc7d9', '#ffe3a3', '#ffcf8a');
	var lift = getLift();
	fill(255,250,214);
	ellipse(210, 110, 90, 90);
	var x = 660 + scrollPos*0.02 + 60; // a smoking volcano
	fill(150,120,130);
	quad(x - 230, 420 + lift, x + 230, 420 + lift, x + 46, 180 + lift, x - 46, 180 + lift);
	fill(255,120,60);
	quad(x - 46, 180 + lift, x + 46, 180 + lift, x + 26, 226 + lift, x - 14, 210 + lift);
	for(var i=0; i<6; i++)
	{
		var t = (chrono.clock*0.6 + i*30) % 180;
		fill(120,100,116, 150 - t*0.8);
		ellipse(x + t*0.5, 170 + lift - t, 40 + t*0.5, 34 + t*0.4);
	}
	fill(126,176,126); // hills
	for(var i=0; i<8; i++)
	{
		ellipse(farAway(i, 260, 0.1), 460 + lift, 420, 190);
	}
	for(var i=0; i<8; i+=2) // long neck dinosaurs far away
	{
		drawLongNeck(farAway(i, 300, 0.16), 440 + lift, i);
	}
	fill(92,148,98);
	for(var i=0; i<8; i++)
	{
		var tx = farAway(i, 190, 0.3);
		rect(tx - 7, 330 + lift, 14, 190);
		for(var j=0; j<5; j++)
		{
			push();
			translate(tx, 330 + lift);
			rotate(-2.9 + j*0.68);
			ellipse(44, 0, 96, 22);
			pop();
		}
	}
	rect(0, 480 + lift, width, 200);
}

function drawLongNeck(x, y, seed)
{
	var nod = 8*sin(chrono.clock*0.02 + seed);
	fill(98,140,130);
	ellipse(x, y - 30, 120, 62);
	rect(x - 42, y - 24, 17, 56, 6);
	rect(x + 24, y - 24, 17, 56, 6);
	triangle(x - 40, y - 48, x - 46, y - 18, x - 130, y + 6);
	stroke(98,140,130);
	strokeWeight(21);
	noFill();
	bezier(x + 40, y - 36, x + 74, y - 56, x + 70, y - 110, x + 86, y - 132 + nod);
	strokeWeight(1);
	noStroke();
	fill(98,140,130);
	ellipse(x + 98, y - 134 + nod, 44, 23);
	fill(30);
	ellipse(x + 100, y - 138 + nod, 5, 5);
}

function drawCastleBack()
{
	drawSkyColours('#7d9fd6', '#f3d7c4', '#e8c0a8');
	var lift = getLift();
	fill(255,255,255,150);
	for(var i=0; i<8; i++)
	{
		var cx = farAway(i, 230, 0.05);
		ellipse(cx, 90 + (i*43) % 100, 130, 28);
		ellipse(cx + 30, 78 + (i*43) % 100, 70, 34);
	}
	fill(170,168,196); // mountains
	for(var i=0; i<8; i++)
	{
		var mx = farAway(i, 240, 0.08);
		triangle(mx - 190, 450 + lift, mx + 190, 450 + lift, mx, 210 + lift + (i*37) % 80);
	}
	for(var i=0; i<8; i+=3) // castles far away
	{
		var x = farAway(i, 270, 0.15);
		fill(138,130,166);
		rect(x - 80, 300 + lift, 160, 160);
		rect(x - 104, 250 + lift, 44, 210);
		rect(x + 60, 250 + lift, 44, 210);
		rect(x - 24, 220 + lift, 48, 200);
		fill(190,86,96);
		triangle(x - 112, 252 + lift, x - 52, 252 + lift, x - 82, 196 + lift);
		triangle(x + 52, 252 + lift, x + 112, 252 + lift, x + 82, 196 + lift);
		triangle(x - 32, 222 + lift, x + 32, 222 + lift, x, 158 + lift);
	}
	fill(136,168,120);
	for(var i=0; i<8; i++)
	{
		ellipse(farAway(i, 250, 0.24), 500 + lift, 430, 150);
	}
	rect(0, 500 + lift, width, 200);
}

function drawFutureBack()
{
	drawSkyColours('#5bbce8', '#c9f2ff', '#f4fdff');
	var lift = getLift();
	for(var i=0; i<8; i++) // round white towers with gardens
	{
		var x = farAway(i, 210, 0.1);
		var h = 190 + (i*67) % 150;
		fill(206,232,242);
		rect(x - 34, 480 + lift - h, 68, h + 100, 34);
		fill(150,214,236);
		for(var j=0; j<4; j++)
		{
			rect(x - 24, 480 + lift - h + 40 + j*42, 48, 13, 6);
		}
		fill(130,206,150);
		ellipse(x, 480 + lift - h + 6, 78, 24);
		fill(232,246,250);
		ellipse(x, 480 + lift - h*0.5, 150, 22);
	}
	for(var i=0; i<8; i++) // little cars in the sky
	{
		var x = farAway(i, 200, 0.2) + ((chrono.clock*(i % 2 ? 1.6 : -1.2)) % 400);
		fill([255,120,255,140][i%4], [150,200,214,220][i%4], [130,240,110,170][i%4]);
		ellipse(x, 110 + (i*53) % 190 + lift, 44, 14);
		fill(255,255,255,200);
		arc(x, 106 + (i*53) % 190 + lift, 24, 20, PI, TWO_PI);
	}
	fill(186,226,214);
	rect(0, 520 + lift, width, 200);
}

function drawClockBack()
{
	drawSkyColours('#0d0b2b', '#33205e', '#5a2f7a');
	for(var i=0; i<70; i++)
	{
		fill(255,255,255, 120 + 100*sin(frameCount*0.04 + i));
		ellipse((i*173 + 40 + scrollPos*0.03 + 9000) % 1080 - 20, (i*97) % 420, 3, 3);
	}
	var lift = getLift();
	var x = 512 + (HAMMER_X + scrollPos - 512)*0.12; // a giant clock in the sky
	drawGlow(x, 230 + lift, 330, 255, 214, 140, 0.35);
	fill(60,42,96);
	ellipse(x, 230 + lift, 400, 400);
	fill(250,236,206);
	ellipse(x, 230 + lift, 356, 356);
	fill(84,60,120);
	for(var i=0; i<12; i++)
	{
		push();
		translate(x, 230 + lift);
		rotate(i*PI/6);
		rect(-4, -168, 8, i % 3 == 0 ? 32 : 17, 3);
		pop();
	}
	push();
	translate(x, 230 + lift);
	rotate(chrono.clock*0.004);
	rect(-7, -90, 14, 104, 6);
	pop();
	push();
	translate(x, 230 + lift);
	rotate(chrono.clock*0.048);
	rect(-4, -144, 8, 160, 4);
	pop();
	ellipse(x, 230 + lift, 26, 26);
	for(var i=0; i<8; i++) // gears that float around
	{
		drawGearWheel(farAway(i, 230, 0.2), 90 + (i*71) % 330 + lift, 18 + (i*13) % 26, chrono.clock*0.01*(i % 2 ? 1 : -1), [104,78,150]);
	}
}

function drawGearWheel(x, y, size, turn, c)
{
	push();
	translate(x, y);
	rotate(turn);
	noStroke();
	fill(c[0]*0.75, c[1]*0.75, c[2]*0.75);
	for(var i=0; i<8; i++)
	{
		rotate(PI/4);
		rect(-size*0.2, -size*1.25, size*0.4, size*0.5, 2);
	}
	fill(c[0], c[1], c[2]);
	ellipse(0, 0, size*2, size*2);
	fill(c[0]*0.55, c[1]*0.55, c[2]*0.55);
	ellipse(0, 0, size*0.8, size*0.8);
	pop();
}

function drawTimeGround(era)
{
	// {top, soil, darker soil, small things on the top}
	var c = [[[126,142,178],[78,90,124],[66,78,110]], [[120,178,84],[150,104,70],[128,86,60]], [[112,168,92],[128,120,136],[108,102,120]],
			 [[236,246,250],[150,190,208],[128,170,192]], [[214,178,96],[84,62,120],[68,50,102]]][era];
	noStroke();
	for(var i=0; i<chrono.solids.length; i++)
	{
		var s = chrono.solids[i];
		var left = max(s.x, -scrollPos - 30);
		var right = min(s.x + s.w, -scrollPos + width + 30);
		if(right <= left || s.isTar || s.isBlock)
		{
			continue;
		}
		fill(c[1][0], c[1][1], c[1][2]);
		rect(left, s.y, right - left, s.h);
		fill(c[2][0], c[2][1], c[2][2]);
		for(var x=ceil(left/90)*90; x<right - 50; x+=90)
		{
			rect(x, s.y + 40 + (x/90 % 3)*24, 44, 13, era == 3 ? 6 : 3);
			rect(x + 40, s.y + 118, 40, 13, 3);
		}
		fill(c[0][0], c[0][1], c[0][2]);
		rect(left, s.y, right - left, 15);
		if(era == 1 || era == 2)
		{
			for(var x=ceil(left/26)*26; x<right - 8; x+=26)
			{
				triangle(x, s.y + 2, x + 9, s.y + 2, x + 5 + 2*sin(chrono.clock*0.05 + x), s.y - 9);
			}
		}
		else
		{
			fill(255,255,255,70);
			rect(left, s.y, right - left, 4);
		}
	}
}

function drawTimeLamps() // hourglasses that save the place
{
	for(var i=0; i<chrono.checkpoints.length; i++)
	{
		var x = chrono.checkpoints[i] + 40;
		var y = getTimeFloor(chrono.checkpoints[i]);
		if(!isInView(x, 80))
		{
			continue;
		}
		var isOn = checkpoint.isReached && checkpoint.x_pos >= chrono.checkpoints[i];
		if(isOn)
		{
			drawGlow(x, y - 34, 70, 255, 226, 130, 0.8);
		}
		noStroke();
		fill(120,84,60);
		rect(x - 17, y - 62, 34, 7, 3);
		rect(x - 17, y - 7, 34, 8, 3);
		fill(214,238,250,210);
		triangle(x - 13, y - 55, x + 13, y - 55, x, y - 29);
		triangle(x - 13, y - 7, x + 13, y - 7, x, y - 33);
		fill(isOn ? color(255,206,80) : color(150,150,160));
		triangle(x - 9, y - 7, x + 9, y - 7, x, y - 21);
	}
}

function drawTimeMachine(m)
{
	var isReady = (m.gear < 0 && timeProgress.hasWatch) || (m.gear >= 0 && timeProgress.gears[m.gear]);
	var y = TIME_FLOOR;
	push();
	translate(m.x, y);
	noStroke();
	if(isReady)
	{
		drawGlow(0, -80, 150, 120, 226, 255, 0.6);
	}
	fill(70,56,90);
	rect(-74, -14, 148, 16, 5);
	fill(150,100,66);
	rect(-62, -150, 16, 138, 5);
	rect(46, -150, 16, 138, 5);
	rect(-66, -166, 132, 20, 9);
	fill(226,186,90);
	rect(-66, -158, 132, 5);
	if(isReady) // the door to another time
	{
		for(var i=5; i>0; i--)
		{
			fill(60 + i*30, 120 + i*22, 255, 210);
			push();
			translate(0, -78);
			rotate(frameCount*0.03*(i % 2 ? 1 : -1) + i);
			ellipse(0, 0, 16*i + 8, 19*i + 8);
			pop();
		}
	}
	else
	{
		fill(40,34,56);
		rect(-46, -146, 92, 132);
		fill(255,255,255,60);
		textAlign(CENTER);
		textSize(44);
		textFont("Georgia");
		text("?", 0, -66);
	}
	drawGearWheel(-54, -84, 15, isReady ? frameCount*0.05 : 0, [214,160,70]);
	drawGearWheel(54, -100, 19, isReady ? -frameCount*0.04 : 0, [226,186,90]);
	fill(250,240,214);
	ellipse(0, -178, 46, 46);
	stroke(70,56,90);
	strokeWeight(4);
	line(0, -178, 14*cos(frameCount*(isReady ? 0.2 : 0)), -178 + 14*sin(frameCount*(isReady ? 0.2 : 0)));
	line(0, -178, 0, -190);
	strokeWeight(1);
	noStroke();
	if(m.gear >= 0)
	{
		if(isReady)
		{
			drawGearWheel(0, -140, 13, frameCount*0.06, ERA_COLOURS[m.gear]);
		}
	}
	pop();
}

function drawLab()
{
	noStroke();
	for(var i=0; i<2; i++) // blackboards
	{
		fill(130,90,64);
		rect(130 + i*330, 700, 230, 134, 5);
		fill(46,84,72);
		rect(138 + i*330, 708, 214, 118);
	}
	fill(230,246,238);
	push();
	textFont("Georgia");
	textSize(26);
	text("E = mc" + String.fromCharCode(178), 170, 756);
	textSize(17);
	text("past + watch = now", 170, 798);
	pop();
	drawGearWheel(520, 766, 25, frameCount*0.01, [230,246,238]);
	drawGearWheel(574, 782, 17, -frameCount*0.015, [230,246,238]);
	fill(150,110,80); // a table with bottles
	rect(190, 930, 150, 11, 3);
	rect(200, 940, 9, 60);
	rect(322, 940, 9, 60);
	for(var i=0; i<3; i++)
	{
		fill([120,250,150][i], [220,150,170][i], [160,190,250][i]);
		triangle(206 + i*42, 930, 238 + i*42, 930, 222 + i*42, 892);
		fill(255,255,255,150);
		ellipse(222 + i*42 + 3*sin(frameCount*0.1 + i), 884 - (frameCount*0.6 + i*20) % 40, 6, 6);
	}
	drawProfessor(400, TIME_FLOOR);
	if(!timeProgress.hasWatch)
	{
		fill(196,200,220);
		rect(462, 960, 36, 41, 4);
		drawGlow(480, 930, 70, 160, 230, 255, 0.8);
		drawTimeWatch(480, 930 + 4*sin(frameCount*0.07), 1.3);
	}
}

function drawTimeWatch(x, y, size)
{
	noStroke();
	fill(226,186,90);
	rect(x - 4*size, y - 21*size, 8*size, 8*size, 2);
	ellipse(x, y, 31*size, 31*size);
	fill(250,250,255);
	ellipse(x, y, 23*size, 23*size);
	stroke(60,50,90);
	strokeWeight(2*size);
	var turn = chrono.isRewinding ? -frameCount*0.6 : chrono.clock*0.06;
	line(x, y, x + 8*size*cos(turn), y + 8*size*sin(turn));
	line(x, y, x + 5*size*cos(turn*0.2), y + 5*size*sin(turn*0.2));
	strokeWeight(1);
	noStroke();
}

function drawProfessor(x, y)
{
	noStroke();
	fill(70,60,84);
	rect(x - 9, y - 20, 7, 20);
	rect(x + 2, y - 20, 7, 20);
	fill(246,248,252);
	quad(x - 12, y - 54, x + 12, y - 54, x + 16, y - 16, x - 16, y - 16);
	rect(x + 11, y - 52, 8, 24, 4);
	rect(x - 19, y - 52, 8, 24, 4);
	fill(80,180,200);
	triangle(x - 6, y - 54, x + 6, y - 54, x, y - 38);
	fill(240,196,156);
	ellipse(x, y - 64, 25, 25);
	fill(240,240,244); // wild white hair
	ellipse(x - 13, y - 68, 15, 18);
	ellipse(x + 13, y - 68, 15, 18);
	ellipse(x - 6, y - 78, 15, 13);
	ellipse(x + 7, y - 78, 15, 13);
	stroke(50,40,60);
	strokeWeight(2);
	noFill();
	ellipse(x - 5, y - 65, 9, 9);
	ellipse(x + 6, y - 65, 9, 9);
	strokeWeight(1);
	noStroke();
}

// ------------------------------
// The Stone Age
// ------------------------------
function drawTar(from, to, y)
{
	if(to + scrollPos < 0 || from + scrollPos > width)
	{
		return;
	}
	noStroke();
	fill(42,32,40);
	rect(from, y, to - from, 400);
	fill(72,56,66);
	rect(from, y, to - from, 6);
	for(var x=from + 30; x<to - 20; x+=74) // bubbles
	{
		var t = (chrono.clock*0.5 + x) % 60;
		fill(84,66,78);
		ellipse(x, y + 5, t*0.45, t*0.4);
	}
}

function drawStoneAge()
{
	drawTar(2900, 3520, TIME_FLOOR + 34);
	drawTar(5080, 5900, TIME_FLOOR + 34);
	noStroke();
	if(isInView(3830, 200)) // the deep pit
	{
		fill(96,66,56);
		rect(PIT_LEFT, TIME_FLOOR, 140, 260);
		fill(84,56,48);
		for(var i=0; i<4; i++)
		{
			rect(PIT_LEFT + 10 + (i % 2)*54, TIME_FLOOR + 24 + i*52, 56, 12, 4);
		}
		drawTar(PIT_LEFT, PIT_RIGHT, 1226);
		fill(250,240,220); // a warning made of bones
		push();
		translate(3724, TIME_FLOOR);
		rect(-3, -56, 6, 56);
		rect(-26, -62, 54, 27, 5);
		fill(150,40,40);
		textAlign(CENTER);
		textStyle(BOLD);
		textFont("Tahoma");
		textSize(15);
		text("DEEP!", 1, -43);
		pop();
	}
	var ledges = getLedges(chrono.clock);
	for(var i=0; i<4; i++) // stones that crumble
	{
		var g = ledges[i];
		if(!isInView(g.x, 160) || g.y > 1300)
		{
			continue;
		}
		var t = chrono.crumble[i] > 0 ? chrono.clock - chrono.crumble[i] : 999;
		var shake = t < 40 ? 2*sin(t*2) : 0;
		fill(150,140,136);
		quad(g.x + shake, g.y, g.x + g.w + shake, g.y, g.x + g.w - 16 + shake, g.y + 50, g.x + 16 + shake, g.y + 50);
		fill(186,176,168);
		rect(g.x + shake, g.y, g.w, 12, 5);
		if(t < 330)
		{
			stroke(80,70,70);
			strokeWeight(3);
			line(g.x + 40 + shake, g.y, g.x + 52 + shake, g.y + 26);
			line(g.x + 52 + shake, g.y + 26, g.x + 44 + shake, g.y + 48);
			strokeWeight(1);
			noStroke();
		}
	}
	if(isInView(2300, 200)) // a cave with paintings
	{
		fill(140,116,104);
		arc(2300, TIME_FLOOR, 300, 330, PI, TWO_PI);
		fill(66,48,50);
		arc(2300, TIME_FLOOR, 170, 220, PI, TWO_PI);
		stroke(190,80,50);
		strokeWeight(4);
		noFill();
		ellipse(2208, 900, 26, 17);
		line(2198, 908, 2196, 920);
		line(2216, 908, 2218, 920);
		line(2392, 890, 2392, 910);
		line(2382, 896, 2402, 896);
		ellipse(2392, 884, 9, 9);
		strokeWeight(1);
		noStroke();
	}
	if(isInView(5010, 200)) // the stone head that spits out boulders
	{
		fill(134,124,128);
		rect(4950, 790, 128, 212, 34);
		fill(104,94,100);
		rect(4962, 826, 44, 17, 6);
		rect(5022, 826, 44, 17, 6);
		fill(255,150,60);
		ellipse(4986, 846, 19, 19);
		ellipse(5044, 846, 19, 19);
		fill(44,32,38);
		rect(4950, 902, 92, 98, 26);
	}
	if(chrono.x > 3600 && chrono.x < 5500)
	{
		var boulders = getBoulders();
		for(var i=0; i<boulders.length; i++)
		{
			var b = boulders[i];
			if(b.y > 1300)
			{
				continue;
			}
			push();
			translate(b.x, b.y);
			rotate(b.x*0.024);
			fill(128,114,112);
			ellipse(0, 0, 84, 84);
			fill(156,142,136);
			ellipse(-8, -10, 58, 54);
			fill(110,96,98);
			ellipse(14, 12, 17, 13);
			ellipse(-20, 8, 11, 11);
			pop();
		}
	}
	drawMammoth(ledges[4]);
	var bird = getPterodactyl();
	if(isInView(bird.x, 100) && chrono.x > 4700)
	{
		var flap = 24*sin(chrono.clock*0.16);
		fill(186,110,86);
		triangle(bird.x - 6, bird.y, bird.x + 16, bird.y, bird.x + 34, bird.y - 26 - flap);
		triangle(bird.x - 14, bird.y, bird.x + 8, bird.y, bird.x - 4, bird.y - 42 - flap);
		ellipse(bird.x, bird.y, 46, 16);
		triangle(bird.x - 20, bird.y - 8, bird.x - 20, bird.y + 6, bird.x - 54, bird.y + 2);
		triangle(bird.x - 18, bird.y - 10, bird.x - 12, bird.y, bird.x + 10, bird.y - 18);
		fill(30);
		ellipse(bird.x - 21, bird.y - 3, 4, 4);
	}
}

function drawMammoth(g)
{
	if(!isInView(g.x + 90, 240))
	{
		return;
	}
	var way = floor(chrono.clock/250) % 2 == 0 ? 1 : -1;
	push();
	translate(g.x + 92, g.y);
	scale(way, 1);
	noStroke();
	fill(110,72,54);
	for(var i=0; i<4; i++)
	{
		rect(-76 + i*42 + 6*sin(chrono.clock*0.09 + i*1.6), 74, 27, 92, 8);
	}
	fill(136,92,68);
	rect(-94, 0, 188, 106, 40);
	fill(120,80,60);
	for(var i=0; i<9; i++) // long fur
	{
		triangle(-88 + i*20, 92, -66 + i*20, 92, -78 + i*20, 122);
	}
	fill(150,104,78);
	rect(-88, 0, 176, 14, 7);
	fill(136,92,68);
	ellipse(100, 34, 82, 84);
	ellipse(98, 0, 46, 32);
	stroke(136,92,68);
	strokeWeight(22);
	noFill();
	bezier(132, 44, 156, 70, 146, 112, 166, 124 + 6*sin(chrono.clock*0.08));
	stroke(250,240,214);
	strokeWeight(10);
	bezier(118, 66, 134, 100, 164, 92, 172, 66);
	strokeWeight(1);
	noStroke();
	fill(110,72,54);
	ellipse(82, 40, 38, 52);
	fill(20);
	ellipse(116, 24, 7, 8);
	pop();
}

// ------------------------------
// The Middle Ages
// ------------------------------
function drawMiddleAges()
{
	noStroke();
	if(isInView(9170, 700)) // the castle with the slamming gates
	{
		fill(150,144,164);
		rect(8920, 660, 500, 342);
		fill(168,162,182);
		for(var y=676; y<1000; y+=42)
		{
			for(var x=8930; x<9400; x+=66)
			{
				rect(x + (floor(y/42) % 2)*24, y, 50, 24, 3);
			}
		}
		for(var i=0; i<9; i++)
		{
			fill(150,144,164);
			rect(8920 + i*58, 632, 36, 34);
		}
		for(var i=0; i<3; i++)
		{
			var gx = chrono.gates[i].x;
			fill(70,60,84);
			rect(gx - 30, 860, 100, 142);
			arc(gx + 20, 862, 100, 80, PI, TWO_PI);
			var bottom = TIME_FLOOR - 112*getSlam(chrono.gates[i]);
			fill(94,84,100);
			for(var j=0; j<3; j++)
			{
				rect(gx + 2 + j*14, bottom - 150, 8, 140);
				triangle(gx + 1 + j*14, bottom - 12, gx + 11 + j*14, bottom - 12, gx + 6 + j*14, bottom);
			}
			rect(gx - 2, bottom - 120, 44, 8);
			rect(gx - 2, bottom - 60, 44, 8);
			fill(196,60,70); // banners
			rect(gx + 88, 700, 30, 70);
			triangle(gx + 88, 770, gx + 118, 770, gx + 103, 786);
		}
	}
	if(isInView(10130, 400)) // the moat
	{
		fill(70,130,190);
		rect(9850, TIME_FLOOR + 40, 550, 400);
		fill(130,190,230);
		for(var i=0; i<7; i++)
		{
			ellipse(9890 + i*76 + 8*sin(chrono.clock*0.05 + i), TIME_FLOOR + 46, 44, 6);
		}
	}
	drawCatapult();
	if(isInView(10550, 300)) // the tower
	{
		fill(140,134,156);
		for(var i=0; i<6; i++)
		{
			rect(10404 + i*52, 758 + 24, 32, 4);
		}
		fill(70,60,84);
		rect(10530, 850, 36, 60, 18);
		rect(10440, 920, 30, 50, 15);
		rect(10630, 920, 30, 50, 15);
	}
	for(var i=0; i<chrono.solids.length; i++) // stone shields to hide behind
	{
		var s = chrono.solids[i];
		if(s.isBlock && isInView(s.x, 100))
		{
			fill(130,124,140);
			rect(s.x, s.y, s.w, s.h, 6);
			fill(164,158,176);
			rect(s.x + 5, s.y + 5, s.w - 10, 28, 4);
			rect(s.x + 5, s.y + 40, s.w - 10, 28, 4);
			fill(80,60,66);
			rect(s.x + s.w - 7, s.y + 4, 7, s.h - 6, 3);
		}
	}
	drawDragon();
}

function drawCatapult()
{
	if(!isInView(CATAPULT_X, 160))
	{
		return;
	}
	var pull = chrono.load < 0 ? 1.25 : 0;
	push();
	translate(CATAPULT_X, TIME_FLOOR);
	noStroke();
	fill(110,72,50);
	ellipse(-10, -12, 32, 32);
	ellipse(84, -12, 32, 32);
	fill(150,100,66);
	rect(-26, -28, 130, 13, 4);
	quad(60, -28, 74, -28, 70, -84, 58, -84);
	push();
	translate(66, -34);
	rotate(pull);
	fill(170,118,78);
	rect(-84, 14, 90, 9, 4);
	fill(110,72,50);
	rect(-94, 18, 56, 10, 5);
	pop();
	if(chrono.load > 0) // counts down
	{
		fill(255,220,90);
		rect(-30, 8, 60*chrono.load/34, 7, 3);
	}
	pop();
}

function drawDragon()
{
	if(!isInView(DRAGON_X + 120, 900))
	{
		return;
	}
	var fire = getFire();
	var breathe = 5*sin(chrono.clock*0.04);
	push();
	translate(DRAGON_X, TIME_FLOOR);
	noStroke();
	fill(255,214,80); // its treasure
	for(var i=0; i<16; i++)
	{
		ellipse(130 + (i*47) % 260, -4 - (i % 4)*8, 24, 17);
	}
	fill(150,50,60); // wing
	quad(150, -150, 300, -290 + breathe, 330, -180 + breathe, 230, -110);
	fill(176,64,70);
	quad(150, -150, 260, -310 + breathe, 270, -200 + breathe, 200, -110);
	fill(92,140,84);
	stroke(92,140,84);
	strokeWeight(38);
	noFill();
	bezier(300, -46, 380, -20, 420, -50, 440, -96);
	strokeWeight(52);
	bezier(110, -100, 70, -140, 60, -190, 20, -176);
	strokeWeight(1);
	noStroke();
	fill(92,140,84);
	ellipse(210, -80, 250, 150 + breathe);
	fill(206,214,140);
	ellipse(190, -52, 180, 84);
	fill(74,116,70);
	for(var i=0; i<6; i++) // spikes
	{
		triangle(130 + i*30, -146 + abs(i - 2)*7, 158 + i*30, -146 + abs(i - 2)*7, 146 + i*30, -176 + abs(i - 2)*7);
	}
	fill(92,140,84); // the head
	ellipse(12, -184, 74, 56);
	rect(-52, -186, 70, 28, 12);
	push();
	translate(6, -160);
	rotate(fire > 0 ? -0.25*min(1, fire*1.4) : 0);
	rect(-54, -4, 62, 15, 7);
	pop();
	fill(250,240,214);
	triangle(20, -208, 34, -206, 40, -236);
	triangle(-2, -210, 12, -210, 12, -236);
	fill(255,230,90);
	ellipse(-2, -194, 17, 17);
	fill(30);
	ellipse(-4, -194, fire > 0 ? 4 : 8, 13);
	fill(50,80,50);
	ellipse(-44, -180, 6, 5);
	pop();
	if(fire > 0 && fire < 1) // smoke first
	{
		for(var i=0; i<5; i++)
		{
			fill(90,80,90, 170);
			ellipse(DRAGON_X - 60 - i*13, TIME_FLOOR - 184 - ((chrono.clock + i*9) % 40), 16 + i*3, 15 + i*3);
		}
		drawWarning(DRAGON_X - 30, TIME_FLOOR - 250);
	}
	else if(fire == 1)
	{
		for(var i=0; i<60; i++)
		{
			var t = ((i*23 + chrono.clock*7) % 660)/660;
			var y = TIME_FLOOR - 158 + min(1, t*2.4)*112 + 26*sin(i*2.1 + chrono.clock*0.2);
			fill(255, 210 - 150*t, 60, 220 - 90*t);
			ellipse(DRAGON_X - 50 - t*640, y, 40 + 56*t, 36 + 50*t);
		}
		drawGlow(DRAGON_X - 300, TIME_FLOOR - 60, 330, 255, 150, 50, 0.4);
	}
}

// ------------------------------
// The future
// ------------------------------
function drawFuture()
{
	noStroke();
	for(var i=0; i<chrono.doors.length; i++)
	{
		var d = chrono.doors[i];
		var open = chrono.doorOpen[i];
		if(isInView(d.button, 100))
		{
			var isDown = open > 0.05;
			drawGlow(d.button, TIME_FLOOR - 6, 80, isDown ? 120 : 255, isDown ? 255 : 160, 140, 0.6);
			fill(90,120,150);
			rect(d.button - 44, TIME_FLOOR - 7, 88, 9, 4);
			fill(isDown ? color(110,240,150) : color(255,120,120));
			rect(d.button - 34, TIME_FLOOR - (isDown ? 9 : 14), 68, 9, 4);
			stroke(isDown ? color(110,240,150) : color(255,120,120));
			strokeWeight(4);
			line(d.button + 46, TIME_FLOOR + 7, d.x, TIME_FLOOR + 7); // the wire
			strokeWeight(1);
			noStroke();
		}
		if(isInView(d.x, 120))
		{
			fill(140,176,200);
			rect(d.x - 14, 500, 62, 300);
			fill(110,150,180);
			rect(d.x - 20, 786, 74, 24, 8);
			fill(96,220,250, 210);
			rect(d.x, 806, 34, 194*(1 - open));
			fill(240,252,255);
			for(var j=0; j<5; j++)
			{
				if(j*40 < 194*(1 - open) - 12)
				{
					rect(d.x + 5, 816 + j*40, 24, 5, 2);
				}
			}
		}
	}
	for(var i=0; i<chrono.lasers.length; i++)
	{
		var x = chrono.lasers[i].x;
		if(!isInView(x, 80))
		{
			continue;
		}
		var u = (chrono.clock + chrono.lasers[i].off) % 62;
		if(u < 38)
		{
			drawGlow(x, 880, 90, 255, 70, 110, 0.4);
			fill(255,80,120,150);
			rect(x - 9, 690, 18, 310);
			fill(255,230,240);
			rect(x - 3, 690, 6, 310);
		}
		else if(u > 53)
		{
			fill(255,80,120, 120);
			rect(x - 1, 690, 2, 310);
		}
		fill(90,110,140);
		rect(x - 20, 664, 40, 30, 8);
		rect(x - 20, TIME_FLOOR - 7, 40, 9, 3);
	}
	var ledges = getLedges(chrono.clock);
	for(var i=0; i<3; i++) // flying cars
	{
		var g = ledges[5 + i];
		if(!isInView(g.x + 68, 160))
		{
			continue;
		}
		var c = [[255,140,120], [255,206,90], [140,220,150]][i];
		drawGlow(g.x + 68, g.y + 44, 80, 120, 230, 255, 0.7);
		fill(c[0], c[1], c[2]);
		rect(g.x, g.y, g.w, 32, 15);
		fill(255,255,255,150);
		rect(g.x + 8, g.y + 3, g.w - 16, 6, 3);
		fill(170,230,250);
		rect(g.x + 34, g.y + 12, 68, 13, 6);
		fill(80,100,130);
		ellipse(g.x + 28, g.y + 32, 32, 13);
		ellipse(g.x + g.w - 28, g.y + 32, 32, 13);
		fill(255,250,200);
		ellipse(g.x + 5, g.y + 16, 9, 11);
		ellipse(g.x + g.w - 5, g.y + 16, 9, 11);
	}
	for(var i=0; i<6; i++) // round trees
	{
		var x = [14150, 14380, 14760, 16590, 17250, 17620][i];
		if(isInView(x, 80))
		{
			fill(170,190,206);
			rect(x - 5, 920, 10, 80);
			fill(120,206,150);
			ellipse(x, 900, 70, 70);
			fill(150,226,170);
			ellipse(x - 10, 890, 36, 34);
		}
	}
}

// ------------------------------
// Enemies
// ------------------------------
function drawShooters()
{
	var c = chrono;
	for(var i=0; i<c.shooters.length; i++)
	{
		var s = c.shooters[i];
		if(!isInView(s.x, 700))
		{
			continue;
		}
		var t = (c.clock + s.off) % s.period;
		var isAiming = t < 30 && c.down[i] == 0;
		push();
		translate(s.x, s.y);
		noStroke();
		if(c.down[i] > 0) // flat, with stars
		{
			if(s.kind == 'drone')
			{
				translate(0, min(TIME_FLOOR - s.y - 8, (c.clock - c.down[i])*4));
			}
			scale(1.3, 0.3);
		}
		if(s.kind == 'caveman')
		{
			fill(214,160,116);
			rect(-10, -20, 8, 20, 3);
			rect(3, -20, 8, 20, 3);
			fill(196,130,60); // fur
			quad(-13, -52, 13, -52, 18, -16, -18, -16);
			fill(120,74,40);
			ellipse(-6, -36, 7, 6);
			ellipse(6, -28, 7, 6);
			ellipse(8, -44, 6, 5);
			fill(214,160,116);
			rect(isAiming ? -20 : -19, isAiming ? -80 : -50, 8, 28, 4);
			rect(12, -50, 8, 26, 4);
			ellipse(0, -62, 26, 26);
			fill(80,48,36); // hair and beard
			arc(0, -65, 32, 28, PI, TWO_PI);
			arc(0, -58, 24, 24, 0, PI);
			fill(214,160,116);
			rect(-8, -62, 16, 7, 3);
			fill(20);
			ellipse(-6, -65, 4, 5);
			ellipse(4, -65, 4, 5);
			if(isAiming)
			{
				drawBone(-16, -88, 0.5);
			}
		}
		else if(s.kind == 'archer')
		{
			fill(96,86,80);
			rect(-9, -20, 7, 20);
			rect(3, -20, 7, 20);
			fill(70,110,80);
			quad(-12, -52, 12, -52, 15, -17, -15, -17);
			fill(236,190,150);
			ellipse(0, -62, 24, 24);
			fill(70,110,80); // hood
			arc(0, -63, 31, 34, PI*0.95, TWO_PI + 0.2);
			triangle(2, -78, 15, -66, 22, -80);
			fill(20);
			ellipse(-7, -62, 4, 5);
			ellipse(1, -62, 4, 5);
			noFill();
			stroke(130,84,50);
			strokeWeight(4);
			arc(-16, -50, 22, 56, PI*0.5, PI*1.5);
			stroke(240);
			strokeWeight(1.5);
			var pull = isAiming ? t*0.35 : 0;
			line(-16, -78, -16 + pull, -50);
			line(-16 + pull, -50, -16, -22);
			strokeWeight(1);
			noStroke();
			if(isAiming)
			{
				drawArrow(-24 + pull, -52);
			}
		}
		else
		{
			translate(0, c.down[i] > 0 ? 0 : 6*sin(c.clock*0.06));
			fill(236,244,250);
			ellipse(0, -14, 54, 34);
			fill(60,80,110);
			ellipse(-8, -14, 32, 22);
			fill(isAiming ? color(255,80,90) : color(110,230,255));
			ellipse(-10, -14, 13, 13);
			fill(150,176,196);
			rect(-34, -34, 26, 5, 2);
			rect(8, -34, 26, 5, 2);
		}
		pop();
		var shot = getShot(i);
		if(shot)
		{
			if(s.kind == 'caveman')
			{
				drawBone(shot.x, shot.y, -shot.t*0.22);
			}
			else if(s.kind == 'archer')
			{
				drawArrow(shot.x, shot.y);
			}
			else
			{
				push();
				translate(shot.x, shot.y);
				rotate(-0.39);
				fill(255,70,110);
				rect(-17, -4, 34, 8, 4);
				fill(255,220,230);
				rect(-12, -2, 24, 4, 2);
				pop();
			}
		}
		if(isAiming && isInView(s.x, 0))
		{
			drawWarning(s.x, s.y - (s.kind == 'drone' ? 52 : 100));
		}
	}
}

function drawBone(x, y, turn)
{
	push();
	translate(x, y);
	rotate(turn);
	noStroke();
	fill(252,246,226);
	rect(-15, -3, 30, 7, 3);
	ellipse(-15, -4, 9, 9);
	ellipse(-15, 5, 9, 9);
	ellipse(15, -4, 9, 9);
	ellipse(15, 5, 9, 9);
	pop();
}

function drawArrow(x, y)
{
	noStroke();
	fill(140,92,56);
	rect(x - 14, y - 2, 40, 4);
	fill(190,196,210);
	triangle(x - 14, y - 6, x - 14, y + 6, x - 26, y);
	fill(220,70,70);
	triangle(x + 18, y - 2, x + 30, y - 8, x + 26, y);
	triangle(x + 18, y + 2, x + 30, y + 8, x + 26, y);
}

// ------------------------------
// The end of time
// ------------------------------
function drawEndOfTime()
{
	noStroke();
	fill(70,50,108);
	rect(ARENA_LEFT - 60, 300, 44, 702);
	if(chrono.evil.gone < 60)
	{
		var open = min(1, chrono.evil.gone/60);
		fill(96,72,140);
		rect(ARENA_RIGHT, 300, 44, 702*(1 - open));
		fill(226,186,90);
		for(var i=0; i<8; i++)
		{
			if(i*90 < 660*(1 - open))
			{
				ellipse(ARENA_RIGHT + 22, 350 + i*90, 13, 13);
			}
		}
	}
	for(var i=0; i<2; i++) // levers
	{
		var x = i == 0 ? 20110 : 20790;
		var isPulled = chrono.evil.hammer > 0 && chrono.evil.side == i;
		if(chrono.evil.hammer == 0 && isFightingEvil())
		{
			drawGlow(x, TIME_FLOOR - 30, 60, 255, 220, 130, 0.7);
		}
		fill(110,84,150);
		rect(x - 20, TIME_FLOOR - 14, 40, 15, 4);
		stroke(226,214,240);
		strokeWeight(7);
		var a = isPulled ? 0.8 : -0.6;
		line(x, TIME_FLOOR - 12, x + 44*sin(a), TIME_FLOOR - 12 - 44*cos(a));
		strokeWeight(1);
		noStroke();
		fill(255,200,70);
		ellipse(x + 44*sin(a), TIME_FLOOR - 12 - 44*cos(a), 18, 18);
	}
	fill(226,186,90,90); // where the hammer lands
	rect(HAMMER_X - 66, TIME_FLOOR, 132, 8);
	push(); // the flag
	translate(0, TIME_FLOOR - floorPos_y);
	renderFlagpole();
	pop();
	if(chrono.x > 20800) // everybody came to say thank you
	{
		var hop = function(n){ return abs(sin(frameCount*0.12 + n))*13; };
		drawProfessor(21660, TIME_FLOOR - hop(0));
		push();
		translate(21730, TIME_FLOOR - hop(1));
		drawFriend([214,160,116], [196,130,60], [80,48,36]);
		pop();
		push();
		translate(21800, TIME_FLOOR - hop(2));
		drawFriend([236,190,150], [70,110,80], [70,110,80]);
		pop();
	}
	for(var i=0; i<chrono.evil.junk.length; i++)
	{
		var j = chrono.evil.junk[i];
		var y = getJunkY(j);
		fill(0,0,0,90);
		ellipse(j.x, TIME_FLOOR + 3, 20 + min(55, j.time)*0.9, 9);
		if(j.time < 55)
		{
			drawWarning(j.x, TIME_FLOOR - 16);
		}
		drawGearWheel(j.x, y, 24, j.time*0.12, [226,186,90]);
	}
}

function drawFriend(skin, clothes, hair)
{
	noStroke();
	fill(80,66,80);
	rect(-9, -20, 7, 20);
	rect(2, -20, 7, 20);
	fill(clothes[0], clothes[1], clothes[2]);
	quad(-12, -52, 12, -52, 16, -17, -16, -17);
	fill(skin[0], skin[1], skin[2]);
	rect(-19, -78, 7, 30, 4);
	rect(12, -78, 7, 30, 4);
	ellipse(0, -62, 25, 25);
	fill(hair[0], hair[1], hair[2]);
	arc(0, -64, 30, 28, PI, TWO_PI);
	fill(20);
	ellipse(-5, -62, 4, 5);
	ellipse(5, -62, 4, 5);
}

function drawHammer()
{
	var h = chrono.evil.hammer;
	var down = h == 0 ? 0 : (h < 13 ? (h/13)*(h/13) : (h < 40 ? 1 : 1 - (h - 40)/55));
	var y = 735 + down*(TIME_FLOOR - 735 - 4);
	noStroke();
	fill(120,96,160);
	rect(HAMMER_X - 7, 200, 14, y - 300);
	fill(226,186,90);
	rect(HAMMER_X - 24, y - 118, 48, 26, 6);
	fill(150,120,190);
	rect(HAMMER_X - 62, y - 96, 124, 96, 10);
	fill(186,158,220);
	rect(HAMMER_X - 54, y - 88, 108, 17, 6);
	drawGearWheel(HAMMER_X, y - 38, 19, chrono.clock*0.02, [226,186,90]);
}

// ------------------------------
// The player, the echo and the evil double
// ------------------------------
function drawCopy(m, light, core, isEvil, strength) // a soul that does what the player did
{
	push();
	translate(m.x, m.y);
	if(m.isDucking)
	{
		scale(1, 0.58);
	}
	drawingContext.globalAlpha = strength;
	var pose = getSoulPose(!m.isGrounded || abs(m.vx) > 0.5 ? m.facing : 0, !m.isGrounded, m.x);
	pose.light = light;
	pose.core = core;
	drawSoul(0, 0, pose);
	if(isEvil) // the evil one has little horns
	{
		noStroke();
		fill(255,60,60);
		triangle(-11, -68, -4, -73, -13, -85);
		triangle(11, -68, 4, -73, 13, -85);
	}
	drawingContext.globalAlpha = 1;
	pop();
}

function drawTimePeople()
{
	var c = chrono;
	var e = getEchoNow();
	if(e)
	{
		drawGlow(e.x, e.y - 40, 60, 120, 230, 255, 0.5);
		drawCopy(e, [40,170,250], [170,236,255], false, 0.75);
	}
	var evils = getEvils();
	for(var i=0; i<evils.length; i++)
	{
		drawGlow(evils[i].x, evils[i].y - 40, 70, 170, 60, 255, 0.6);
		drawCopy(evils[i], [220,20,50], [70,14,40], true, 0.95);
	}
	if(c.isRewinding) // shadows of where the player was
	{
		for(var i=1; i<=4; i++)
		{
			var m = c.popped[c.popped.length - 1 - i*7];
			if(m)
			{
				drawCopy(m, [90,150,255], [200,225,255], false, 0.45 - i*0.08);
			}
		}
	}
	if(c.travel > 0 && c.travel < 95) // shrinks into the machine
	{
		return;
	}
	push();
	translate(-scrollPos, c.camera_y); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = c.y - c.camera_y + (c.sink > 0 ? c.sink*0.2 : 0);
	var y = gameChar_y;
	if(c.dead > 0 || c.safe == 0 || c.safe % 10 >= 4 || c.isRewinding) // blinks after a hit.
	{
		push();
		if(c.dead > 0 && c.y < TIME_FLOOR + 20)
		{
			translate(gameChar_x, y);
			rotate(-min(PI/2, c.dead*0.07));
			translate(-gameChar_x, -y);
		}
		else if(c.isDucking)
		{
			translate(0, y);
			scale(1, 0.58);
			translate(0, -y);
		}
		drawGameChar();
		if(timeProgress.hasWatch)
		{
			drawTimeWatch(gameChar_x + 3, y - 38, 0.42);
		}
		pop();
	}
	gameChar_y = real_y;
	pop();
	if(c.sink > 0)
	{
		drawTar(PIT_LEFT, PIT_RIGHT, 1236);
	}
}

function drawTimePuffs()
{
	noStroke();
	for(var i=chrono.pops.length-1; i>=0; i--)
	{
		var p = chrono.pops[i];
		p.time += 1;
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 16 - p.time*0.25, 16 - p.time*0.25);
		if(p.time > 40)
		{
			chrono.pops.splice(i, 1);
		}
	}
	for(var i=chrono.hits.length-1; i>=0; i--)
	{
		var h = chrono.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(60,0,10);
		strokeWeight(3);
		fill(255,120,120);
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			chrono.hits.splice(i, 1);
		}
	}
}

function drawTimeEffects() // the whole screen changes with the time
{
	var c = chrono;
	noStroke();
	if(c.isRewinding)
	{
		fill(70,120,255,60);
		rect(0, 0, width, height);
		fill(255,255,255,40);
		for(var i=0; i<9; i++)
		{
			rect(0, (i*71 + frameCount*23) % height, width, 3);
		}
		fill(255);
		for(var i=0; i<2; i++)
		{
			triangle(490 + i*30, 262, 490 + i*30, 302, 460 + i*30, 282);
		}
	}
	else if(c.slow > 0)
	{
		var g = drawingContext.createRadialGradient(512, 288, 250, 512, 288, 620);
		g.addColorStop(0, 'rgba(255,190,80,0)');
		g.addColorStop(1, 'rgba(255,170,60,0.5)');
		drawingContext.fillStyle = g;
		drawingContext.fillRect(0, 0, width, height);
	}
	if(c.travel > 0)
	{
		var t = c.travel < 50 ? c.travel/50 : 1 - (c.travel - 50)/45;
		fill(20,16,60, 255*min(1, t*1.4));
		rect(0, 0, width, height);
		push();
		translate(512, 288);
		noFill();
		strokeWeight(7);
		for(var i=0; i<11; i++)
		{
			rotate(0.5 + frameCount*0.004);
			stroke(110 + i*12, 180, 255, 255*t);
			var size = (i*70 + frameCount*9) % 770;
			arc(0, 0, size, size, 0, PI*1.4);
		}
		strokeWeight(1);
		noStroke();
		rotate(frameCount*0.2);
		pop();
	}
}

// ------------------------------
// Words on the screen
// ------------------------------
function drawTimeHint(x, y, words)
{
	var half = 230; // stays on the screen and below the objective
	drawHint(constrain(x, half - scrollPos, width - half - scrollPos), max(y, chrono.camera_y + (chrono.message > 0 ? 235 : 135)), words);
}

function drawTimeHints()
{
	var c = chrono;
	if(gameState != 'playing' || c.travel > 0 || isFlying)
	{
		return;
	}
	var x = c.x;
	var top = c.y - 118;
	if(c.isRewinding)
	{
		return;
	}
	if(c.dead > 0)
	{
		var canSave = timeProgress.hasWatch && c.charge > 2 && c.history.length > 1;
		drawTimeHint(x, min(top, TIME_FLOOR - 90), canSave ? c.why + " Quick, hold the watch to turn back time!" : c.why);
		return;
	}
	for(var i=0; i<c.machines.length; i++)
	{
		var m = c.machines[i];
		if(abs(x - m.x) < 90)
		{
			var isReady = (m.gear < 0 && timeProgress.hasWatch) || (m.gear >= 0 && timeProgress.gears[m.gear]);
			drawTimeHint(m.x, TIME_FLOOR - 214, isReady ? "Press Up to travel through time" : (m.gear < 0 ? "Take the time watch first" : "A gear is missing! Go back and find it"));
			return;
		}
	}
	if(!timeProgress.hasWatch)
	{
		drawTimeHint(400, TIME_FLOOR - 112, "Your evil double stole my gears! Take my watch");
	}
	else if(x > 2780 && x < 2905)
	{
		drawTimeHint(x, top, "These stones crumble. Keep moving!");
	}
	else if(!timeProgress.gears[0] && x > 3560 && x < 4000 && c.y < 1100)
	{
		drawTimeHint(3830, TIME_FLOOR - 150, "Jump in for the gear. The watch will bring you back!");
	}
	else if(c.sink > 0)
	{
		drawTimeHint(x, top, "Hold the watch to turn back time!");
	}
	else if(x > 3940 && x < 4400)
	{
		drawTimeHint(x, top, "Boulders! Tap the watch for slow motion");
	}
	else if(x > 4960 && x < 5100)
	{
		drawTimeHint(x, top, "Hop on the mammoth");
	}
	else if(x > 8800 && x < 8985)
	{
		drawTimeHint(x, top, "Too fast? Tap the watch, then run");
	}
	else if(abs(x - CATAPULT_X) < 130 && c.isGrounded)
	{
		drawTimeHint(x, top, "Stand still on the spoon of the catapult");
	}
	else if(x > 10980 && x < 11300)
	{
		drawTimeHint(x, top, "Hide behind the stones when he breathes fire");
	}
	else if(x > 14100 && x < 15000 || x > 16500 && x < 17100)
	{
		var i = x < 15100 ? 0 : 1;
		var d = c.doors[i];
		if(x > d.x + 34)
		{
			return;
		}
		if(c.echo)
		{
			drawTimeHint(x, top, "Your echo holds the button. Run!");
		}
		else if(abs(x - d.button) < 40)
		{
			var stood = 0; // how long the player has been standing here
			for(var j=c.history.length-1; j>=0 && abs(c.history[j].x - d.button) < 40; j--)
			{
				stood += 1;
			}
			drawTimeHint(x, top, stood < 170 ? "Wait here... " + ceil((170 - stood)/60) : "Now hold the watch for a moment, then run!");
		}
		else if(x > d.button - 260)
		{
			drawTimeHint(x, top, "The door only stays open while someone is on the button");
		}
	}
	else if(isFightingEvil() && c.evil.lives >= 3)
	{
		var isAtLever = abs(x - 20110) < 44 || abs(x - 20790) < 44;
		drawTimeHint(HAMMER_X, TIME_FLOOR - 230, isAtLever && getEvils().length > 0 ? "Press Up when he is under the hammer!" : "He copies you! Run under the hammer to the other lever");
	}
}

function drawTimeItems() // coins, energy, the watch and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, chrono.energy, false);
	if(timeProgress.hasWatch)
	{
		fill(10,26,60,200);
		rect(752, 98, 232, 26, 13);
		drawTimeWatch(770, 112, 0.6);
		fill(60,76,120);
		rect(788, 105, 186, 12, 6);
		fill(chrono.charge < 20 ? color(255,120,90) : (chrono.slow > 0 ? color(255,190,80) : color(150,180,255)));
		if(chrono.charge > 0)
		{
			rect(788, 105, max(12, 186*chrono.charge/100), 12, 6);
		}
	}
	fill(24,22,62,215);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	text(timeProgress.evilBeaten ? "Objective complete!" : (countGears() == 3 ? "Objective: save time itself" : "Objective: repair the time machine"), 200, 32);
	text(timeProgress.evilBeaten ? "Go to the flag" : (countGears() == 3 ? "Beat your evil double" : "Time gears"), 200, 57);
	for(var i=0; i<3; i++)
	{
		drawGearWheel(404 + i*29, 55, 9, timeProgress.gears[i] ? frameCount*0.03 : 0, timeProgress.gears[i] ? ERA_COLOURS[i] : [96,96,130]);
	}
	if(isFightingEvil())
	{
		fill(24,22,62,225);
		rect(412, 528, 200, 36, 14);
		for(var i=0; i<4; i++)
		{
			fill(i < chrono.evil.lives ? color(180,80,255) : color(70,62,110));
			ellipse(442 + i*47, 546, 24, 24);
			fill(i < chrono.evil.lives ? color(255,70,70) : color(50,44,84));
			ellipse(437 + i*47, 545, 5, 6);
			ellipse(447 + i*47, 545, 5, 6);
		}
	}
	if(chrono.message > 0 && chrono.travel == 0)
	{
		textAlign(CENTER);
		fill(24,22,62,235);
		rect(width/2 - 300, 150, 600, 54, 14);
		fill(200,230,255);
		textSize(22);
		text(chrono.words, width/2, 185);
	}
	pop();
}
