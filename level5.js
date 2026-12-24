// ------------------------------------------------------------
// LEVEL 5: The haunted castle
// Graveyard -> great hall -> library -> ghost train -> the vampire
// The objective: light 3 magic candles with the lantern to open the tower.
// The castle has high floors, so this level has its own movement too.
// ------------------------------------------------------------
var castle;         // everything that moves or changes in level 5.
var castleProgress; // the lantern, the candles and the levers, kept after losing a life.

var CASTLE_FLOOR = 1000;
var CASTLE_HEIGHT = 1170;
var TRAIN_START = 5230;
var TRAIN_END = 8640;
var TOWER_LEFT = 9160;
var TOWER_RIGHT = 10150;

function resetCastleProgress()
{
	castleProgress = {hasLantern:false, candles:[false, false, false], levers:[false, false, false], vampireBeaten:false};
}

function countCandles()
{
	return castleProgress.candles.filter(Boolean).length;
}

function startLevel5(oldCollectables, oldScore)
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
	flagpole = {isReached:false, x_pos:10560};
	outOfReach = {isReached:false, x_pos:-300};
	
	castle = {
		x:80, y:CASTLE_FLOOR, vx:0, vy:0, facing:1,
		isGrounded:true, isDucking:false, ledge:null,
		camera_y:0,
		energy:100, safe:60,
		dead:0, why:"",
		power:100, isShining:false, angle:0, isEmpty:false, // the lantern
		wasUp:true, wasSpace:true,
		message:0, words:"",
		flash:0, // lightning
		pops:[], hits:[], bats:[],
		doors:[{x:1395, y:700, w:34, h:300, open:0}, {x:3105, y:800, w:34, h:200, open:0}, {x:4905, y:800, w:44, h:200, open:0},
			   {x:9112, y:780, w:36, h:220, open:0}, {x:10162, y:780, w:36, h:220, open:0}],
		levers:[{x:880, y:830, door:0, seen:1}, {x:2700, y:640, door:1, seen:1}, {x:4820, y:CASTLE_FLOOR, door:2, seen:0}], // the last one is invisible without light
		candles:[{x:2800, y:640, light:0}, {x:3660, y:470, light:0}, {x:8800, y:CASTLE_FLOOR, light:0}],
		paintings:[{x:2730, y:CASTLE_FLOOR, to:1}, {x:1510, y:640, to:0}],
		checkpoints:[1500, 3190, 5010, 8700, 9240],
		solids:[
			{x:-500, y:CASTLE_FLOOR, w:1500, h:300}, {x:1380, y:CASTLE_FLOOR, w:2320, h:300}, {x:4250, y:CASTLE_FLOOR, w:1050, h:300}, {x:8600, y:CASTLE_FLOOR, w:3600, h:300},
			{x:500, y:956, w:44, h:50, isTomb:true}, {x:650, y:912, w:72, h:90, isTomb:true}, {x:740, y:830, w:200, h:172, isHouse:true},
			{x:1380, y:-100, w:64, h:800}, {x:3090, y:-100, w:64, h:900}, {x:3712, y:-100, w:40, h:900}, {x:4895, y:-100, w:64, h:900},
			{x:9100, y:-100, w:60, h:880}, {x:TOWER_RIGHT, y:-100, w:60, h:880}],
		// floors that can be jumped through from below: {position, width, kind}
		ledges:[{x:1444, y:640, w:246, kind:'balcony'}, {x:2350, y:640, w:500, kind:'balcony'},
				{x:1760, home:1760, y:650, w:112, kind:'chandelier', time:0}, {x:1960, home:1960, y:640, w:112, kind:'chandelier', time:60}, {x:2160, home:2160, y:650, w:112, kind:'chandelier', time:120},
				{x:3300, y:868, w:150, kind:'shelf'}, {x:3480, y:738, w:150, kind:'shelf'}, {x:3300, y:606, w:150, kind:'shelf'}, {x:3480, y:470, w:230, kind:'shelf'},
				{x:3700, y:CASTLE_FLOOR, w:176, kind:'ghost', lit:0}, {x:3888, y:CASTLE_FLOOR, w:172, kind:'ghost', lit:0}, {x:4072, y:CASTLE_FLOOR, w:178, kind:'ghost', lit:0}],
		axes:[{x:1720, time:0}, {x:2085, time:45}, {x:2450, time:90}],
		ghosts:[], books:[{x:3400, y:800, from:3250, to:3660, inc:2.2}, {x:3560, y:545, from:3260, to:3680, inc:-2.5}],
		knights:[{x:4440, time:0}, {x:4650, time:0}],
		train:{x:TRAIN_START, up:0, vy:0, isRiding:false, isDone:checkpoint.isReached && checkpoint.x_pos > TRAIN_END, falling:0},
		tracks:[],
		vampire:{x:9750, y:900, lives:3, state:'hover', time:0, burn:0, immune:0, facing:-1, hurt:0, gone:0, vx:0, vy:0},
		curtains:[{x:9390, open:0, time:0, isDone:false}, {x:9660, open:0, time:0, isDone:false}, {x:9930, open:0, time:0, isDone:false}]
	};
	
	var ghosts = [[620,860], [1120,850], [2060,860], [2560,560], [2960,900], [3420,900], [4180,870], [4560,820]];
	for(var i=0; i<ghosts.length; i++)
	{
		castle.ghosts.push({x:ghosts[i][0], y:ghosts[i][1], home_x:ghosts[i][0], home_y:ghosts[i][1], life:42, rest:0, gone:0, time:i*40});
	}
	var hangers = [[1300,690], [2420,700], [2900,640], [4350,760], [4760,740]];
	for(var i=0; i<hangers.length; i++)
	{
		castle.bats.push({x:hangers[i][0], y:hangers[i][1], isAwake:false, vx:0, vy:0, time:i*30, gone:0});
	}
	var kinds = ['coffin', 'axe', 'gap', 'coffin', 'axe', 'gap', 'axe', 'coffin'];
	for(var i=0; i<kinds.length; i++)
	{
		castle.tracks.push({x:5680 + i*395, kind:kinds[i], isHit:false});
	}
	for(var i=0; i<3; i++) // doors that were opened stay open
	{
		castle.doors[i].open = castleProgress.levers[i] ? 1 : 0;
	}
	if(checkpoint.isReached)
	{
		castle.x = checkpoint.x_pos;
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createCastleCoins();
		game_score = startScore;
	}
	if(checkpoint.x_pos == 9240 && checkpoint.isReached)
	{
		castle.doors[3].open = 1;
	}
	followExplorer(1);
}

function createCastleCoins()
{
	var spots = [[230,980], [522,930], [686,885], [800,805], [900,740], [1040,970],
				 [1902,970], [2267,970], [1600,615], [1816,600], [2016,590], [2216,600], [2420,615], [2560,615], [2960,975], [3030,975],
				 [3375,842], [3555,712], [3375,580], [3540,444], [3790,965], [3974,965], [4160,965], [4540,975], [4745,975], [5060,975], [5110,975],
				 [8740,975], [8900,975], [9000,975], [10290,975], [10350,975], [10410,975]];
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	var up = [120, 40, 130, 120, 40, 130, 40, 120]; // the coins show when to jump and when to duck
	for(var i=0; i<up.length; i++)
	{
		coins.push({x_pos:5680 + i*395, y_pos:CASTLE_FLOOR - up[i], size:27, size2:38, isFound:false});
		coins.push({x_pos:5480 + i*395, y_pos:CASTLE_FLOOR - 70, size:27, size2:38, isFound:false});
	}
	return coins;
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playCastle()
{
	if(gameState == 'playing')
	{
		if(castle.dead > 0)
		{
			updateHaunting();
		}
		else
		{
			moveExplorer();
			updateLantern();
			updateCastle();
		}
	}
	drawCastle();
	drawCastleItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingVampire()
{
	return !castleProgress.vampireBeaten && castle.x > TOWER_LEFT + 40 && castle.x < TOWER_RIGHT;
}

function followExplorer(speed)
{
	var wanted = castle.train.isRiding ? 290 : 512 - castle.facing*70;
	if(isFightingVampire())
	{
		wanted = constrain(512 + (castle.x - 9655)*0.55, 200, 820); // the whole room stays in view
	}
	var screen_x = gameChar_x + (wanted - gameChar_x)*(speed == 1 ? 1 : 0.05);
	scrollPos = screen_x - castle.x;
	var wanted_y = constrain(castle.y - 420, 0, CASTLE_HEIGHT - height);
	castle.camera_y += (wanted_y - castle.camera_y)*(speed == 1 ? 1 : 0.09);
	gameChar_x = screen_x;
	gameChar_y = min(castle.y - castle.camera_y, height - 1);
	gameChar_world_x = castle.x;
}

// ------------------------------
// Walking, jumping and ducking
// ------------------------------
function getWalls() // everything solid right now
{
	var walls = castle.solids.slice();
	for(var i=0; i<castle.doors.length; i++)
	{
		if(castle.doors[i].open < 0.75)
		{
			walls.push(castle.doors[i]);
		}
	}
	if(castle.doors[0].open >= 0.9)
	{
		walls.push({x:990, y:CASTLE_FLOOR, w:400, h:14}); // the drawbridge
	}
	return walls;
}

function moveExplorer()
{
	var up = keyIsDown(UP_ARROW) || isHopping();
	var use = isUpHeld();
	var newUse = use && castle.wasUse === false; // doors, levers and other things
	castle.wasUse = use;
	var space = keyIsDown(32);
	var newUp = up && !castle.wasUp;
	var newSpace = space && !castle.wasSpace;
	castle.wasUp = up;
	castle.wasSpace = space;
	
	if(isFlying)
	{
		castle.train.isRiding = false;
		castle.x = constrain(castle.x + ((isRight ? 1 : 0) - (isLeft ? 1 : 0))*10, -280, 10700);
		castle.y = constrain(castle.y + ((isDownHeld() ? 1 : 0) - (use ? 1 : 0))*7, 120, CASTLE_FLOOR);
		castle.facing = isLeft ? -1 : (isRight ? 1 : castle.facing);
		castle.vy = 0;
		castle.isGrounded = false;
		castle.isDucking = false;
		isFalling = true;
		followExplorer(0);
		return;
	}
	if(castle.train.isRiding)
	{
		rideTrain(newSpace || newUp);
		followExplorer(0);
		return;
	}
	
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	if(go != 0)
	{
		castle.facing = go;
	}
	castle.isDucking = castle.isGrounded && keyIsDown(DOWN_ARROW);
	castle.vx += (go*(castle.isDucking ? 1.6 : 4.7) - castle.vx)*0.3;
	
	if(newUse && useThings()) // levers and paintings
	{
		newUp = false;
		castle.wasUp = true;
	}
	else if((newUp || newSpace) && castle.isGrounded)
	{
		castle.vy = -JUMP_SPEED;
		castle.isGrounded = false;
		jumpSound.play();
	}
	if(!up && !space && castle.vy < -4) // a short press is a short hop
	{
		castle.vy = -4;
	}
	var boost = boostHop(castle.y, castle.isGrounded, GRAVITY, JUMP_SPEED*JUMP_SPEED/(2*GRAVITY));
	if(boost > 0)
	{
		castle.vy = -boost;
	}
	castle.vy = min(castle.vy + GRAVITY, 13);
	
	// a chandelier carries the player along
	if(castle.isGrounded && castle.ledge && castle.ledge.moved)
	{
		castle.x += castle.ledge.moved;
	}
	
	var tall = castle.isDucking ? 42 : 72;
	var walls = getWalls();
	castle.x = constrain(castle.x + castle.vx, -280, 10700);
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(castle.x + 14 > w.x && castle.x - 14 < w.x + w.w && castle.y > w.y + 1 && castle.y - tall < w.y + w.h)
		{
			castle.x = castle.x < w.x + w.w/2 ? w.x - 14 : w.x + w.w + 14;
			castle.vx = 0;
		}
	}
	var old_y = castle.y;
	castle.y += castle.vy;
	castle.isGrounded = false;
	castle.ledge = null;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(castle.x + 13 > w.x && castle.x - 13 < w.x + w.w && castle.y > w.y && castle.y - tall < w.y + w.h)
		{
			if(castle.vy >= 0 && old_y <= w.y + 14)
			{
				castle.y = w.y;
				castle.isGrounded = true;
			}
			else
			{
				castle.y = max(castle.y, w.y + w.h + tall);
			}
			castle.vy = max(0, castle.vy);
			if(castle.isGrounded)
			{
				castle.vy = 0;
			}
		}
	}
	for(var i=0; i<castle.ledges.length; i++)
	{
		var l = castle.ledges[i];
		if(l.kind == 'ghost' && l.lit <= 0)
		{
			continue; // only the light makes it solid
		}
		if(castle.vy >= 0 && old_y <= l.y + 2 && castle.y >= l.y && castle.x + 10 > l.x && castle.x - 10 < l.x + l.w)
		{
			castle.y = l.y;
			castle.vy = 0;
			castle.isGrounded = true;
			castle.ledge = l;
		}
	}
	isFalling = !castle.isGrounded;
	
	if(castle.train.isDone && castle.x < TRAIN_END - 20) // no way back over the rails
	{
		castle.x = TRAIN_END - 20;
	}
	if(castle.y > CASTLE_FLOOR + 60)
	{
		castle.y = min(castle.y, CASTLE_FLOOR + 120);
		playSound('splash', 0.35);
		startHaunting("Green slime!");
	}
	followExplorer(0);
}

function getNearLever() // -1 when there is none
{
	for(var i=0; i<castle.levers.length; i++)
	{
		var l = castle.levers[i];
		if(l.seen > 0.5 && !castleProgress.levers[i] && abs(castle.x - l.x) < 38 && abs(castle.y - l.y) < 20)
		{
			return i;
		}
	}
	return -1;
}

function getNearPainting()
{
	for(var i=0; i<castle.paintings.length; i++)
	{
		if(abs(castle.x - castle.paintings[i].x) < 38 && abs(castle.y - castle.paintings[i].y) < 20)
		{
			return i;
		}
	}
	return -1;
}

function getNearCurtain()
{
	for(var i=0; i<castle.curtains.length; i++)
	{
		var c = castle.curtains[i];
		if(isFightingVampire() && !c.isDone && c.time == 0 && abs(castle.x - c.x) < 42 && castle.y > CASTLE_FLOOR - 20)
		{
			return i;
		}
	}
	return -1;
}

function useThings() // the Up key next to something that can be used
{
	if(!castle.isGrounded)
	{
		return false;
	}
	var lever = getNearLever();
	var painting = getNearPainting();
	var curtain = getNearCurtain();
	if(lever >= 0)
	{
		castleProgress.levers[lever] = true;
		playSound('lever', 0.5);
		playSound('stone', 0.4);
		showCastleMessage(["The drawbridge comes down", "A door opened downstairs", "A secret door behind the books!"][lever]);
		return true;
	}
	if(painting >= 0) // steps through to the other painting
	{
		var other = castle.paintings[castle.paintings[painting].to];
		castle.x = other.x;
		castle.y = other.y;
		castle.vx = 0;
		castle.flash = 14;
		followExplorer(1);
		playSound('ghost', 0.35);
		return true;
	}
	if(curtain >= 0)
	{
		pullCurtain(castle.curtains[curtain]);
		return true;
	}
	return false;
}

function showCastleMessage(words)
{
	castle.words = words;
	castle.message = 230;
}

// ------------------------------
// The lantern
// ------------------------------
function updateLantern()
{
	pointAtMouse(gameChar_x, gameChar_y - 45);
	var wants = castleProgress.hasLantern && (aim.isOn || keyIsDown(83));
	castle.angle = aim.isOn ? atan2(aim.y, aim.x) : (castle.facing > 0 ? 0 : PI);
	if(aim.isOn && !castle.train.isRiding && abs(aim.x) > 0.25*abs(aim.y))
	{
		castle.facing = aim.x < 0 ? -1 : 1;
	}
	if(castle.isEmpty && castle.power > 30)
	{
		castle.isEmpty = false;
	}
	var wasShining = castle.isShining;
	castle.isShining = wants && !castle.isEmpty;
	if(castle.isShining)
	{
		castle.power -= 0.42; // about 4 seconds
		if(castle.power <= 0)
		{
			castle.power = 0;
			castle.isEmpty = true;
			castle.isShining = false;
		}
		if(!wasShining)
		{
			playSound('ignite', 0.15);
		}
	}
	else
	{
		castle.power = min(100, castle.power + 0.75);
	}
}

function isLit(x, y, size) // is it inside the beam?
{
	if(!castle.isShining)
	{
		return false;
	}
	var from_x = castle.x + castle.facing*14;
	var from_y = castle.y - 40;
	var away = dist(x, y, from_x, from_y);
	if(away > 420 + size)
	{
		return false;
	}
	var off = atan2(y - from_y, x - from_x) - castle.angle;
	return abs(atan2(sin(off), cos(off))) < 0.4 + size/max(40, away);
}

// ------------------------------
// Everything that happens in the castle, once every frame
// ------------------------------
function updateCastle()
{
	castle.safe = max(0, castle.safe - 1);
	castle.message = max(0, castle.message - 1);
	castle.flash = max(0, castle.flash - 1);
	if(frameCount % 700 == 0 && castle.x < 8600) // thunder
	{
		castle.flash = 26;
		playSound('thunder', 0.3);
	}
	for(var i=0; i<castle.checkpoints.length; i++)
	{
		var c = castle.checkpoints[i];
		if(castle.x >= c && (!checkpoint.isReached || checkpoint.x_pos < c) && !castle.train.isRiding && (i != 4 || castle.doors[3].open > 0.7 || isFlying))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = c;
			castle.energy = 100;
			playSound('heal', 0.3);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		var c = collectables[i];
		if(!c.isFound && abs(castle.x - c.x_pos) < 34 && c.y_pos > castle.y - 90 && c.y_pos < castle.y + 14)
		{
			c.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!castleProgress.hasLantern && abs(castle.x - 330) < 32)
	{
		castleProgress.hasLantern = true;
		showCastleMessage("A lantern! Aim with the mouse, the keys or the stick");
		levelcompleteSound.play();
	}
	
	if(!castle.hasTicket && castle.x > 10470) // a train ticket, level 6 is next
	{
		castle.hasTicket = true;
		showCastleMessage("A train ticket to the Wild West!");
		playSound('whistle', 0.35);
	}
	updateDoors();
	updateLedges();
	updateCandles();
	updateGhosts();
	updateBats();
	updateTraps();
	updateTrain();
	updateVampire();
	
	for(var i=castle.pops.length-1; i>=0; i--)
	{
		castle.pops[i].time += 1;
		if(castle.pops[i].time > 40)
		{
			castle.pops.splice(i, 1);
		}
	}
	if(castle.energy <= 0 && castle.dead == 0)
	{
		startHaunting("Out of energy!");
	}
	if(castle.x > flagpole.x_pos - 15 && isObjectiveDone())
	{
		flagpole.isReached = true;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function addPuff(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		castle.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function hurtExplorer(amount)
{
	if(castle.safe > 0 || isFlying || castle.dead > 0)
	{
		return false;
	}
	castle.energy = max(0, castle.energy - amount);
	castle.safe = 70;
	castle.hits.push({x:castle.x, y:castle.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function startHaunting(why)
{
	if(castle.dead > 0 || isFlying)
	{
		return;
	}
	castle.dead = 1;
	castle.why = why;
	castle.train.isRiding = false;
	castle.isShining = false;
	playSound('ghost', 0.5);
}

function updateHaunting() // the player turns into a little ghost and floats off, then a life is lost.
{
	castle.dead += 1;
	castle.flash = max(0, castle.flash - 1);
	if(castle.dead > 100)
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

function updateDoors()
{
	var isOpen = [castleProgress.levers[0], castleProgress.levers[1], castleProgress.levers[2],
				  countCandles() == 3 && !isFightingVampire(), castleProgress.vampireBeaten];
	for(var i=0; i<castle.doors.length; i++)
	{
		var d = castle.doors[i];
		if(i == 3 && countCandles() == 3 && !castleProgress.vampireBeaten && castle.x > TOWER_LEFT + 40) // locks behind the player
		{
			if(d.open == 1)
			{
				playSound('thud', 0.5);
				playSound('organ', 0.5);
			}
			d.open = max(0, d.open - 0.08);
			continue;
		}
		if(isOpen[i])
		{
			if(i > 2 && d.open == 0)
			{
				playSound('stone', 0.5);
			}
			d.open = min(1, d.open + 0.014);
		}
	}
	for(var i=0; i<castle.levers.length; i++)
	{
		var l = castle.levers[i];
		if(l.seen < 1 && (castleProgress.levers[i] || isLit(l.x, l.y - 40, 26)))
		{
			l.seen = min(1, l.seen + 0.04);
			if(l.seen > 0.5 && l.seen < 0.55)
			{
				playSound('heal', 0.3);
			}
		}
	}
}

function updateLedges()
{
	for(var i=0; i<castle.ledges.length; i++)
	{
		var l = castle.ledges[i];
		if(l.kind == 'chandelier')
		{
			l.time += 1;
			var x = l.home + 42*sin(l.time*0.022);
			l.moved = x - l.x;
			l.x = x;
		}
		if(l.kind == 'ghost')
		{
			l.lit = max(0, l.lit - 1);
			if(isLit(l.x + l.w/2, l.y, 60) || isLit(l.x + 20, l.y, 20))
			{
				if(l.lit == 0)
				{
					playNear('shatter', l.x, 0.12);
				}
				l.lit = 230;
			}
		}
	}
}

function updateCandles() // the light of the lantern lights them
{
	for(var i=0; i<3; i++)
	{
		var c = castle.candles[i];
		if(castleProgress.candles[i])
		{
			c.light = 1;
			continue;
		}
		if(isLit(c.x, c.y - 80, 24) && dist(castle.x, castle.y, c.x, c.y) < 330)
		{
			c.light += 0.022;
			if(c.light >= 1)
			{
				castleProgress.candles[i] = true;
				levelcompleteSound.play();
				playSound('ignite', 0.4);
				var left = 3 - countCandles();
				showCastleMessage(left == 0 ? "All 3 candles! The tower door is opening" : "A magic candle! " + left + " more to find");
			}
		}
		else
		{
			c.light = max(0, c.light - 0.01);
		}
	}
}

function updateGhosts()
{
	for(var i=0; i<castle.ghosts.length; i++)
	{
		var g = castle.ghosts[i];
		if(g.gone > 0)
		{
			g.gone += 1;
			continue;
		}
		g.time += 1;
		g.rest = max(0, g.rest - 1);
		var body_y = castle.y - 38;
		var away = max(1, dist(g.x, g.y, castle.x, body_y));
		if(isLit(g.x, g.y, 26)) // the light burns them
		{
			g.life -= 1;
			g.x += (g.x - castle.x)/away*0.8;
			if(g.life <= 0)
			{
				g.gone = 1;
				game_score += 1;
				coinSound.play();
				playNear('ghost', g.x, 0.3);
				addPuff(g.x, g.y, [190,240,255]);
			}
			continue;
		}
		g.life = min(42, g.life + 0.1);
		var canSee = castleProgress.hasLantern && away < 400 && g.rest == 0 && !isFlying && !castle.train.isRiding;
		var to_x = canSee ? castle.x : g.home_x + 60*sin(g.time*0.015);
		var to_y = canSee ? body_y : g.home_y + 24*sin(g.time*0.03);
		var far = max(1, dist(g.x, g.y, to_x, to_y));
		var speed = min(far, canSee ? 1.75 : 1.2);
		g.x += (to_x - g.x)/far*speed;
		g.y += (to_y - g.y)/far*speed;
		if(canSee && g.time % 260 == 0)
		{
			playNear('ghost', g.x, 0.2);
		}
		if(away < 38 && !castle.train.isRiding)
		{
			if(hurtExplorer(15))
			{
				g.rest = 150;
			}
		}
	}
}

function updateBats()
{
	for(var i=castle.bats.length-1; i>=0; i--)
	{
		var b = castle.bats[i];
		b.time += 1;
		if(!b.isAwake)
		{
			if(abs(castle.x - b.x) < 190 && castle.y > b.y && !isFlying)
			{
				b.isAwake = true;
				var away = max(1, dist(b.x, b.y, castle.x, castle.y - 40));
				b.vx = (castle.x - b.x)/away*4.6;
				b.vy = (castle.y - 40 - b.y)/away*4.6;
				playNear('bat', b.x, 0.3);
			}
			continue;
		}
		b.x += b.vx;
		b.y += b.vy + 1.4*sin(b.time*0.2);
		b.vy -= 0.045; // flies up again
		if(isLit(b.x, b.y, 18))
		{
			addPuff(b.x, b.y, [160,110,190]);
			castle.bats.splice(i, 1);
			playSound('bat', 0.25);
			continue;
		}
		if(dist(b.x, b.y, castle.x, castle.y - (castle.isDucking ? 20 : 40)) < 32)
		{
			hurtExplorer(15);
		}
		if(b.y < castle.camera_y - 200 || abs(b.x - castle.x) > 1300)
		{
			castle.bats.splice(i, 1);
		}
	}
}

function getAxePoint(a)
{
	var angle = 1.05*sin(a.time*0.042);
	return {x:a.x + 250*sin(angle), y:690 + 250*cos(angle), angle:angle};
}

function updateTraps()
{
	var tall = castle.isDucking ? 42 : 74;
	for(var i=0; i<castle.axes.length; i++) // swinging axes
	{
		var a = castle.axes[i];
		var old = sin(a.time*0.042);
		a.time += 1;
		if(old*sin(a.time*0.042) <= 0)
		{
			playNear('swing', a.x, 0.25);
		}
		var p = getAxePoint(a);
		if(abs(castle.x - p.x) < 30 && castle.y > p.y - 26 && castle.y - tall < p.y + 26)
		{
			hurtExplorer(20);
		}
	}
	for(var i=0; i<castle.books.length; i++) // flying books
	{
		var b = castle.books[i];
		if(isLit(b.x, b.y, 20)) // light puts them to sleep
		{
			b.sleep = 210;
		}
		if(b.sleep > 0)
		{
			b.sleep -= 1;
			continue;
		}
		b.x += b.inc;
		if(b.x > b.to || b.x < b.from)
		{
			b.inc *= -1;
			b.x += b.inc;
		}
		if(abs(castle.x - b.x) < 32 && castle.y > b.y - 12 && castle.y - tall < b.y + 12)
		{
			hurtExplorer(15);
		}
	}
	for(var i=0; i<castle.knights.length; i++) // the armour wakes up when the player walks by
	{
		var k = castle.knights[i];
		if(k.time == 0)
		{
			if(abs(castle.x - k.x) < 105 && castle.y > CASTLE_FLOOR - 160 && !isFlying)
			{
				k.time = 1;
				playSound('lever', 0.35);
			}
			continue;
		}
		k.time += 1;
		if(k.time == 48)
		{
			playSound('thud', 0.5);
			playSound('swing', 0.3);
		}
		if(k.time >= 46 && k.time < 60 && castle.x > k.x - 112 && castle.x < k.x + 26 && castle.y > CASTLE_FLOOR - 90)
		{
			hurtExplorer(25);
		}
		if(k.time > 190)
		{
			k.time = 0;
		}
	}
}

// ------------------------------
// The ghost train
// ------------------------------
function updateTrain()
{
	var t = castle.train;
	if(t.isDone && castle.x < TRAIN_START + 60 && isFlying) // flew back to the start: the train is there again
	{
		t.isDone = false;
		t.x = TRAIN_START;
	}
	if(!t.isRiding && !t.isDone && !isFlying && castleProgress.candles[0] && castleProgress.candles[1] && abs(castle.x - t.x) < 40)
	{
		t.isRiding = true;
		t.up = 0;
		t.vy = 0;
		castle.vx = 0;
		castle.facing = 1;
		playSound('whistle', 0.4);
	}
}

function rideTrain(wantsJump)
{
	var t = castle.train;
	t.x += 7.3;
	castle.isDucking = keyIsDown(DOWN_ARROW) && t.up == 0;
	if(wantsJump && t.up == 0)
	{
		t.vy = 9.6;
		jumpSound.play();
	}
	if(t.vy != 0 || t.up > 0)
	{
		t.up = max(0, t.up + t.vy);
		t.vy -= 0.5;
		if(t.up == 0)
		{
			t.vy = 0;
			playSound('thud', 0.25);
		}
	}
	castle.x = t.x;
	castle.y = CASTLE_FLOOR - 24 - t.up;
	castle.isGrounded = t.up == 0;
	isFalling = false;
	for(var i=0; i<castle.tracks.length; i++)
	{
		var o = castle.tracks[i];
		var off = abs(t.x - o.x);
		if(o.isHit)
		{
			continue;
		}
		if(o.kind == 'gap' && off < 62 && t.up == 0)
		{
			startHaunting("Jump over the broken rails!");
			return;
		}
		if((o.kind == 'coffin' && off < 52 && t.up < 40) || (o.kind == 'axe' && off < 34 && !castle.isDucking))
		{
			o.isHit = o.kind == 'coffin';
			if(hurtExplorer(25))
			{
				playSound('chop', 0.4);
				addPuff(o.x, CASTLE_FLOOR - 40, [170,120,80]);
			}
		}
	}
	if(t.x > TRAIN_END)
	{
		t.isRiding = false;
		t.isDone = true;
		castle.y = CASTLE_FLOOR;
		castle.x = TRAIN_END + 20;
		playSound('whistle', 0.35);
	}
}

// ------------------------------
// The vampire
// He can't stand the sun: stun him with the lantern, then pull a curtain open.
// ------------------------------
function pullCurtain(c)
{
	var v = castle.vampire;
	c.time = 100;
	playSound('swoosh', 0.45);
	playSound('lever', 0.35);
	if(abs(v.x - c.x) < 135 && v.state != 'mist')
	{
		c.isDone = true;
		v.lives -= 1;
		v.hurt = 50;
		playSound('sizzle', 0.5);
		addPuff(v.x, v.y - 30, [255,170,90]);
		if(v.lives <= 0)
		{
			castleProgress.vampireBeaten = true;
			castle.bats = [];
			levelcompleteSound.play();
			showCastleMessage("The sun is up! The vampire is gone");
			return;
		}
		playSound('growl', 0.45);
		showCastleMessage(v.lives == 2 ? "It burns him! 2 more curtains" : "One more curtain!");
		v.state = 'mist';
		v.time = 0;
		v.burn = 0;
	}
}

function updateVampire()
{
	var v = castle.vampire;
	for(var i=0; i<castle.curtains.length; i++)
	{
		var c = castle.curtains[i];
		c.time = max(0, c.time - 1);
		var isOpen = c.isDone || castleProgress.vampireBeaten || c.time > 45;
		c.open += constrain((isOpen ? 1 : 0) - c.open, -0.05, 0.09);
	}
	v.hurt = max(0, v.hurt - 1);
	if(castleProgress.vampireBeaten)
	{
		v.gone += 1;
		return;
	}
	if(!isFightingVampire() || isFlying || castle.doors[3].open > 0.5)
	{
		return;
	}
	v.time += 1;
	v.immune = max(0, v.immune - 1);
	var isMad = v.lives == 1;
	if(v.state != 'stunned')
	{
		v.facing = castle.x < v.x ? -1 : 1;
	}
	if(v.state != 'stunned' && v.state != 'mist' && v.immune == 0) // the light
	{
		if(isLit(v.x, v.y - 30, 34))
		{
			v.burn += 1;
			if(v.burn > 40)
			{
				v.state = 'stunned';
				v.time = 0;
				v.burn = 0;
				playSound('sizzle', 0.4);
			}
		}
		else
		{
			v.burn = max(0, v.burn - 0.3);
		}
	}
	if(v.state == 'hover')
	{
		var side = castle.x < 9655 ? 1 : -1;
		var to_x = castle.x + side*150;
		v.x += constrain(to_x - v.x, -3, 3)*(v.burn > 0 ? 0.4 : 1);
		v.y += (870 + 24*sin(frameCount*0.05) - v.y)*0.06;
		if(v.time > (isMad ? 85 : 120))
		{
			v.state = 'warn';
			v.time = 0;
			playSound('laugh', 0.4);
		}
	}
	else if(v.state == 'warn')
	{
		if(v.time > 34)
		{
			v.state = random() < 0.45 ? 'bats' : 'swoop';
			v.time = 0;
			if(v.state == 'swoop')
			{
				var away = max(1, dist(v.x, v.y, castle.x, castle.y - 40));
				v.vx = (castle.x - v.x)/away*(isMad ? 9.5 : 8);
				v.vy = (castle.y - 40 - v.y)/away*(isMad ? 9.5 : 8);
				playSound('swoosh', 0.4);
			}
			else
			{
				for(var i=0; i<(isMad ? 4 : 3); i++)
				{
					var angle = atan2(castle.y - 40 - v.y, castle.x - v.x) + (i - 1)*0.3;
					castle.bats.push({x:v.x, y:v.y - 20, isAwake:true, vx:4.2*cos(angle), vy:4.2*sin(angle) + 0.6, time:i*20, gone:0});
				}
				playSound('bat', 0.4);
			}
		}
	}
	else if(v.state == 'swoop')
	{
		v.x = constrain(v.x + v.vx, TOWER_LEFT + 60, TOWER_RIGHT - 50);
		v.y = min(v.y + v.vy, CASTLE_FLOOR - 36);
		if(v.time > 38)
		{
			v.state = 'hover';
			v.time = 0;
		}
	}
	else if(v.state == 'bats' && v.time > 40)
	{
		v.state = 'hover';
		v.time = 0;
	}
	else if(v.state == 'stunned')
	{
		v.y = min(v.y + 5, CASTLE_FLOOR - 30);
		if(v.time > 170)
		{
			v.state = 'mist';
			v.time = 0;
		}
	}
	else if(v.state == 'mist') // a cloud of bats that flies to the other side
	{
		var to_x = castle.x < 9655 ? 10020 : 9290;
		v.x += (to_x - v.x)*0.04;
		v.y += (860 - v.y)*0.05;
		if(v.time > 80)
		{
			v.state = 'hover';
			v.time = 0;
			v.immune = 50;
		}
	}
	v.x = constrain(v.x, TOWER_LEFT + 60, TOWER_RIGHT - 50);
	if(v.state != 'stunned' && v.state != 'mist' && abs(v.x - castle.x) < 40 && abs(v.y - (castle.y - 36)) < 62)
	{
		hurtExplorer(20);
	}
}

// ------------------------------
// Drawing the castle
// ------------------------------
function isSeen(x, size)
{
	return x + scrollPos > -size && x + scrollPos < width + size;
}

function addLight(x, y, size) // makes a hole in the darkness
{
	castle.lights.push([x + scrollPos, y - castle.camera_y, size]);
}

function drawCastle()
{
	castle.lights = [];
	drawNightSky();
	push();
	translate(scrollPos, -castle.camera_y);
	drawCastleWalls();
	drawTowerRoom();
	drawSlime();
	drawRails();
	for(var i=0; i<castle.solids.length; i++)
	{
		var s = castle.solids[i];
		if(s.x + s.w + scrollPos > -60 && s.x + scrollPos < width + 60)
		{
			drawCastleSolid(s);
		}
	}
	drawDrawbridge();
	drawCastleDoors();
	drawLedges();
	drawCastleThings();
	push(); // the flag, the castle floor is lower than the ground of the other levels
	translate(0, CASTLE_FLOOR - floorPos_y);
	renderFlagpole();
	pop();
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isSeen(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
			addLight(collectables[i].x_pos, collectables[i].y_pos, 40);
		}
	}
	drawTraps();
	drawVampire();
	drawTrain(false);
	drawExplorer();
	drawTrain(true);
	drawBats();
	drawGhosts();
	drawFog();
	pop();
	
	drawCastleDarkness();
	
	push();
	translate(scrollPos, -castle.camera_y);
	drawBeam();
	drawPuffs();
	drawCastleHints();
	pop();
	if(castle.flash > 0)
	{
		noStroke();
		fill(225,215,255, castle.flash*(castle.flash % 8 < 5 ? 5 : 1));
		rect(0, 0, width, height);
	}
}

function drawNightSky()
{
	var isDay = castleProgress.vampireBeaten && castle.x > 9000;
	var g = drawingContext.createLinearGradient(0, 0, 0, height);
	g.addColorStop(0, isDay ? '#5b6fc4' : '#120c2c');
	g.addColorStop(0.6, isDay ? '#f59a7a' : '#3a2260');
	g.addColorStop(1, isDay ? '#ffd98a' : '#6b3a78');
	drawingContext.fillStyle = g;
	drawingContext.fillRect(0, 0, width, height);
	noStroke();
	if(isDay) // sunrise
	{
		drawGlow(650, 300, 420, 255, 220, 130, 0.8);
		fill(255,240,180);
		ellipse(650, 300, 130, 130);
	}
	else
	{
		fill(255,255,255,170);
		for(var i=0; i<46; i++)
		{
			ellipse((i*197) % width, (i*83) % 300, 2 + i%2, 2 + i%2);
		}
		drawGlow(730 + scrollPos*0.02, 150, 260, 240, 220, 255, 0.6);
		fill(246,236,206);
		ellipse(730 + scrollPos*0.02, 150, 150, 150);
		fill(224,210,176);
		ellipse(700 + scrollPos*0.02, 130, 32, 30);
		ellipse(762 + scrollPos*0.02, 172, 24, 22);
		ellipse(742 + scrollPos*0.02, 116, 14, 13);
	}
	// hills and the castle far away
	fill(isDay ? color(120,84,130) : color(42,26,70));
	beginShape();
	vertex(0, height);
	for(var x=0; x<=width; x+=32)
	{
		vertex(x, 330 - 40*sin((x - scrollPos*0.1)*0.006) - 18*sin((x - scrollPos*0.1)*0.019));
	}
	vertex(width, height);
	endShape(CLOSE);
	if(castle.x < 1500)
	{
		push();
		translate(760 + (scrollPos - 400)*0.35, 70 - castle.camera_y*0.12);
		fill(28,18,50);
		rect(0, 130, 460, 400);
		var towers = [[-40,40,100], [110,-30,90], [260,20,110], [410,60,90]];
		for(var i=0; i<4; i++)
		{
			rect(towers[i][0], towers[i][1] + 60, towers[i][2], 460);
			triangle(towers[i][0] - 14, towers[i][1] + 62, towers[i][0] + towers[i][2] + 14, towers[i][1] + 62, towers[i][0] + towers[i][2]/2, towers[i][1] - 40);
		}
		fill(255,200,90, 190 + 40*sin(frameCount*0.05));
		for(var i=0; i<9; i++)
		{
			rect(-14 + (i*61) % 470, 170 + (i*47) % 150, 13, 24, 7);
		}
		pop();
	}
}

function drawBricks(from, to, top, bottom, r, g, b) // a stone wall behind everything
{
	var left = max(from, -scrollPos - 20);
	var right = min(to, -scrollPos + width + 20);
	if(right <= left)
	{
		return;
	}
	noStroke();
	fill(r, g, b);
	rect(left, top, right - left, bottom - top);
	for(var row=floor(max(top, castle.camera_y)/46); row*46<min(bottom, castle.camera_y + height); row++)
	{
		for(var i=floor(left/92) - 1; i*92<right; i++)
		{
			var x = i*92 + (row % 2)*46;
			var kind = abs(i*7 + row*13) % 5;
			if(kind < 3)
			{
				var a = max(x, left);
				var z = min(x + 88, right);
				if(z > a)
				{
					fill(r + 7 + kind*4, g + 6 + kind*4, b + 9 + kind*4);
					rect(a, max(top, row*46), z - a, 42, 4);
				}
			}
		}
	}
}

function drawCastleWalls()
{
	drawBricks(1410, 3120, -100, CASTLE_FLOOR, 50, 42, 72);
	drawBricks(3120, 4930, -100, CASTLE_FLOOR + 40, 58, 38, 52);
	drawBricks(4930, 9130, -100, CASTLE_FLOOR + 200, 36, 44, 58);
	
	for(var x=1560; x<3050; x+=300) // tall windows of the great hall
	{
		if(isSeen(x, 120))
		{
			drawArchWindow(x, 400, 92, 210);
			drawBanner(x + 150, 700);
		}
	}
	if(isSeen(2250, 1000)) // a red carpet
	{
		fill(126,28,48);
		rect(1450, CASTLE_FLOOR - 4, 1630, 6);
	}
	// paintings with eyes that follow the player
	drawPainting(1880, 850, 0);
	drawPainting(2268, 850, 1);
	drawPainting(2960, 860, 2);
	
	// the library
	for(var x=3190; x<4860; x+=178)
	{
		if(isSeen(x + 80, 120) && !(x > 3680 && x < 4240))
		{
			drawBookcase(x, 330, 150, CASTLE_FLOOR - 330);
		}
	}
	if(isSeen(3970, 300))
	{
		drawArchWindow(3970, 520, 170, 330);
	}
	
	// the crypt around the train
	for(var x=5060; x<9000; x+=240)
	{
		if(!isSeen(x, 160))
		{
			continue;
		}
		noStroke();
		fill(24,30,42);
		arc(x, 850, 130, 190, PI, TWO_PI);
		rect(x - 65, 848, 130, 110);
		var kind = floor(x/240) % 3;
		if(kind == 0)
		{
			drawCoffin(x, 956);
		}
		else if(kind == 1)
		{
			for(var i=0; i<6; i++)
			{
				drawSkull(x - 36 + (i%3)*34 + (i > 2 ? 0 : 0), 944 - floor(i/3)*24, 0.8);
			}
		}
		else
		{
			fill(255,80,70, 150 + 80*sin(frameCount*0.06 + x)); // eyes in the dark
			ellipse(x - 14, 890, 9, 12);
			ellipse(x + 14, 890, 9, 12);
		}
		drawTorch(x + 120, 830);
	}
	for(var i=0; i<4; i++)
	{
		drawTorch(1500 + i*430, 800);
		drawTorch([3170, 3666, 4270, 4870][i], 800);
	}
}

function drawArchWindow(x, y, w, h)
{
	noStroke();
	fill(34,26,54);
	rect(x - w/2 - 8, y - 6, w + 16, h + 14);
	arc(x, y - 4, w + 16, w + 24, PI, TWO_PI);
	fill(castle.flash > 0 ? color(220,214,255) : color(84,76,150));
	rect(x - w/2, y, w, h);
	arc(x, y, w, w, PI, TWO_PI);
	fill(castle.flash > 0 ? color(255) : color(210,200,250,70));
	ellipse(x + w*0.18, y + 16, w*0.3, w*0.3);
	fill(34,26,54);
	rect(x - 3, y - w/2, 6, h + w/2);
	rect(x - w/2, y + h*0.3, w, 5);
	rect(x - w/2, y + h*0.68, w, 5);
	addLight(x, y + h*0.3, castle.flash > 0 ? 260 : w);
}

function drawBanner(x, y)
{
	fill(120,30,56);
	rect(x - 26, y - 160, 52, 120);
	triangle(x - 26, y - 41, x + 26, y - 41, x, y - 14);
	fill(226,178,80);
	rect(x - 30, y - 164, 60, 7, 3);
	drawBatShape(x, y - 104, 0.7, 0.4, [226,178,80]);
}

function drawPainting(x, y, kind)
{
	if(!isSeen(x, 100))
	{
		return;
	}
	noStroke();
	fill(178,132,58);
	rect(x - 44, y - 54, 88, 108, 5);
	fill([54,76,92][kind], [40,66,58][kind], [64,58,70][kind]);
	rect(x - 35, y - 45, 70, 90);
	fill([206,222,190][kind], [186,196,214][kind], [160,176,170][kind]);
	ellipse(x, y - 8, 38, 46);
	fill(40,26,44);
	arc(x, y - 16, 44, 40, PI, TWO_PI);
	quad(x - 24, y + 45, x + 24, y + 45, x + 14, y + 16, x - 14, y + 16);
	if(kind == 1)
	{
		triangle(x - 24, y - 26, x + 24, y - 26, x, y - 44);
	}
	fill(255);
	ellipse(x - 8, y - 8, 12, 9);
	ellipse(x + 9, y - 8, 12, 9);
	fill(170,20,30);
	var look = constrain((castle.x - x)*0.02, -3, 3); // they look at the player
	ellipse(x - 8 + look, y - 8, 5, 6);
	ellipse(x + 9 + look, y - 8, 5, 6);
	stroke(60,30,40);
	noFill();
	arc(x, y + 5, 16, 8, 0, PI);
	noStroke();
}

function drawBookcase(x, y, w, h)
{
	noStroke();
	fill(66,40,34);
	rect(x, y, w, h);
	for(var row=0; row*62<h - 20; row++)
	{
		fill(34,20,24);
		rect(x + 8, y + 8 + row*62, w - 16, 50);
		var at = 0;
		for(var i=0; at<w - 34; i++)
		{
			var kind = (i*5 + row*3 + floor(x/178)) % 6;
			var wide = 9 + (i*7 + row) % 8;
			var tall = 30 + (i*11 + row*5) % 15;
			fill([140,50,96,60,160,110][kind], [44,86,70,60,120,60][kind], [54,96,130,112,60,90][kind]);
			rect(x + 11 + at, y + 58 + row*62 - tall, wide, tall, 2);
			at += wide + 1;
		}
	}
}

function drawTorch(x, y)
{
	if(!isSeen(x, 160))
	{
		return;
	}
	noStroke();
	fill(74,58,66);
	rect(x - 4, y, 8, 34, 3);
	quad(x - 12, y - 5, x + 12, y - 5, x + 7, y + 8, x - 7, y + 8);
	var bend = 3*sin(frameCount*0.2 + x);
	fill(150,90,240);
	triangle(x - 9, y - 4, x + 9, y - 4, x + bend, y - 36);
	fill(222,190,255);
	triangle(x - 5, y - 4, x + 5, y - 4, x + bend*0.5, y - 21);
	drawGlow(x, y - 14, 90 + 6*sin(frameCount*0.17 + x), 170, 110, 255, 0.4);
	addLight(x, y - 10, 190);
}

function drawSkull(x, y, size)
{
	noStroke();
	fill(214,208,190);
	ellipse(x, y, 28*size, 26*size);
	rect(x - 7*size, y + 8*size, 14*size, 9*size, 2);
	fill(28,24,36);
	ellipse(x - 6*size, y + 1, 7*size, 8*size);
	ellipse(x + 6*size, y + 1, 7*size, 8*size);
}

function drawCoffin(x, y) // stands up, points at the top
{
	noStroke();
	fill(86,54,42);
	beginShape();
	vertex(x - 18, y); vertex(x + 18, y); vertex(x + 28, y - 74); vertex(x + 16, y - 104); vertex(x - 16, y - 104); vertex(x - 28, y - 74);
	endShape(CLOSE);
	fill(116,76,54);
	beginShape();
	vertex(x - 13, y - 5); vertex(x + 13, y - 5); vertex(x + 22, y - 73); vertex(x + 12, y - 98); vertex(x - 12, y - 98); vertex(x - 22, y - 73);
	endShape(CLOSE);
	fill(216,176,90);
	rect(x - 3, y - 86, 6, 36);
	rect(x - 11, y - 76, 22, 6);
}

function drawSlime() // under the drawbridge, the ghost bridge and the broken rails
{
	var parts = [[1000,1380], [3700,4250], [5300,8600]];
	noStroke();
	for(var i=0; i<3; i++)
	{
		var left = max(parts[i][0], -scrollPos - 20);
		var right = min(parts[i][1], -scrollPos + width + 20);
		if(right <= left)
		{
			continue;
		}
		fill(18,20,30);
		rect(left, CASTLE_FLOOR + 4, right - left, 260);
		fill(70,180,60);
		rect(left, CASTLE_FLOOR + 76, right - left, 200);
		fill(130,235,90);
		for(var x=floor(left/44)*44; x<right; x+=44)
		{
			if(x + 22 > left && x < right - 8)
			{
				ellipse(x + 14, CASTLE_FLOOR + 78 + 4*sin(frameCount*0.05 + x), 50, 14);
			}
		}
		fill(190,255,140,200);
		for(var j=0; j<6; j++)
		{
			var t = (frameCount + j*31) % 120;
			var x = left + ((j*173 + floor((frameCount + j*31)/120)*97) % max(1, right - left));
			ellipse(x, CASTLE_FLOOR + 88 - t*0.12, 4 + t*0.12, 4 + t*0.12);
		}
	}
}

function drawCastleSolid(s)
{
	noStroke();
	if(s.isTomb)
	{
		fill(92,92,116);
		rect(s.x, s.y + 10, s.w, s.h - 10);
		arc(s.x + s.w/2, s.y + 14, s.w, 28, PI, TWO_PI);
		fill(126,126,152);
		rect(s.x + 5, s.y + 14, s.w - 10, s.h - 16);
		arc(s.x + s.w/2, s.y + 16, s.w - 10, 22, PI, TWO_PI);
		fill(70,68,92);
		rect(s.x + s.w/2 - 3, s.y + 16, 6, 24);
		rect(s.x + s.w/2 - 10, s.y + 22, 20, 6);
		return;
	}
	if(s.isHouse) // a small stone house in the graveyard
	{
		fill(84,80,110);
		rect(s.x, s.y, s.w, s.h);
		fill(110,106,138);
		for(var i=0; i<4; i++)
		{
			rect(s.x + 10 + i*50, s.y + 26, 30, s.h - 30, 4);
		}
		fill(130,126,160);
		rect(s.x - 10, s.y, s.w + 20, 20, 4);
		fill(28,22,44);
		rect(s.x + 76, s.y + 70, 48, s.h - 70);
		arc(s.x + 100, s.y + 72, 48, 50, PI, TWO_PI);
		drawSkull(s.x + 100, s.y + 38, 0.9);
		return;
	}
	if(s.y >= CASTLE_FLOOR) // the ground
	{
		var isGrass = s.x < 0 || s.x > 8000;
		var left = max(s.x, -scrollPos - 30);
		var right = min(s.x + s.w, -scrollPos + width + 30);
		var parts = s.x < 0 ? [[left, right, true]] : (s.x > 8000 ? [[left, min(right, 10180), false], [max(left, 10180), right, true]] : [[left, right, false]]);
		for(var j=0; j<parts.length; j++)
		{
			var a = parts[j][0];
			var b = parts[j][1];
			if(b <= a)
			{
				continue;
			}
			fill(parts[j][2] ? color(48,34,50) : color(44,38,60));
			rect(a, s.y, b - a, s.h);
			fill(parts[j][2] ? color(64,96,72) : color(108,98,134));
			rect(a, s.y, b - a, parts[j][2] ? 12 : 16);
			if(parts[j][2])
			{
				for(var x=floor(a/18)*18 + 18; x<b - 8; x+=18)
				{
					triangle(x - 5, s.y + 2, x + 5, s.y + 2, x + 4*sin(frameCount*0.03 + x), s.y - 9 - abs(x) % 7);
				}
			}
			else
			{
				fill(74,66,98);
				for(var x=floor(a/70)*70 + 70; x<b; x+=70)
				{
					rect(x, s.y, 3, 16);
				}
				for(var x=floor(a/150)*150 + 150; x<b - 40; x+=150) // bones in the ground
				{
					drawSkull(x, s.y + 64 + abs(x/150) % 3*26, 0.7);
				}
			}
		}
		return;
	}
	fill(66,56,90); // the thick walls between the rooms
	rect(s.x, s.y, s.w, s.h);
	fill(86,76,114);
	for(var y=max(s.y, floor(castle.camera_y/46)*46); y<min(s.y + s.h, castle.camera_y + height); y+=46)
	{
		rect(s.x + 4, y, s.w - 8, min(41, s.y + s.h - y), 4);
	}
	fill(128,112,160);
	rect(s.x - 8, s.y + s.h - 16, s.w + 16, 16, 3);
}

function drawDrawbridge()
{
	if(!isSeen(1190, 400))
	{
		return;
	}
	var open = castle.doors[0].open;
	stroke(120,116,140);
	strokeWeight(5);
	push();
	translate(1384, CASTLE_FLOOR + 6);
	rotate((1 - open)*PI*0.47);
	line(-330, -4, -40, -230*open - 20);
	noStroke();
	fill(96,62,46);
	rect(-388, -6, 388, 20, 3);
	fill(126,84,60);
	for(var i=0; i<9; i++)
	{
		rect(-384 + i*43, -6, 38, 13, 2);
	}
	pop();
	strokeWeight(1);
	noStroke();
}

function drawCastleDoors()
{
	for(var i=0; i<castle.doors.length; i++)
	{
		var d = castle.doors[i];
		if(!isSeen(d.x, 160) || d.open >= 1)
		{
			continue;
		}
		noStroke();
		var up = d.h*d.open;
		if(i == 2) // the secret door looks like books
		{
			drawBookcase(d.x - 4, d.y + up, d.w + 8, d.h - up);
			continue;
		}
		if(i == 0 || i == 4) // iron gates
		{
			fill(60,58,78);
			for(var x=0; x<4; x++)
			{
				rect(d.x + x*10, d.y, 5, d.h - up);
				triangle(d.x + x*10 - 2, d.y + d.h - up, d.x + x*10 + 7, d.y + d.h - up, d.x + x*10 + 2, d.y + d.h - up + 12*(d.open > 0 ? 1 : 0));
			}
			for(var y=20; y<d.h - up; y+=48)
			{
				rect(d.x - 2, d.y + y, d.w + 4, 6);
			}
			continue;
		}
		fill(84,50,42);
		rect(d.x, d.y, d.w, d.h - up, 3);
		fill(112,70,54);
		rect(d.x + 5, d.y, d.w - 10, max(0, d.h - up - 6));
		fill(180,140,70);
		for(var y=24; y<d.h - up; y+=62)
		{
			rect(d.x, d.y + y, d.w, 7);
		}
	}
	if(isSeen(9130, 160)) // the three candles above the tower door
	{
		for(var i=0; i<3; i++)
		{
			fill(36,28,56);
			ellipse(9130, 640 + i*44, 36, 36);
			if(castleProgress.candles[i])
			{
				var c = getCandleColour(i);
				fill(c[0], c[1], c[2]);
				ellipse(9130, 640 + i*44, 23, 23);
				addLight(9130, 640 + i*44, 70);
			}
		}
	}
}

function getCandleColour(i)
{
	return [[255,214,90], [110,200,255], [255,110,120]][i];
}

function drawLedges()
{
	for(var i=0; i<castle.ledges.length; i++)
	{
		var l = castle.ledges[i];
		if(l.x + l.w + scrollPos < -80 || l.x + scrollPos > width + 80)
		{
			continue;
		}
		noStroke();
		if(l.kind == 'balcony')
		{
			fill(112,98,140);
			rect(l.x, l.y, l.w, 18, 3);
			fill(78,66,104);
			rect(l.x, l.y + 18, l.w, 8);
			for(var x=l.x + 30; x<l.x + l.w; x+=110)
			{
				quad(x - 18, l.y + 26, x + 18, l.y + 26, x + 8, l.y + 62, x - 8, l.y + 62);
			}
		}
		else if(l.kind == 'chandelier')
		{
			stroke(96,88,110);
			strokeWeight(3);
			line(l.x + l.w/2, l.y - 8, l.home + l.w/2, 0);
			line(l.x + 8, l.y, l.x + l.w/2, l.y - 60);
			line(l.x + l.w - 8, l.y, l.x + l.w/2, l.y - 60);
			strokeWeight(1);
			noStroke();
			fill(196,150,70);
			rect(l.x, l.y, l.w, 13, 6);
			fill(148,108,50);
			arc(l.x + l.w/2, l.y + 12, 60, 34, 0, PI);
			for(var j=0; j<4; j++)
			{
				var x = l.x + 12 + j*(l.w - 24)/3;
				fill(236,226,206);
				rect(x - 4, l.y + 9, 8, 15, 2);
				fill(255,196,90);
				ellipse(x, l.y + 30, 8, 13 + 2*sin(frameCount*0.3 + j));
			}
			addLight(l.x + l.w/2, l.y + 16, 170);
			drawGlow(l.x + l.w/2, l.y + 26, 120, 255, 190, 100, 0.35);
		}
		else if(l.kind == 'shelf')
		{
			fill(132,86,60);
			rect(l.x, l.y, l.w, 13, 3);
			fill(92,56,44);
			rect(l.x, l.y + 13, l.w, 6);
			triangle(l.x + 12, l.y + 18, l.x + 34, l.y + 18, l.x + 12, l.y + 44);
			triangle(l.x + l.w - 12, l.y + 18, l.x + l.w - 34, l.y + 18, l.x + l.w - 12, l.y + 44);
		}
		else // the ghost bridge
		{
			var see = l.lit > 60 ? 230 : (l.lit > 0 ? 90 + 130*(floor(l.lit/6) % 2) : 34);
			fill(150,240,255, see);
			rect(l.x, l.y, l.w, 15, 5);
			fill(230,252,255, see);
			for(var x=8; x<l.w - 20; x+=34)
			{
				rect(l.x + x, l.y + 3, 26, 5, 2);
			}
			if(l.lit > 0)
			{
				addLight(l.x + l.w/2, l.y, 130);
			}
		}
	}
}

function drawCastleThings() // graves, levers, candles, lamps, magic paintings
{
	noStroke();
	if(castle.x < 1700)
	{
		var trees = [[-140,1], [170,0.8], [600,1.15], [980,0.9]];
		for(var i=0; i<trees.length; i++)
		{
			if(isSeen(trees[i][0], 150))
			{
				push();
				translate(trees[i][0], CASTLE_FLOOR + 4);
				scale(trees[i][1]);
				drawSpookyTree();
				pop();
			}
		}
		for(var i=0; i<6; i++) // small crosses
		{
			var x = [-60, 90, 250, 430, 590, 1000][i];
			fill(98,96,122);
			rect(x - 4, CASTLE_FLOOR - 44, 8, 46, 2);
			rect(x - 14, CASTLE_FLOOR - 34, 28, 8, 2);
		}
		fill(255,130,40); // pumpkins
		for(var i=0; i<3; i++)
		{
			drawPumpkin([20, 412, 960][i], CASTLE_FLOOR - 13);
		}
	}
	if(!castleProgress.hasLantern && isSeen(330, 100))
	{
		fill(92,64,52);
		rect(308, CASTLE_FLOOR - 34, 44, 36, 5);
		fill(126,90,70);
		ellipse(330, CASTLE_FLOOR - 34, 44, 13);
		drawLanternShape(330, CASTLE_FLOOR - 58 + 3*sin(frameCount*0.06), 1.3);
		addLight(330, CASTLE_FLOOR - 56, 160);
	}
	for(var i=0; i<castle.levers.length; i++)
	{
		var l = castle.levers[i];
		if(isSeen(l.x, 60) && l.seen > 0)
		{
			drawLever(l.x, l.y, castleProgress.levers[i], l.seen);
		}
	}
	for(var i=0; i<3; i++)
	{
		drawMagicCandle(castle.candles[i], i);
	}
	if(!castle.hasTicket && isSeen(10485, 60)) // the golden train ticket
	{
		push();
		translate(10485, CASTLE_FLOOR - 42 + 4*sin(frameCount*0.06));
		rotate(-0.2);
		drawGlow(0, 0, 60, 255, 230, 140, 0.7);
		noStroke();
		fill(255,214,90);
		rect(-24, -13, 48, 26, 4);
		fill(140,70,40);
		rect(-13, -7, 26, 3);
		rect(-13, -1, 26, 3);
		rect(-13, 5, 16, 3);
		pop();
	}
	for(var i=0; i<castle.paintings.length; i++)
	{
		var p = castle.paintings[i];
		if(!isSeen(p.x, 100))
		{
			continue;
		}
		noStroke();
		fill(206,160,74);
		rect(p.x - 42, p.y - 128, 84, 124, 6);
		fill(30,16,60);
		rect(p.x - 34, p.y - 120, 68, 108);
		noFill();
		strokeWeight(4);
		for(var j=0; j<5; j++) // a swirl
		{
			stroke(120 + j*26, 80 + j*30, 230, 220);
			arc(p.x, p.y - 66, 62 - j*12, 96 - j*18, frameCount*0.05 + j*0.8, frameCount*0.05 + j*0.8 + PI*1.2);
		}
		strokeWeight(1);
		noStroke();
		drawGlow(p.x, p.y - 66, 100, 160, 110, 255, 0.4);
		addLight(p.x, p.y - 66, 130);
	}
	for(var i=0; i<castle.checkpoints.length; i++) // stone bats with a lamp
	{
		var x = castle.checkpoints[i] + 46;
		if(!isSeen(x, 100))
		{
			continue;
		}
		var isOn = checkpoint.isReached && checkpoint.x_pos >= castle.checkpoints[i];
		noStroke();
		fill(104,98,130);
		quad(x - 20, CASTLE_FLOOR + 2, x + 20, CASTLE_FLOOR + 2, x + 12, CASTLE_FLOOR - 42, x - 12, CASTLE_FLOOR - 42);
		drawBatShape(x, CASTLE_FLOOR - 58, 0.9, 0.5, [134,128,164]);
		if(isOn)
		{
			drawGlow(x, CASTLE_FLOOR - 82, 100, 120, 255, 170, 0.7);
			addLight(x, CASTLE_FLOOR - 80, 190);
		}
		fill(isOn ? color(130,255,170) : color(74,70,96));
		ellipse(x, CASTLE_FLOOR - 82, 20, 24 + (isOn ? 3*sin(frameCount*0.2) : 0));
	}
}

function drawSpookyTree()
{
	stroke(30,20,36);
	strokeWeight(20);
	line(0, 0, 4, -90);
	strokeWeight(11);
	line(4, -86, -34, -150);
	line(4, -90, 40, -160);
	strokeWeight(6);
	line(-34, -150, -70, -166);
	line(-34, -150, -36, -200);
	line(40, -160, 78, -174);
	line(40, -160, 36, -214);
	line(-18, -124, -56, -118);
	strokeWeight(1);
	noStroke();
	fill(255,210,90);
	ellipse(-5, -70, 8, 11); // the tree has eyes
	ellipse(11, -70, 8, 11);
	fill(20,10,24);
	ellipse(-5, -69, 3, 7);
	ellipse(11, -69, 3, 7);
}

function drawPumpkin(x, y)
{
	if(!isSeen(x, 60))
	{
		return;
	}
	noStroke();
	fill(232,112,34);
	ellipse(x - 11, y, 22, 28);
	ellipse(x + 11, y, 22, 28);
	fill(250,140,50);
	ellipse(x, y, 22, 30);
	fill(80,120,60);
	rect(x - 3, y - 21, 6, 9, 2);
	fill(255,236,120);
	triangle(x - 13, y - 1, x - 4, y - 1, x - 8, y - 9);
	triangle(x + 13, y - 1, x + 4, y - 1, x + 8, y - 9);
	arc(x, y + 3, 22, 14, 0, PI);
	addLight(x, y, 80);
}

function drawLanternShape(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	stroke(180,140,70);
	noFill();
	strokeWeight(2);
	arc(0, -11, 15, 17, PI, TWO_PI);
	strokeWeight(1);
	noStroke();
	fill(180,140,70);
	quad(-9, -8, 9, -8, 6, -13, -6, -13);
	rect(-9, 9, 18, 4, 2);
	fill(255,232,140);
	rect(-7, -8, 14, 17, 3);
	fill(255,150,60);
	ellipse(0, 2, 7, 11);
	pop();
}

function drawLever(x, y, isDown, see)
{
	push();
	translate(x, y);
	noStroke();
	fill(120,110,146, 255*see);
	rect(-19, -13, 38, 14, 4);
	stroke(190,180,206, 255*see);
	strokeWeight(6);
	var angle = isDown ? 0.8 : -0.8;
	line(0, -10, 38*sin(angle), -10 - 38*cos(angle));
	strokeWeight(1);
	noStroke();
	fill(isDown ? color(110,220,130, 255*see) : color(230,70,80, 255*see));
	ellipse(38*sin(angle), -10 - 38*cos(angle), 17, 17);
	pop();
	if(see > 0.3)
	{
		addLight(x, y - 30, 90);
	}
}

function drawMagicCandle(c, number)
{
	if(!isSeen(c.x, 120))
	{
		return;
	}
	var colour = getCandleColour(number);
	noStroke();
	fill(170,130,64);
	rect(c.x - 5, c.y - 42, 10, 42);
	quad(c.x - 24, c.y + 1, c.x + 24, c.y + 1, c.x + 8, c.y - 10, c.x - 8, c.y - 10);
	quad(c.x - 21, c.y - 48, c.x + 21, c.y - 48, c.x + 10, c.y - 37, c.x - 10, c.y - 37);
	fill(238,230,214);
	rect(c.x - 9, c.y - 84, 18, 37, 4);
	fill(colour[0], colour[1], colour[2], 110);
	rect(c.x - 9, c.y - 70, 18, 7);
	stroke(50);
	line(c.x, c.y - 84, c.x, c.y - 91);
	noStroke();
	if(c.light > 0)
	{
		drawGlow(c.x, c.y - 100, 60 + 80*c.light, colour[0], colour[1], colour[2], 0.8);
		fill(colour[0], colour[1], colour[2]);
		ellipse(c.x, c.y - 100, 17*c.light, 30*c.light + 2*sin(frameCount*0.3));
		fill(255);
		ellipse(c.x, c.y - 95, 7*c.light, 13*c.light);
	}
	addLight(c.x, c.y - 90, 100 + 130*c.light);
}

// ------------------------------
// Traps, creatures and the train
// ------------------------------
function drawAxeBlade(size)
{
	noStroke();
	fill(196,204,222);
	arc(0, 0, 92*size, 66*size, 0.15, PI - 0.15);
	fill(150,158,184);
	rect(-24*size, -10*size, 48*size, 18*size, 4);
	fill(238,244,255);
	arc(0, 5*size, 88*size, 58*size, 0.5, PI - 0.5);
	fill(196,204,222);
	arc(0, 0, 82*size, 50*size, 0.3, PI - 0.3);
}

function drawTraps()
{
	for(var i=0; i<castle.axes.length; i++)
	{
		var a = castle.axes[i];
		if(!isSeen(a.x, 360))
		{
			continue;
		}
		var p = getAxePoint(a);
		stroke(104,84,78);
		strokeWeight(9);
		line(a.x, 690, p.x, p.y);
		strokeWeight(1);
		noStroke();
		fill(130,116,150);
		ellipse(a.x, 690, 30, 30);
		push();
		translate(p.x, p.y);
		rotate(-p.angle);
		drawAxeBlade(1);
		pop();
		addLight(p.x, p.y, 70);
	}
	for(var i=0; i<castle.books.length; i++)
	{
		var b = castle.books[i];
		if(!isSeen(b.x, 60))
		{
			continue;
		}
		noStroke();
		if(b.sleep > 0) // closed, and shaking just before it wakes up
		{
			var shake = b.sleep < 50 ? 2*sin(b.sleep) : 0;
			fill(150,40,60);
			rect(b.x - 17 + shake, b.y - 21, 34, 42, 4);
			fill(244,234,210);
			rect(b.x + 12 + shake, b.y - 17, 4, 34);
			stroke(255,226,150);
			strokeWeight(2);
			noFill();
			arc(b.x - 8 + shake, b.y - 3, 9, 6, 0, PI);
			arc(b.x + 5 + shake, b.y - 3, 9, 6, 0, PI);
			strokeWeight(1);
			noStroke();
			fill(255);
			textSize(14);
			text("z", b.x + 20, b.y - 20 - (210 - b.sleep) % 40*0.4);
			continue;
		}
		var flap = 13*sin(frameCount*0.3 + i);
		fill(150,40,60);
		quad(b.x, b.y + 5, b.x - 31, b.y - 5 - flap, b.x - 31, b.y + 4 - flap, b.x, b.y + 13);
		quad(b.x, b.y + 5, b.x + 31, b.y - 5 - flap, b.x + 31, b.y + 4 - flap, b.x, b.y + 13);
		fill(244,234,210);
		quad(b.x, b.y - 2, b.x - 28, b.y - 10 - flap, b.x - 28, b.y - 3 - flap, b.x, b.y + 8);
		quad(b.x, b.y - 2, b.x + 28, b.y - 10 - flap, b.x + 28, b.y - 3 - flap, b.x, b.y + 8);
		fill(200,20,40);
		ellipse(b.x - 9, b.y - 4 - flap*0.3, 6, 7);
		ellipse(b.x + 9, b.y - 4 - flap*0.3, 6, 7);
		addLight(b.x, b.y, 70);
	}
	for(var i=0; i<castle.knights.length; i++)
	{
		if(isSeen(castle.knights[i].x, 160))
		{
			drawKnight(castle.knights[i]);
		}
	}
}

function drawKnight(k)
{
	var t = k.time;
	var shake = t > 0 && t < 30 ? 2*sin(t*1.7) : 0;
	var angle = t == 0 ? 0 : (t < 46 ? 0.5*min(1, t/20) : (t < 60 ? -1.5 : -1.5*max(0, 1 - (t - 60)/80)));
	push();
	translate(k.x + shake, CASTLE_FLOOR);
	noStroke();
	fill(70,60,92);
	rect(-32, -8, 64, 10, 2);
	fill(126,134,160);
	rect(-19, -46, 14, 40, 3);
	rect(5, -46, 14, 40, 3);
	fill(152,160,188);
	quad(-24, -98, 24, -98, 16, -42, -16, -42);
	fill(182,190,214);
	ellipse(-24, -92, 21, 19);
	ellipse(24, -92, 21, 19);
	ellipse(0, -114, 34, 38);
	fill(30,24,44);
	rect(-13, -119, 26, 8, 3);
	fill(t > 0 ? color(255,60,50) : color(30,24,44));
	ellipse(-6, -115, 6, 5);
	ellipse(6, -115, 6, 5);
	fill(190,40,60);
	arc(0, -133, 13, 28, PI, TWO_PI);
	push(); // the axe
	translate(-24, -86);
	rotate(angle);
	stroke(106,74,58);
	strokeWeight(6);
	line(0, 36, 0, -72);
	strokeWeight(1);
	translate(0, -66);
	rotate(PI/2);
	drawAxeBlade(0.7);
	pop();
	pop();
	addLight(k.x, CASTLE_FLOOR - 90, t > 0 ? 160 : 60);
}

function drawRails()
{
	var left = max(4990, -scrollPos - 30);
	var right = min(TRAIN_END + 60, -scrollPos + width + 30);
	if(right <= left)
	{
		return;
	}
	noStroke();
	for(var x=floor(left/42)*42; x<right; x+=42)
	{
		var isGap = false;
		for(var i=0; i<castle.tracks.length; i++)
		{
			if(castle.tracks[i].kind == 'gap' && abs(x + 20 - castle.tracks[i].x) < 80)
			{
				isGap = true;
			}
		}
		if(isGap || x < 5000)
		{
			continue;
		}
		fill(88,58,46);
		rect(x + 8, CASTLE_FLOOR + 2, 22, 13, 2);
		fill(150,154,176);
		rect(x, CASTLE_FLOOR - 4, 43, 7);
		if(x > 5290 && x < 8590 && floor(x/42) % 4 == 0)
		{
			fill(62,44,42);
			rect(x + 12, CASTLE_FLOOR + 14, 15, 90);
		}
	}
	for(var i=0; i<castle.tracks.length; i++)
	{
		var o = castle.tracks[i];
		if(!isSeen(o.x, 520))
		{
			continue;
		}
		var sign = o.x - 290; // a sign before every obstacle
		fill(96,66,50);
		rect(sign - 4, CASTLE_FLOOR - 86, 8, 88);
		fill(o.kind == 'axe' ? color(90,190,255) : color(255,196,70));
		rect(sign - 23, CASTLE_FLOOR - 124, 46, 42, 7);
		fill(30,22,44);
		if(o.kind == 'axe')
		{
			triangle(sign - 13, CASTLE_FLOOR - 113, sign + 13, CASTLE_FLOOR - 113, sign, CASTLE_FLOOR - 92);
		}
		else
		{
			triangle(sign - 13, CASTLE_FLOOR - 93, sign + 13, CASTLE_FLOOR - 93, sign, CASTLE_FLOOR - 114);
		}
		addLight(sign, CASTLE_FLOOR - 100, 90);
		if(o.kind == 'coffin' && !o.isHit)
		{
			push();
			translate(o.x + 50, CASTLE_FLOOR - 26);
			rotate(-PI/2);
			drawCoffin(0, 0);
			pop();
			addLight(o.x, CASTLE_FLOOR - 24, 100);
		}
		if(o.kind == 'axe')
		{
			stroke(104,84,78);
			strokeWeight(9);
			line(o.x, 700, o.x, CASTLE_FLOOR - 124);
			strokeWeight(1);
			push();
			translate(o.x, CASTLE_FLOOR - 118);
			drawAxeBlade(1);
			pop();
			addLight(o.x, CASTLE_FLOOR - 100, 100);
		}
	}
}

function drawTrain(inFront)
{
	var t = castle.train;
	if(!isSeen(t.x, 300))
	{
		return;
	}
	var y = CASTLE_FLOOR - 6 - t.up;
	push();
	translate(t.x, y);
	noStroke();
	if(!inFront)
	{
		fill(40,32,60); // the back of the wagon
		rect(-40, -52, 78, 30, 5);
	}
	else
	{
		fill(110,60,150);
		quad(-46, -40, 46, -40, 38, -8, -38, -8);
		fill(142,86,186);
		rect(-49, -46, 98, 10, 5);
		drawSkull(0, -25, 0.8);
		for(var i=-1; i<=1; i+=2)
		{
			fill(48,42,66);
			ellipse(i*25, -5, 25, 25);
			push();
			translate(i*25, -5);
			rotate(t.x*0.08);
			fill(150,144,176);
			rect(-10, -2, 20, 4);
			rect(-2, -10, 4, 20);
			pop();
		}
		// the ghost engine in front
		fill(120,230,220,215);
		rect(60, -48, 74, 38, 9);
		rect(60, -76, 30, 40, 5);
		rect(108, -68, 13, 24, 3);
		quad(132, -30, 160, -6, 132, -6, 126, -14);
		fill(30,40,60);
		rect(66, -69, 18, 16, 3);
		ellipse(114, -30, 9, 12);
		ellipse(99, -30, 9, 12);
		fill(48,42,66);
		ellipse(77, -5, 25, 25);
		ellipse(116, -5, 25, 25);
		stroke(150,144,176);
		strokeWeight(4);
		line(46, -20, 62, -20);
		strokeWeight(1);
		noStroke();
		for(var i=0; i<5; i++) // ghostly smoke
		{
			var s = (frameCount*1.4 + i*22) % 110;
			fill(200,250,250, 130 - s*1.15);
			ellipse(114 - s*(t.isRiding ? 1.8 : 0.3), -74 - s*0.55, 15 + s*0.25, 13 + s*0.22);
		}
	}
	pop();
	addLight(t.x + 40, y - 40, 260);
}

function drawBatShape(x, y, size, flap, c)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(c[0], c[1], c[2]);
	for(var i=-1; i<=1; i+=2)
	{
		beginShape();
		vertex(i*4, -4); vertex(i*22, -16*flap - 4); vertex(i*36, 2 - 14*flap); vertex(i*27, 6 - 4*flap); vertex(i*20, 12 - 6*flap); vertex(i*12, 7); vertex(i*4, 10);
		endShape(CLOSE);
		triangle(i*2, -9, i*9, -9, i*8, -19);
	}
	ellipse(0, 0, 18, 23);
	pop();
}

function drawBats()
{
	for(var i=0; i<castle.bats.length; i++)
	{
		var b = castle.bats[i];
		if(!isSeen(b.x, 60))
		{
			continue;
		}
		if(!b.isAwake) // hangs upside down
		{
			push();
			translate(b.x, b.y);
			rotate(PI);
			drawBatShape(0, 0, 0.8, -1.2, [98,66,124]);
			pop();
		}
		else
		{
			drawBatShape(b.x, b.y, 0.95, sin(b.time*0.5), [104,66,132]);
		}
		fill(255,220,80);
		var side = b.isAwake ? -1 : 1;
		ellipse(b.x - 4, b.y + side*4, 4, 5);
		ellipse(b.x + 4, b.y + side*4, 4, 5);
		addLight(b.x, b.y, 60);
	}
}

function drawGhostShape(x, y, size, see, isScared)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(214,240,255, see);
	beginShape();
	for(var a=0; a<=10; a++)
	{
		vertex(-27*cos(a*PI/10), -14 - 27*sin(a*PI/10));
	}
	for(var i=0; i<=8; i++)
	{
		vertex(27 - i*6.75, 24 + (i%2 == 0 ? -6 : 5) + 3*sin(frameCount*0.15 + i));
	}
	endShape(CLOSE);
	fill(26,24,54, min(255, see + 60));
	if(isScared)
	{
		ellipse(-9, -14, 11, 15);
		ellipse(9, -14, 11, 15);
		ellipse(0, 4, 13, 17);
	}
	else
	{
		push();
		rotate(0.25);
		ellipse(-12, -11, 9, 13);
		pop();
		push();
		rotate(-0.25);
		ellipse(12, -11, 9, 13);
		pop();
		arc(0, 1, 21, 13, 0, PI);
		fill(255, see);
		triangle(-6, 1, -1, 1, -3, 6);
		triangle(6, 1, 1, 1, 3, 6);
	}
	pop();
}

function drawGhosts()
{
	for(var i=0; i<castle.ghosts.length; i++)
	{
		var g = castle.ghosts[i];
		if(!isSeen(g.x, 80) || g.gone > 0)
		{
			continue;
		}
		var isBurning = isLit(g.x, g.y, 26);
		var shake = isBurning ? 3*sin(frameCount*1.3) : 0;
		drawGhostShape(g.x + shake, g.y, 0.6 + 0.4*g.life/42, 110 + 90*g.life/42, isBurning);
		addLight(g.x, g.y, 110);
	}
}

function drawFog()
{
	if(castle.x > 1700 && castle.x < 10000)
	{
		return;
	}
	noStroke();
	for(var i=0; i<14; i++)
	{
		var x = -scrollPos + (((i*131 + frameCount*0.5) % 1400) + 1400) % 1400 - 180;
		if(x < 1330 || x > 10260)
		{
			fill(190,180,220,26);
			ellipse(x, CASTLE_FLOOR - 6 + (i*17) % 40, 300, 54);
		}
	}
}

// ------------------------------
// The tower and the vampire
// ------------------------------
function drawTowerRoom()
{
	drawBricks(9130, 10180, -100, CASTLE_FLOOR, 62, 34, 56);
	if(!isSeen(9655, 1100))
	{
		return;
	}
	noStroke();
	fill(130,26,46);
	rect(9170, CASTLE_FLOOR - 4, 970, 6);
	// the throne
	fill(54,30,48);
	rect(10040, 846, 74, 154, 6);
	triangle(10036, 850, 10062, 850, 10048, 806);
	triangle(10092, 850, 10118, 850, 10106, 806);
	fill(160,30,54);
	rect(10050, 872, 54, 74, 5);
	rect(10032, 946, 88, 20, 5);
	for(var i=0; i<castle.curtains.length; i++)
	{
		var c = castle.curtains[i];
		fill(38,22,44);
		rect(c.x - 82, 660, 164, 232, 6);
		arc(c.x, 664, 164, 150, PI, TWO_PI);
		fill(255, 226, 150);
		rect(c.x - 72, 664, 144, 220);
		arc(c.x, 666, 144, 132, PI, TWO_PI);
		fill(255,250,220);
		ellipse(c.x + 14, 716, 66, 66);
		fill(38,22,44);
		rect(c.x - 3, 600, 6, 286);
		rect(c.x - 72, 760, 144, 5);
		var wide = 76*(1 - c.open*0.78); // the curtains
		for(var j=-1; j<=1; j+=2)
		{
			for(var k=0; k<5; k++)
			{
				fill(k % 2 == 0 ? color(150,24,48) : color(118,16,40));
				rect(j < 0 ? c.x - 84 + k*wide/4.4 : c.x + 84 - (k + 1)*wide/4.4, 594, wide/4.4 + 1, 300, 3);
			}
		}
		fill(206,160,74);
		rect(c.x - 96, 586, 192, 11, 5);
		if(!c.isDone && !castleProgress.vampireBeaten) // the rope to pull
		{
			stroke(226,190,110);
			strokeWeight(4);
			var pull = c.time > 60 ? 14 : 0;
			line(c.x, 596, c.x, 940 + pull);
			strokeWeight(1);
			noStroke();
			fill(226,190,110);
			ellipse(c.x, 942 + pull, 14, 14);
			triangle(c.x - 9, 966 + pull, c.x + 9, 966 + pull, c.x, 944 + pull);
			addLight(c.x, 930, 80);
		}
		if(c.open > 0.05) // sunlight falls in
		{
			fill(255,226,140, 110*c.open);
			quad(c.x - 72, 640, c.x + 72, 640, c.x + 130, CASTLE_FLOOR, c.x - 130, CASTLE_FLOOR);
			addLight(c.x, 820, 330*c.open);
		}
	}
	drawTorch(9250, 780);
	drawTorch(9525, 780);
	drawTorch(9795, 780);
	drawTorch(10080, 780);
}

function drawVampire()
{
	var v = castle.vampire;
	if(v.gone > 0) // flies away as a tiny bat
	{
		if(v.gone < 200)
		{
			drawBatShape(v.x + v.gone*2, v.y - v.gone*2.4, max(0.3, 1.2 - v.gone*0.01), sin(v.gone*0.5), [70,40,90]);
		}
		return;
	}
	if(!isSeen(v.x, 160) || castle.doors[3].open > 0.5)
	{
		return;
	}
	addLight(v.x, v.y - 30, 150);
	if(v.state == 'mist')
	{
		for(var i=0; i<7; i++)
		{
			var a = i*0.9 + frameCount*0.07;
			drawBatShape(v.x + 46*cos(a), v.y - 20 + 34*sin(a*1.3), 0.6, sin(frameCount*0.5 + i), [84,44,110]);
		}
		return;
	}
	var isStunned = v.state == 'stunned';
	var wide = v.state == 'warn' || v.state == 'swoop' ? 1 : 0.35 + 0.1*sin(frameCount*0.08);
	push();
	translate(v.x + (v.burn > 0 ? 2*sin(frameCount*1.4) : 0), v.y);
	scale(v.facing, 1);
	if(v.state == 'swoop')
	{
		rotate(0.35);
	}
	noStroke();
	fill(30,16,40); // the cape
	beginShape();
	vertex(0, -58); vertex(-30 - 44*wide, -46 + 20*(1 - wide)); vertex(-26 - 34*wide, 0); vertex(-34 - 16*wide, 36);
	vertex(-10, 26); vertex(10, 26); vertex(34 + 16*wide, 36); vertex(26 + 34*wide, 0); vertex(30 + 44*wide, -46 + 20*(1 - wide));
	endShape(CLOSE);
	fill(170,20,44);
	beginShape();
	vertex(0, -52); vertex(-22 - 30*wide, -36 + 16*(1 - wide)); vertex(-18 - 20*wide, 20); vertex(0, 18); vertex(18 + 20*wide, 20); vertex(22 + 30*wide, -36 + 16*(1 - wide));
	endShape(CLOSE);
	fill(40,34,58); // body
	rect(-15, -46, 30, 50, 5);
	rect(-13, 0, 11, 30, 3);
	rect(3, 0, 11, 30, 3);
	fill(236,236,244);
	triangle(-9, -46, 11, -46, 1, -20);
	fill(190,20,40);
	triangle(-6, -44, 1, -40, -6, -36);
	triangle(8, -44, 1, -40, 8, -36);
	fill(30,16,40); // collar
	triangle(-22, -46, -4, -48, -26, -76);
	triangle(22, -46, 6, -48, 28, -76);
	fill(v.hurt > 0 || v.burn > 0 || isStunned ? color(255,176,130) : color(206,214,226)); // head
	ellipse(1, -64, 33, 37);
	triangle(-15, -66, -13, -56, -23, -74);
	triangle(17, -66, 15, -56, 25, -74);
	fill(20,14,30);
	arc(1, -70, 36, 32, PI, TWO_PI);
	triangle(-8, -71, 10, -71, 2, -59);
	if(isStunned)
	{
		stroke(60,20,30);
		strokeWeight(2);
		for(var i=-1; i<=1; i+=2)
		{
			line(2 + i*8 - 3, -65, 2 + i*8 + 3, -59);
			line(2 + i*8 + 3, -65, 2 + i*8 - 3, -59);
		}
		strokeWeight(1);
		noStroke();
	}
	else
	{
		fill(v.state == 'warn' || v.state == 'swoop' ? color(255,30,30) : color(220,60,50));
		ellipse(-5, -62, 8, 6);
		ellipse(9, -62, 8, 6);
	}
	fill(90,10,24);
	arc(2, -53, 17, 11, 0, PI);
	fill(255);
	triangle(-5, -53, -1, -53, -3, -46);
	triangle(5, -53, 9, -53, 7, -46);
	pop();
	if(isStunned) // stars around his head
	{
		fill(255,226,110);
		for(var i=0; i<4; i++)
		{
			ellipse(v.x + 30*cos(frameCount*0.1 + i*1.57), v.y - 92 + 7*sin(frameCount*0.1 + i*1.57), 8, 8);
		}
	}
	if(v.burn > 0 || isStunned) // smoke
	{
		for(var i=0; i<4; i++)
		{
			var t = (frameCount + i*11) % 44;
			fill(240,220,220, 150 - t*3.3);
			ellipse(v.x - 18 + i*12, v.y - 70 - t, 9 + t*0.3, 9 + t*0.3);
		}
	}
	if(v.burn > 0)
	{
		fill(20,12,30,200);
		rect(v.x - 32, v.y - 112, 64, 10, 5);
		fill(255,196,80);
		rect(v.x - 30, v.y - 110, max(6, 60*v.burn/40), 6, 3);
	}
}

// ------------------------------
// The player, the light and the dark
// ------------------------------
function drawExplorer()
{
	addLight(castle.x, castle.y - 40, castleProgress.hasLantern ? 210 : 170);
	push();
	translate(-scrollPos, castle.camera_y); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = castle.y - castle.camera_y;
	if(castle.dead > 0)
	{
		if(castle.dead < 40)
		{
			drawingContext.globalAlpha = 1 - castle.dead/40;
			drawGameChar();
			drawingContext.globalAlpha = 1;
		}
		gameChar_y = real_y;
		pop();
		drawGhostShape(castle.x + 14*sin(castle.dead*0.09), castle.y - 40 - castle.dead*1.3, 0.9, min(210, castle.dead*7), true);
		addLight(castle.x, castle.y - 40 - castle.dead*1.3, 170);
		return;
	}
	if(castle.safe == 0 || castle.safe % 10 >= 4) // blinks after a hit.
	{
		push();
		if(castle.isDucking)
		{
			translate(0, gameChar_y);
			scale(1, 0.58);
			translate(0, -gameChar_y);
		}
		drawGameChar();
		pop();
		if(castleProgress.hasLantern)
		{
			var hand_x = gameChar_x + castle.facing*19;
			var hand_y = gameChar_y - (castle.isDucking ? 20 : 34);
			stroke(isSoul ? color(255) : color(255,222,173));
			strokeWeight(6);
			line(gameChar_x + castle.facing*6, hand_y - 8, hand_x, hand_y - 8);
			strokeWeight(1);
			noStroke();
			drawLanternShape(hand_x, hand_y + 6, 0.85);
		}
	}
	gameChar_y = real_y;
	pop();
}

function drawCastleDarkness() // a dark picture with holes where there is light
{
	var wanted = 0.45;
	if(castle.x > 1420)
	{
		wanted = 0.68;
	}
	if(castle.x > 3120)
	{
		wanted = 0.76;
	}
	if(castle.x > 4930)
	{
		wanted = 0.6;
	}
	if(castleProgress.vampireBeaten && castle.x > 9100)
	{
		wanted = 0.12;
	}
	if(castle.x > 10180)
	{
		wanted = 0;
	}
	if(isFlying)
	{
		wanted *= 0.5;
	}
	castle.dark = castle.dark === undefined ? wanted : castle.dark + (wanted - castle.dark)*0.05;
	if(castle.dark < 0.02)
	{
		return;
	}
	if(!window.darkCanvas)
	{
		darkCanvas = document.createElement('canvas');
		darkCanvas.width = 512;
		darkCanvas.height = 288;
	}
	var ctx = darkCanvas.getContext('2d');
	ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
	ctx.globalCompositeOperation = 'source-over';
	ctx.clearRect(0, 0, 1024, 576);
	ctx.fillStyle = 'rgba(8,4,26,' + castle.dark + ')';
	ctx.fillRect(0, 0, 1024, 576);
	ctx.globalCompositeOperation = 'destination-out';
	for(var i=0; i<castle.lights.length; i++)
	{
		var l = castle.lights[i];
		if(l[2] < 2 || l[0] < -l[2] || l[0] > 1024 + l[2] || l[1] < -l[2] || l[1] > 576 + l[2])
		{
			continue;
		}
		var g = ctx.createRadialGradient(l[0], l[1], 0, l[0], l[1], l[2]);
		g.addColorStop(0, 'rgba(0,0,0,0.9)');
		g.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = g;
		ctx.fillRect(l[0] - l[2], l[1] - l[2], l[2]*2, l[2]*2);
	}
	if(castle.isShining)
	{
		var x = castle.x + castle.facing*18 + scrollPos;
		var y = castle.y - 36 - castle.camera_y;
		var g = ctx.createRadialGradient(x, y, 20, x, y, 440);
		g.addColorStop(0, 'rgba(0,0,0,1)');
		g.addColorStop(0.7, 'rgba(0,0,0,0.85)');
		g.addColorStop(1, 'rgba(0,0,0,0)');
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.moveTo(x, y);
		ctx.arc(x, y, 440, castle.angle - 0.42, castle.angle + 0.42);
		ctx.fill();
	}
	drawingContext.drawImage(darkCanvas, 0, 0, width, height);
}

function drawBeam()
{
	if(!castle.isShining || castle.dead > 0)
	{
		return;
	}
	var x = castle.x + castle.facing*18;
	var y = castle.y - 36;
	var g = drawingContext.createRadialGradient(x, y, 8, x, y, 430);
	g.addColorStop(0, 'rgba(255,236,160,0.75)');
	g.addColorStop(0.5, 'rgba(255,220,130,0.32)');
	g.addColorStop(1, 'rgba(255,210,110,0)');
	drawingContext.save();
	drawingContext.fillStyle = g;
	drawingContext.beginPath();
	drawingContext.moveTo(x, y);
	drawingContext.arc(x, y, 430, castle.angle - 0.4, castle.angle + 0.4);
	drawingContext.fill();
	drawingContext.restore();
	noStroke();
	fill(255,250,210,160);
	for(var i=0; i<8; i++) // dust in the light
	{
		var far = 50 + (i*47 + frameCount*1.2) % 340;
		var a = castle.angle + 0.3*sin(i*2.3 + frameCount*0.01);
		ellipse(x + far*cos(a), y + far*sin(a), 3, 3);
	}
}

function drawPuffs()
{
	noStroke();
	for(var i=0; i<castle.pops.length; i++)
	{
		var p = castle.pops[i];
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 14 - p.time*0.25, 14 - p.time*0.25);
	}
	for(var i=castle.hits.length-1; i>=0; i--)
	{
		var h = castle.hits[i];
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
			castle.hits.splice(i, 1);
		}
	}
}

function drawCastleHint(x, y, words) // stays below the coins and the objective.
{
	drawHint(x, max(y, castle.camera_y + (castle.message > 0 ? 235 : 125)), words);
}

function drawCastleHints()
{
	if(gameState != 'playing')
	{
		return;
	}
	var x = castle.x;
	var top = castle.y - 118;
	if(castle.dead > 0)
	{
		drawCastleHint(x, top - 60, castle.why);
		return;
	}
	if(isFlying)
	{
		return;
	}
	var lever = getNearLever();
	if(lever >= 0)
	{
		drawCastleHint(x, top, "Press Up to pull the lever");
	}
	else if(getNearCurtain() >= 0)
	{
		drawCastleHint(x, top, abs(castle.vampire.x - castle.curtains[getNearCurtain()].x) < 135 && castle.vampire.state != 'mist' ? "Press Up now!" : "Lure him to this window");
	}
	else if(getNearPainting() >= 0)
	{
		drawCastleHint(x, top, "Press Up to step into the painting");
	}
	else if(!castleProgress.hasLantern && x < 420)
	{
		drawCastleHint(330, CASTLE_FLOOR - 130, "It's dark in there. Take the lantern");
	}
	else if(castleProgress.hasLantern && x < 660 && castle.ghosts[0].gone == 0 && castle.message == 0)
	{
		drawCastleHint(x, top, "Ghosts hate light! Shine it at them");
	}
	else if(!castleProgress.levers[0] && x > 950 && x < 1010)
	{
		drawCastleHint(x, top, "The lever is on the stone house");
	}
	else if(!castleProgress.levers[1] && x > 2960 && x < 3100)
	{
		drawCastleHint(x, top, "Locked. Try the magic painting");
	}
	else if(!castleProgress.candles[1] && x > 3150 && x < 3560)
	{
		drawCastleHint(x, top, "Climb the shelves! Light puts the books to sleep");
	}
	else if(x > 3560 && x < 3710 && castle.y > CASTLE_FLOOR - 40)
	{
		drawCastleHint(x, top, "Shine your light over the slime");
	}
	else if(!castleProgress.levers[2] && x > 4730 && x < 4900)
	{
		drawCastleHint(x, top, castle.levers[2].seen > 0.5 ? "A hidden lever!" : "Something is hidden here. Use your light");
	}
	else if(!castle.train.isDone && !castle.train.isRiding && x > 4990 && x < 5320 && countCandles() < 2)
	{
		drawCastleHint(TRAIN_START - 60, CASTLE_FLOOR - 150, "The ghost train waits for the gold and blue candles");
	}
	else if(castle.train.isRiding && x < 5560)
	{
		drawCastleHint(x + 130, top, "Jump on yellow signs, hold Down on blue");
	}
	else if(!castleProgress.candles[2] && abs(x - 8800) < 170)
	{
		drawCastleHint(8800, CASTLE_FLOOR - 170, "Light the candle with your lantern");
	}
	else if(isFightingVampire() && castle.vampire.time < 400 && castle.vampire.lives == 3)
	{
		drawCastleHint(9655, 715, castle.vampire.state == 'stunned' ? "Pull the curtain next to him!" : "Shine on him near a window, then open its curtain");
	}
}

function drawCastleItems() // coins, bars and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, castle.energy, false);
	if(castleProgress.hasLantern)
	{
		fill(10,16,40,200); // the light left in the lantern
		rect(752, 98, 232, 26, 13);
		drawLanternShape(770, 112, 0.7);
		fill(60,56,96);
		rect(788, 105, 186, 12, 6);
		fill(castle.isEmpty ? color(200,90,70) : color(255,214,90));
		if(castle.power > 1)
		{
			rect(788, 105, max(12, 186*castle.power/100), 12, 6);
		}
	}
	fill(18,10,40,200);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	text(castleProgress.vampireBeaten ? "Objective complete!" : "Objective: open the vampire's tower", 200, 32);
	text(castleProgress.vampireBeaten ? "Go to the flag" : (countCandles() == 3 ? "Beat the vampire" : "Magic candles"), 200, 57);
	for(var i=0; i<3; i++)
	{
		var c = getCandleColour(i);
		var isOn = castleProgress.candles[i];
		fill(isOn ? 238 : 90);
		rect(400 + i*28, 48, 8, 16, 2);
		if(isOn)
		{
			fill(c[0], c[1], c[2]);
			ellipse(404 + i*28, 42, 9, 14);
		}
	}
	if(isFightingVampire())
	{
		fill(18,10,40,210);
		rect(412, 528, 200, 32, 14);
		for(var i=0; i<3; i++)
		{
			drawBatShape(462 + i*50, 544, 0.6, 0.6, i < castle.vampire.lives ? [230,60,80] : [70,60,90]);
		}
	}
	if(castle.message > 0)
	{
		textAlign(CENTER);
		fill(18,10,40,230);
		rect(width/2 - 300, 150, 600, 54, 14);
		fill(230,200,255);
		textSize(23);
		text(castle.words, width/2, 185);
	}
	pop();
}
