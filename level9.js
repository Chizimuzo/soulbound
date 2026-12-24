// ------------------------------------------------------------
// LEVEL 9: Inside a video game
// Pixel grass -> the beat blocks -> the ghost maze -> the hoverboard -> the glitch
// The controller flips gravity: the player can run on the ceiling.
// ------------------------------------------------------------
var arcade;         // everything that moves or changes in level 9.
var arcadeProgress; // the controller, the golden cartridges and the glitch, kept after losing a life.

var PIXEL_FLOOR = 1000;
var PIXEL_TOP = 620;      // the ceiling
var PIXEL_CAMERA = 490;
var BEAT_LENGTH = 200;    // frames, the same as 8 beats of the music
var BOARD_FROM = 7780;
var BOARD_TO = 12200;
var BOUNCE_LEFT = 7060;   // between these two the light line pulls the player
var BOUNCE_RIGHT = 7440;
var BOUNCE_Y = 810;
var GLITCH_LEFT = 12900;
var GLITCH_RIGHT = 13924;
var CARTRIDGES = [{x:4440, y:656}, {x:6540, y:964}, {x:12460, y:964}];
var GATES = [4860, 7620, 12640];

// Pictures made of letters. Every letter is a colour, a dot is empty.
var PIXEL_COLOURS = {k:[24,20,46], w:[250,250,255], o:[255,130,70], s:[255,224,189], r:[232,60,74], b:[70,130,240], c:[90,230,255], g:[110,210,90],
					 d:[60,150,70], y:[255,214,70], p:[190,90,230], m:[255,90,200], n:[140,90,60], h:[170,176,206], l:[200,230,255], q:[120,60,170]};
var PIXEL_MAN = ["....w.....", "...ww.....", "...wwww...", "..wwwwww..", "..wwwwww..", "...wwww...", "..wwwwww..", ".wwwwwwww.", "ww.wwlw.ww", "w..lwww..w", "...wwlw...", "..ww..ww..", "..wl..lw..", "..l....l.."];
var PIXEL_MAN_RUN = [".w........", "..ww......", "...wwww...", "..wwwwww..", "..wwwwww..", "...wwww...", "..wwwwww..", ".wwwwwwww.", "w..wwlw.w.", "...lwww..w", "...wwlw...", "..ww..ww..", ".wl....wl.", "l........l"];
var PIXEL_HUMAN = ["...hhhh...", "..hhhhhh..", "..ssssss..", "..sksskS..".toLowerCase(), "..ssssss..", "...ssss...", ".oooooooo.", "ooooyyoooo", "o.oooooo.o", "s.oooooo.s", "..oooooo..", "..kk..kk..", "..kk..kk..", ".kkk..kkk."];
var PIXEL_HUMAN_RUN = ["...hhhh...", "..hhhhhh..", "..ssssss..", "..skssks..", "..ssssss..", "...ssss...", ".oooooooo.", "o.ooyyoo.o", "o.oooooo.o", "..oooooos.", "..oooooo..", ".kkk.kk...", "kk....kk..", "......kkk."];
var PIXEL_ROBOT = ["..oooooo..", ".oooooooo.", "oowwoowwoo", "oowkoowkoo", "oooooooooo", "oogggggGoo".toLowerCase(), ".oooooooo.", "..k....k.."];
var PIXEL_GHOST = ["..pppppp..", ".pppppppp.", "ppwwppwwpp", "ppwkppwkpp", "pppppppppp", "pppppppppp", "pppppppppp", "pp.pp.pp.p"];
var PIXEL_BOSSES = [
	["....llllll....", "...llllllll...", "..llwwwwwwll..", "..lwwkwwkwwl..", ".llwwrwwrwwll.", ".lllwwwwwwlll.", "llllwkkkkwllll", "lllllwkkwlllll", "ll.llllllll.ll", "ll.llllllll.ll", "...lll..lll...", "..llll..llll.."],
	[".....rrrr.....", "...rrrrrrrr...", "..rrrrrrrrrr..", "..rwwrrrrwwr..", "..rwkrrrrkwr..", "..rrrrrrrrrr..", "..rrrkkkkrrr..", ".rrrrrrrrrrrr.", "rr.rr.rr.rr.rr", "r..r..rr..r..r", "rr.rr.rr.rr.rr", ".r..r....r..r."],
	["q...kkkkkk...q", "qq.kkkkkkkk.qq", "qqqkssssssKqqq".toLowerCase(), "qqqssrssrssqqq", ".qqssssssssqq.", ".qqsswkkwssqq.", "..qqssssssqq..", "..qkkkrrkkkq..", ".qqkkkrrkkkqq.", ".qqkkkkkkkkqq.", "..q.kkk.kkk.q.", "....kk...kk..."],
	["....nnnnnn....", "....nnnnnn....", ".nnnnnnnnnnnn.", "...ssssssss...", "...skksskks...", "...rrrrrrrr...", "....rrrrrr....", ".hhhhhyyhhhhh.", "hhhkhhhhhhkhhh", "hh.hhhhhhhh.hh", "...hhh..hhh...", "..kkkk..kkkk.."]
];
var PIXEL_BOSS_NAMES = ["YETI.EXE", "KRAKEN.EXE", "VAMPIRE.EXE", "BANDIT.EXE"];

function resetArcadeProgress()
{
	arcadeProgress = {hasPad:false, carts:[false, false, false], glitchBeaten:false};
}

function countCarts()
{
	return arcadeProgress.carts.filter(Boolean).length;
}

function startLevel9(oldCollectables, oldScore)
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
	flagpole = {isReached:false, x_pos:14640};
	outOfReach = {isReached:false, x_pos:-300};
	
	arcade = {
		x:120, y:PIXEL_FLOOR, vx:0, vy:0, facing:1, g:1, turn:1, isGrounded:true, flips:1, flung:0, lock:0,
		energy:100, safe:60, dead:0, why:"", wasJump:true, wasDown:true, message:0, words:"", clock:0,
		pops:[], hits:[], bolts:[], columns:[], runners:[], shocks:[], orbs:[], hearts:[],
		checkpoints:[1130, 1720, 2900, 3960, 4940, 5980, 6960, 7660, 12300, 12760, 14040],
		// the ground and the ceiling, with holes between them
		floor:[[-500,1300], [1650,2150], [2450,3100], [3930,4170], [4700,7060], [7440,9300], [9640,15400]],
		top:[[-500,2620], [2840,3100], [4060,7060], [7440,10400], [10740,15400]],
		blocks:[{x:1000, y:790, w:60, h:210}, {x:6100, y:790, w:800, h:40}, {x:6620, y:830, w:40, h:170}],
		beats:[{x:3140, w:200, kind:0}, {x:3400, w:200, kind:1}, {x:3660, w:200, kind:0}],
		spikes:[{x:1880, w:80, g:-1}, {x:2000, w:60, g:1}, {x:4290, w:64, g:-1}, {x:4560, w:64, g:-1}, {x:6340, w:60, g:-1}, {x:6700, w:60, g:-1}],
		walkers:[{x:1800, g:1, from:1760, to:1960}, {x:2300, g:-1, from:2200, to:2440}, {x:5120, g:1, from:5060, to:5240}, {x:6300, g:1, from:6220, to:6440}, {x:7520, g:-1, from:7470, to:7590}],
		ghosts:[{x:5400, off:0}, {x:5620, off:90}, {x:5840, off:45}],
		board:{x:BOARD_FROM, isRiding:false, isDone:false},
		bumps:[{x:8300, g:1}, {x:8820, g:-1}, {x:10060, g:-1}, {x:11140, g:1}, {x:11600, g:-1}, {x:12000, g:1}],
		glitch:{x:13412, y:810, lives:8, time:0, hurt:0, gone:0, isAwake:false}
	};
	var c = arcade;
	for(var i=0; i<c.walkers.length; i++)
	{
		c.walkers[i].dir = 1;
		c.walkers[i].out = 0;
	}
	if(checkpoint.isReached)
	{
		c.x = checkpoint.x_pos;
		c.board.isDone = c.x > BOARD_TO;
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createArcadeCoins();
		game_score = startScore;
	}
	c.glitch.gone = arcadeProgress.glitchBeaten ? 999 : 0;
	followPixelMan(1);
}

function createArcadeCoins()
{
	var low = 960;
	var high = 660;
	var spots = [[240,low], [320,low], [700,low], [780,low], [1000,high], [1060,high], [1120,high], [1380,high], [1460,high], [1540,high], [1800,high], [2080,low], [2230,high], [2360,high], [2560,low], [2700,low], [2800,low],
				 [3240,900], [3500,900], [3760,900], [4050,low], [4220,high], [4380,high], [4640,high], [4780,low],
				 [5000,low], [5290,810], [5510,810], [5730,810], [6200,low], [6440,low], [6240,high], [6540,745], [6800,745], [7130,810], [7250,810], [7370,810],
				 [8000,low], [8120,low], [8300,high], [8500,high], [8640,low], [8820,low], [9000,low], [9330,high], [9470,high], [9610,high], [9840,low], [10060,low], [10300,low], [10480,low], [10640,low], [10860,low], [11140,high], [11300,high], [11440,low], [11600,low], [11760,low], [12000,high],
				 [12820,low], [14120,low], [14200,low], [14280,high], [14360,high], [14440,low]];
	return spots.map(function(s){ return {x_pos:s[0], y_pos:s[1], size:27, size2:38, isFound:false}; });
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playArcade()
{
	if(gameState == 'playing')
	{
		arcade.clock += 1;
		if(arcade.dead > 0)
		{
			updateArcadeDeath();
		}
		else
		{
			movePixelMan();
			updateArcadeWorld();
		}
		followPixelMan(0);
	}
	drawArcadeWorld();
	drawArcadeItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingGlitch()
{
	return level == 9 && arcade.glitch.isAwake && !arcadeProgress.glitchBeaten;
}

function followPixelMan(speed)
{
	var c = arcade;
	var wanted = c.board.isRiding ? 260 : 512 - c.facing*60;
	if(isFightingGlitch())
	{
		wanted = c.x - GLITCH_LEFT; // the whole room fits on the screen
	}
	gameChar_x += (wanted - gameChar_x)*(speed == 1 ? 1 : (isFightingGlitch() ? 0.2 : 0.07));
	scrollPos = gameChar_x - c.x;
	gameChar_y = constrain(c.y - PIXEL_CAMERA, 1, height - 1);
	gameChar_world_x = c.x;
}

// ------------------------------
// Moving
// ------------------------------
function getBeatState(kind) // 0 is gone, 1 is about to go, 2 is there
{
	var u = (arcade.clock + kind*BEAT_LENGTH/2) % BEAT_LENGTH;
	return u < 130 ? 2 : (u < 165 ? 1 : 0);
}

function getPixelBody() // the middle of the player
{
	return {x:arcade.x, y:arcade.y - 35*arcade.g};
}

function touchesPixelMan(w)
{
	var c = arcade;
	var top = c.g > 0 ? c.y - 70 : c.y;
	return c.x + 15 > w.x && c.x - 15 < w.x + w.w && top + 70 > w.y + 2 && top < w.y + w.h - 2;
}

function getArcadeWalls() // everything solid right now
{
	var c = arcade;
	var walls = c.blocks.slice();
	for(var i=0; i<c.floor.length; i++)
	{
		walls.push({x:c.floor[i][0], y:PIXEL_FLOOR, w:c.floor[i][1] - c.floor[i][0], h:300});
	}
	for(var i=0; i<c.top.length; i++)
	{
		walls.push({x:c.top[i][0], y:PIXEL_TOP - 300, w:c.top[i][1] - c.top[i][0], h:300});
	}
	for(var i=0; i<c.beats.length; i++)
	{
		var b = {x:c.beats[i].x, y:PIXEL_FLOOR, w:c.beats[i].w, h:44};
		if(getBeatState(c.beats[i].kind) > 0 && !touchesPixelMan(b))
		{
			walls.push(b);
		}
	}
	for(var i=0; i<3; i++)
	{
		if(!arcadeProgress.carts[i])
		{
			walls.push({x:GATES[i], y:PIXEL_TOP - 200, w:24, h:900});
		}
	}
	if(isFightingGlitch())
	{
		walls.push({x:GLITCH_LEFT - 40, y:300, w:40, h:1000});
		walls.push({x:GLITCH_RIGHT, y:300, w:40, h:1000});
	}
	return walls;
}

function flipGravity() // the S key, the Down arrow or the Flip button
{
	var c = arcade;
	if(!arcadeProgress.hasPad || c.dead > 0 || isFlying || gameState != 'playing' || c.flips < 1 || (c.x > BOUNCE_LEFT && c.x < BOUNCE_RIGHT && !c.isGrounded))
	{
		return;
	}
	c.flips -= 1; // again after landing
	c.y -= 70*c.g; // the feet are on the other side now
	c.g = -c.g;
	c.vy = 2*c.g;
	c.isGrounded = false;
	playSound('flip', 0.3);
}

function movePixelMan()
{
	var c = arcade;
	var isJump = keyIsDown(UP_ARROW) || keyIsDown(32) || isHopping();
	var newJump = isJump && !c.wasJump;
	var newDown = keyIsDown(DOWN_ARROW) && !c.wasDown;
	c.wasJump = isJump;
	c.wasDown = keyIsDown(DOWN_ARROW);
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	c.lock = max(0, c.lock - 1);
	c.turn += (c.g - c.turn)*0.25;
	if(isFlying)
	{
		c.board.isRiding = false;
		c.g = 1;
		c.x = constrain(c.x + go*10, -280, 14800);
		c.y = constrain(c.y + ((isDownHeld() ? 1 : 0) - (isJump || isUpHeld() ? 1 : 0))*7, PIXEL_TOP + 72, PIXEL_FLOOR);
		c.facing = go != 0 ? go : c.facing;
		c.vx = 0;
		c.vy = 0;
		c.isGrounded = false;
		isFalling = true;
		return;
	}
	if(newDown || (c.board.isRiding && newJump))
	{
		flipGravity();
	}
	var pull = 0.5;
	if(c.board.isRiding)
	{
		c.vx = 6.2;
		c.facing = 1;
		pull = 0.8;
	}
	else
	{
		if(go != 0)
		{
			c.facing = go;
		}
		if(c.lock == 0)
		{
			c.vx += (go*4.7 - c.vx)*(c.isGrounded ? 0.45 : 0.2);
		}
		if(newJump && c.isGrounded)
		{
			c.vy = -10*c.g;
			c.isGrounded = false;
			c.flung = 0;
			jumpSound.play();
		}
		else if(!isJump && c.vy*c.g < -4 && c.flung == 0) // a short tap is a small hop
		{
			c.vy = -4*c.g;
		}
	}
	var boost = c.board.isRiding ? 0 : boostHop(c.y*c.g, c.isGrounded, pull, 100); // the ceiling counts as a floor too
	if(boost > 0)
	{
		c.vy = -boost*c.g;
	}
	c.vy = constrain(c.vy + pull*c.g, -13, 13);
	
	var walls = getArcadeWalls();
	c.x += c.vx;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(touchesPixelMan(w))
		{
			c.x = c.x < w.x + w.w/2 ? w.x - 15 : w.x + w.w + 15;
			c.vx = 0;
		}
	}
	c.x = max(-280, c.x);
	var old_y = c.y;
	c.y += c.vy;
	c.isGrounded = false;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 13 < w.x || c.x - 13 > w.x + w.w)
		{
			continue;
		}
		var feet = c.g > 0 ? w.y : w.y + w.h;       // where the feet land
		var head = c.g > 0 ? w.y + w.h : w.y;       // where the head bumps
		if(c.vy*c.g >= 0 && (feet - old_y)*c.g >= -5 && (c.y - feet)*c.g >= 0)
		{
			c.y = feet;
			c.vy = 0;
			c.isGrounded = true;
			c.flips = 1;
			c.flung = 0;
		}
		else if(c.vy*c.g < 0 && (old_y - 70*c.g - head)*c.g >= -4 && (c.y - 70*c.g - head)*c.g < 0)
		{
			c.y = head + 70*c.g;
			c.vy = 0;
		}
	}
	// the light line pulls from both sides, so the player swings across the hole
	if(c.x > BOUNCE_LEFT && c.x < BOUNCE_RIGHT && !c.isGrounded)
	{
		var pullTo = c.y - 35*c.g > BOUNCE_Y ? -1 : 1;
		if(c.g != pullTo)
		{
			c.y -= 70*c.g;
			c.g = pullTo;
			playSound('flip', 0.2);
		}
	}
	isFalling = !c.isGrounded;
	if(c.y > PIXEL_FLOOR + 190 || c.y < PIXEL_TOP - 190)
	{
		loseInArcade("GAME OVER? Not yet!");
	}
}

// ------------------------------
// The things that move
// ------------------------------
function updateArcadeWorld()
{
	var c = arcade;
	var body = getPixelBody();
	c.safe = max(0, c.safe - 1);
	c.message = max(0, c.message - 1);
	for(var i=0; i<c.checkpoints.length; i++)
	{
		var k = c.checkpoints[i];
		if(c.x >= k && c.x < k + 260 && !c.board.isRiding && !isFlying && c.isGrounded && (!checkpoint.isReached || checkpoint.x_pos < k))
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
		if(!k.isFound && abs(body.x - k.x_pos) < 36 && abs(body.y - k.y_pos) < 54)
		{
			k.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!arcadeProgress.hasPad && c.x > 484 && !isFlying) // nobody can miss it
	{
		arcadeProgress.hasPad = true;
		showArcadeMessage("A magic controller! It turns gravity upside down");
		levelcompleteSound.play();
	}
	for(var i=0; i<3; i++)
	{
		if(!arcadeProgress.carts[i] && dist(body.x, body.y, CARTRIDGES[i].x, CARTRIDGES[i].y) < 60)
		{
			arcadeProgress.carts[i] = true;
			var n = countCarts();
			showArcadeMessage(n == 3 ? "All 3 golden cartridges!" : "A golden cartridge! " + (3 - n) + " to go");
			addPixelDust(CARTRIDGES[i].x, CARTRIDGES[i].y, 'y');
			playSound('powerup', 0.4);
		}
	}
	for(var i=0; i<c.spikes.length; i++)
	{
		var s = c.spikes[i];
		if(abs(c.x - s.x - s.w/2) < s.w/2 + 8 && c.g == s.g && abs(c.y - (s.g > 0 ? PIXEL_FLOOR : PIXEL_TOP)) < 22 && hurtPixelMan(15))
		{
			pushPixelMan(s.x + s.w/2);
		}
	}
	updatePixelWalkers(body);
	updateHoverboard();
	updateGlitch(body);
	if(c.energy <= 0)
	{
		loseInArcade("Out of energy!");
	}
	if(c.x > 14480 && !c.hasMap && !isFlying)
	{
		c.hasMap = true;
		showArcadeMessage("A map! It shows a pyramid in the desert...");
		playSound('chest', 0.3);
	}
	if(c.x > flagpole.x_pos - 15 && c.dead == 0 && isObjectiveDone())
	{
		flagpole.isReached = true;
		c.message = 0;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function getGhostY(k)
{
	return 810 + 125*sin((arcade.clock + k.off)*0.032);
}

function updatePixelWalkers(body)
{
	var c = arcade;
	for(var i=0; i<c.walkers.length; i++)
	{
		var w = c.walkers[i];
		if(w.out > 0 || arcadeProgress.glitchBeaten)
		{
			w.out += 1;
			continue;
		}
		w.x += w.dir*1.2;
		w.dir = w.x > w.to ? -1 : (w.x < w.from ? 1 : w.dir);
		var y = (w.g > 0 ? PIXEL_FLOOR : PIXEL_TOP) - 20*w.g;
		if(isFlying || abs(c.x - w.x) > 36 || abs(body.y - y) > 56)
		{
			continue;
		}
		if(c.vy*w.g > 0 && c.g == w.g && !c.isGrounded) // jump on them, also upside down
		{
			w.out = 1;
			c.vy = -8*c.g;
			c.flung = 1;
			addPixelDust(w.x, y, 'o');
			playSound('pop', 0.4);
		}
		else if(hurtPixelMan(10))
		{
			pushPixelMan(w.x);
		}
	}
	for(var i=0; i<c.ghosts.length; i++)
	{
		if(!arcadeProgress.glitchBeaten && dist(body.x, body.y, c.ghosts[i].x, getGhostY(c.ghosts[i])) < 46 && hurtPixelMan(10))
		{
			pushPixelMan(c.ghosts[i].x);
		}
	}
}

function updateHoverboard()
{
	var c = arcade;
	var b = c.board;
	if(!b.isRiding && !b.isDone && !isFlying && c.x > b.x + 20 && c.x < b.x + 60) // nobody gets past the hoverboard, on the ceiling either
	{
		c.x = b.x + 20;
		c.vx = 0;
		if(c.g < 0 && c.isGrounded)
		{
			flipGravity(); // down to the board
		}
	}
	if(!b.isRiding && !b.isDone && !isFlying && c.isGrounded && c.g > 0 && abs(c.x - b.x) < 30)
	{
		b.isRiding = true;
		showArcadeMessage("Hoverboard! Jump or Flip changes sides");
		playSound('powerup', 0.4);
	}
	if(!b.isRiding)
	{
		return;
	}
	b.x = c.x;
	for(var i=0; i<c.bumps.length; i++)
	{
		var k = c.bumps[i];
		var isNear = k.g > 0 ? c.y > PIXEL_FLOOR - 105 && (c.g > 0 || c.y > PIXEL_FLOOR - 175) : c.y < PIXEL_TOP + 105 || (c.g > 0 && c.y < PIXEL_TOP + 175);
		if(!k.isBroken && abs(k.x - c.x) < 44 && isNear)
		{
			k.isBroken = true;
			addPixelDust(k.x, k.g > 0 ? PIXEL_FLOOR - 50 : PIXEL_TOP + 50, 'm');
			playSound('stone', 0.35);
			hurtPixelMan(15);
		}
	}
	if(c.x > BOARD_TO)
	{
		b.isRiding = false;
		b.isDone = true;
		if(c.g < 0)
		{
			c.flips = 1;
			flipGravity();
		}
		showArcadeMessage("Great ride!");
	}
}

// ------------------------------
// The glitch: it turns into the bosses of the old levels
// ------------------------------
function getGlitchForm()
{
	return constrain(3 - ceil(arcade.glitch.lives/2) + 1, 0, 3);
}

function updateGlitch(body)
{
	var c = arcade;
	var b = c.glitch;
	if(b.gone > 0)
	{
		b.gone += 1;
		if(b.gone < 100 && b.gone % 9 == 0)
		{
			addPixelDust(b.x + random(-70, 70), b.y + random(-60, 60), ['m', 'c', 'y'][b.gone % 3]);
			playSound('pop', 0.3);
		}
		return;
	}
	if(!b.isAwake)
	{
		if(c.x > GLITCH_LEFT + 50 && c.x < GLITCH_RIGHT && !isFlying)
		{
			b.isAwake = true;
			b.time = -110;
			showArcadeMessage("THE GLITCH! It copies all your old enemies");
			playSound('glitch', 0.4);
		}
		return;
	}
	b.time += 1;
	b.hurt = max(0, b.hurt - 1);
	b.x += (13412 + 190*sin(c.clock*0.011) - b.x)*0.05;
	b.y = 810 + 12*sin(c.clock*0.05);
	var form = getGlitchForm();
	if(b.time > 0 && b.hurt == 0)
	{
		if(form == 0 && b.time % 75 == 0) // the yeti throws snowballs
		{
			var away = max(1, dist(body.x, body.y, b.x, b.y));
			c.bolts.push({x:b.x, y:b.y, vx:(body.x - b.x)/away*3.8, vy:(body.y - b.y)/away*3.8, time:0});
			playSound('swoosh', 0.25);
		}
		else if(form == 1 && b.time % 85 == 0) // the kraken reaches from the floor or the ceiling
		{
			c.columns.push({x:constrain(c.x, GLITCH_LEFT + 40, GLITCH_RIGHT - 40), g:c.g, time:0});
		}
		else if(form == 2 && b.time % 100 == 0) // the vampire sends bats along one side
		{
			var dir = c.x > b.x ? 1 : -1;
			c.runners.push({x:dir > 0 ? GLITCH_LEFT : GLITCH_RIGHT, g:c.g, dir:dir});
			playSound('bat', 0.35);
		}
		else if(form == 3 && b.time % 150 == 0) // the bandit puts electricity on one whole side
		{
			c.shocks.push({g:c.g, time:0});
			playSound('alarm', 0.3);
		}
	}
	if(b.time > 110 && b.hurt == 0 && c.orbs.length == 0) // the thing to hit it with
	{
		var side = random() < 0.5 ? 1 : -1;
		var x = random(GLITCH_LEFT + 90, GLITCH_RIGHT - 90);
		if(abs(x - c.x) < 200)
		{
			x = c.x < 13412 ? c.x + 320 : c.x - 320;
		}
		c.orbs.push({x:x, y:side > 0 ? PIXEL_FLOOR - 38 : PIXEL_TOP + 38, isShot:false});
		playSound('powerup', 0.2);
	}
	for(var i=c.orbs.length-1; i>=0; i--)
	{
		var o = c.orbs[i];
		if(!o.isShot && dist(body.x, body.y, o.x, o.y) < 58)
		{
			o.isShot = true;
			playSound('zap', 0.4);
		}
		if(o.isShot)
		{
			var away = dist(o.x, o.y, b.x, b.y);
			o.x += (b.x - o.x)/max(1, away)*15;
			o.y += (b.y - o.y)/max(1, away)*15;
			if(away < 30)
			{
				c.orbs.splice(i, 1);
				hitGlitch();
			}
		}
	}
	if(dist(body.x, body.y, b.x, b.y) < 92 && b.gone == 0 && hurtPixelMan(10))
	{
		pushPixelMan(b.x);
	}
	updateGlitchAttacks(body);
	if(c.energy <= 45 && c.hearts.length == 0 && b.time % 240 == 0)
	{
		c.hearts.push({x:c.x < 13412 ? GLITCH_RIGHT - 80 : GLITCH_LEFT + 80, y:PIXEL_FLOOR - 36});
	}
	for(var i=c.hearts.length-1; i>=0; i--)
	{
		if(dist(body.x, body.y, c.hearts[i].x, c.hearts[i].y) < 56)
		{
			c.energy = min(100, c.energy + 40);
			c.hits.push({x:c.x, y:body.y - 50, time:0, words:"+40", isGood:true});
			c.hearts.splice(i, 1);
			playSound('heal', 0.4);
		}
	}
}

function updateGlitchAttacks(body)
{
	var c = arcade;
	for(var i=c.bolts.length-1; i>=0; i--)
	{
		var b = c.bolts[i];
		b.time += 1;
		b.x += b.vx;
		b.y += b.vy;
		var isHit = dist(b.x, b.y, body.x, body.y) < 38 && hurtPixelMan(10);
		if(isHit || b.time > 200 || b.y > PIXEL_FLOOR || b.y < PIXEL_TOP)
		{
			addPixelDust(b.x, b.y, 'l');
			c.bolts.splice(i, 1);
		}
	}
	for(var i=c.columns.length-1; i>=0; i--) // 50 frames of warning, then the arm
	{
		var k = c.columns[i];
		k.time += 1;
		if(k.time == 50)
		{
			playSound('splash', 0.25);
		}
		if(k.time > 50 && k.time < 85 && abs(c.x - k.x) < 38 && (k.g > 0 ? body.y > 800 : body.y < 820))
		{
			hurtPixelMan(10);
		}
		if(k.time > 95)
		{
			c.columns.splice(i, 1);
		}
	}
	for(var i=c.runners.length-1; i>=0; i--)
	{
		var k = c.runners[i];
		k.x += k.dir*5;
		if(abs(c.x - k.x) < 36 && abs(body.y - ((k.g > 0 ? PIXEL_FLOOR : PIXEL_TOP) - 26*k.g)) < 44)
		{
			hurtPixelMan(10);
		}
		if(k.x < GLITCH_LEFT - 40 || k.x > GLITCH_RIGHT + 40)
		{
			c.runners.splice(i, 1);
		}
	}
	for(var i=c.shocks.length-1; i>=0; i--) // 60 frames of warning, then the whole side
	{
		var k = c.shocks[i];
		k.time += 1;
		if(k.time == 60)
		{
			playSound('laser', 0.3);
		}
		if(k.time > 60 && k.time < 105 && c.g == k.g && abs(c.y - (k.g > 0 ? PIXEL_FLOOR : PIXEL_TOP)) < 26)
		{
			hurtPixelMan(15);
		}
		if(k.time > 110)
		{
			c.shocks.splice(i, 1);
		}
	}
}

function hitGlitch()
{
	var c = arcade;
	var b = c.glitch;
	var old = getGlitchForm();
	b.lives -= 1;
	b.hurt = 70;
	b.time = 0;
	c.bolts = [];
	c.columns = [];
	c.runners = [];
	c.shocks = [];
	playSound('glitch', 0.4);
	addPixelDust(b.x, b.y, 'm');
	if(b.lives <= 0)
	{
		b.gone = 1;
		c.orbs = [];
		arcadeProgress.glitchBeaten = true;
		showArcadeMessage("Glitch deleted! The game is saved");
		levelcompleteSound.play();
	}
	else if(getGlitchForm() != old)
	{
		showArcadeMessage(["", "Now it is the kraken! Run from the arms", "Now it is the vampire! Jump or flip over the bats", "Now it is the bandit king! Flip away from the sparks"][getGlitchForm()]);
	}
}

// ------------------------------
// Getting hurt
// ------------------------------
function hurtPixelMan(amount)
{
	var c = arcade;
	if(c.safe > 0 || isFlying || c.dead > 0)
	{
		return false;
	}
	c.energy = max(0, c.energy - amount);
	c.safe = 90;
	c.hits.push({x:c.x, y:getPixelBody().y - 50, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function pushPixelMan(from_x)
{
	var c = arcade;
	if(c.board.isRiding)
	{
		return;
	}
	c.vx = c.x < from_x ? -5 : 5;
	c.vy = -4*c.g;
	c.flung = 1;
	c.lock = 12;
	c.isGrounded = false;
}

function loseInArcade(why)
{
	if(arcade.dead > 0 || isFlying)
	{
		return;
	}
	arcade.dead = 1;
	arcade.why = why;
	addPixelDust(arcade.x, constrain(arcade.y, PIXEL_TOP, PIXEL_FLOOR), 'o');
	fallSound.play();
}

function updateArcadeDeath()
{
	arcade.dead += 1;
	if(arcade.dead > 70)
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

function addPixelDust(x, y, letter)
{
	for(var i=0; i<10; i++)
	{
		arcade.pops.push({x:x, y:y, vx:3*cos(i*0.63), vy:3*sin(i*0.63), time:0, colour:PIXEL_COLOURS[letter]});
	}
}

function showArcadeMessage(words)
{
	arcade.words = words;
	arcade.message = 200;
}

// ------------------------------
// Drawing with pixels
// ------------------------------
function drawPixels(picture, x, y, size, isLeft, colour) // x, y is the middle
{
	var wide = picture[0].length;
	noStroke();
	for(var i=0; i<picture.length; i++)
	{
		var row = picture[i];
		for(var j=0; j<wide; j++)
		{
			var from = j;
			var letter = row[j];
			while(j + 1 < wide && row[j + 1] == letter) // one rect for a row of the same colour
			{
				j += 1;
			}
			if(letter == '.')
			{
				continue;
			}
			var c = colour || PIXEL_COLOURS[letter];
			var n = j - from + 1;
			fill(c[0], c[1], c[2]);
			rect(x + ((isLeft ? wide - j - 1 : from) - wide/2)*size, y + (i - picture.length/2)*size, n*size + 0.5, size + 0.5);
		}
	}
}

function getArcadeTheme(x) // 0 grass, 1 snow, 2 lava, 3 sea, 4 castle, 5 west, 6 the time machine, 7 space, 8 glitch
{
	if(x < 2860) return 0;
	if(x < 3930) return 2;
	if(x < 4870) return 1;
	if(x < 5980) return 4;
	if(x < 7630) return 3;
	if(x < BOARD_TO) return floor((x - 7630)/600) % 8; // all the old worlds fly past
	if(x < 12650) return 7;
	return x < 14000 ? 8 : 0;
}

var ARCADE_SKIES = [[92,148,252], [40,50,110], [70,20,30], [20,70,140], [38,24,58], [250,170,100], [44,34,70], [12,10,36], [18,12,28]];
var ARCADE_GROUNDS = [[[110,210,90],[150,96,60]], [[235,245,255],[110,150,210]], [[255,130,60],[90,44,44]], [[240,210,140],[60,110,130]], [[150,140,170],[84,76,106]],
					  [[224,150,80],[150,84,50]], [[240,200,110],[96,72,110]], [[200,200,215],[110,110,135]], [[90,230,255],[50,30,80]]];

function drawArcadeWorld()
{
	var c = arcade;
	var theme = getArcadeTheme(c.x);
	var sky = ARCADE_SKIES[theme];
	background(sky[0], sky[1], sky[2]);
	drawArcadeBack(theme);
	push();
	translate(scrollPos, -PIXEL_CAMERA);
	drawArcadeGround();
	drawArcadeThings();
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	drawArcadeEnemies();
	drawGlitch();
	drawPixelMan();
	drawPixelDust();
	drawArcadeHints();
	pop();
	noStroke(); // the lines of an old television
	fill(0,0,0,26);
	for(var y=0; y<height; y+=6)
	{
		rect(0, y, width, 2);
	}
	if(isFightingGlitch() && c.glitch.hurt > 40) // the screen breaks for a moment
	{
		for(var i=0; i<7; i++)
		{
			var k = [PIXEL_COLOURS.m, PIXEL_COLOURS.c, PIXEL_COLOURS.y][i % 3];
			fill(k[0], k[1], k[2], 90);
			rect(random(width), 130 + random(360), random(80, 300), random(6, 20));
		}
	}
	if(c.dead > 0)
	{
		push();
		textAlign(CENTER);
		textFont("Courier New");
		textStyle(BOLD);
		textSize(34);
		stroke(10,10,40);
		strokeWeight(6);
		fill(255,214,70);
		text(c.why, width/2, 300);
		pop();
	}
}

function drawArcadeBack(theme) // big pixels far away
{
	noStroke();
	for(var i=0; i<9; i++)
	{
		var x = ((i*170 + scrollPos*0.25) % 1530 + 1530) % 1530 - 200;
		var y = 180 + (i*67) % 130;
		if(theme == 0) // clouds and hills
		{
			fill(255,255,255,200);
			rect(x, y, 96, 24);
			rect(x + 24, y - 16, 48, 16);
			fill(70,170,90);
			rect(x - 16, 460, 128, 60);
			rect(x + 16, 428, 64, 32);
		}
		else if(theme == 1 || theme == 7) // stars and snow
		{
			fill(255);
			rect(x, (y*2 + (theme == 1 ? frameCount : 0)) % 380 + 130, 8, 8);
			rect(x + 80, (y*3 + (theme == 1 ? frameCount*1.4 : 0)) % 380 + 130, 6, 6);
			fill(theme == 1 ? color(90,110,170) : color(70,66,110));
			rect(x - 24, 470, 140, 50);
			rect(x + 8, 430, 76, 40);
			rect(x + 32, 398, 28, 32);
		}
		else if(theme == 2)
		{
			fill(110,36,36);
			rect(x - 24, 460, 144, 60);
			rect(x, 410, 96, 50);
			fill(255,130,50);
			rect(x + 32, 398, 32, 12);
			rect(x + 40, 370 - (frameCount + i*20) % 60, 10, 10);
		}
		else if(theme == 3)
		{
			fill(130,200,240,150);
			rect(x, 490 - (frameCount + i*50) % 350, 14, 14);
			fill(30,130,110);
			rect(x + 60, 430, 14, 90);
			rect(x + 74, 450, 14, 14);
			rect(x + 46, 410, 14, 34);
		}
		else if(theme == 4)
		{
			fill(62,44,88);
			rect(x, 200, 60, 320);
			rect(x - 10, 184, 80, 18);
			fill(255,214,70);
			rect(x + 22, 270, 16, 28);
		}
		else if(theme == 5)
		{
			fill(214,120,70);
			rect(x - 10, 400, 110, 120);
			rect(x + 10, 370, 70, 30);
			fill(70,150,80);
			rect(x + 120, 440, 14, 80);
			rect(x + 106, 456, 14, 12);
			rect(x + 134, 446, 14, 12);
		}
		else if(theme == 6)
		{
			fill(150,116,80); // clocks
			rect(x + 16, y, 64, 96);
			rect(x, y + 16, 96, 64);
			fill(250,240,210);
			rect(x + 16, y + 16, 64, 64);
			fill(60,40,60);
			rect(x + 44, y + 48, 8, 8);
			var hand = floor(frameCount/20 + i) % 4;
			rect(x + 44 + [0,8,0,-24][hand], y + 48 + [-24,0,8,0][hand], hand % 2 ? 24 : 8, hand % 2 ? 8 : 24);
		}
		else // green numbers of the machine
		{
			fill(60,230,130,100);
			textFont("Courier New");
			textSize(22);
			for(var j=0; j<6; j++)
			{
				text((i*7 + j*3 + floor(frameCount/20)) % 2, x + 40, 130 + ((j*64 + frameCount*2 + i*90) % 390));
			}
		}
	}
}

function drawArcadeGround()
{
	var c = arcade;
	var left = floor((-scrollPos - 40)/40)*40;
	noStroke();
	for(var side=0; side<2; side++)
	{
		var parts = side == 0 ? c.floor : c.top;
		for(var i=0; i<parts.length; i++)
		{
			var from = max(parts[i][0], left);
			var to = min(parts[i][1], -scrollPos + width + 40);
			for(var x=from; x<to; x = (floor(x/40) + 1)*40)
			{
				var k = ARCADE_GROUNDS[getArcadeTheme(x)];
				var w = min((floor(x/40) + 1)*40, to) - x;
				var y = side == 0 ? PIXEL_FLOOR : PIXEL_TOP - 160;
				fill(k[1][0], k[1][1], k[1][2]);
				rect(x, y, w + 0.5, 160);
				fill(k[1][0]*0.8, k[1][1]*0.8, k[1][2]*0.8);
				for(var j=0; j<4; j++) // bricks
				{
					rect(x, y + j*40 + 36, w + 0.5, 4);
					if(w > 30)
					{
						rect(x + (j % 2)*20, y + j*40, 4, 40);
					}
				}
				fill(k[0][0], k[0][1], k[0][2]);
				rect(x, side == 0 ? PIXEL_FLOOR : PIXEL_TOP - 14, w + 0.5, 14);
			}
		}
	}
	for(var i=0; i<c.blocks.length; i++)
	{
		var b = c.blocks[i];
		if(b.x > -scrollPos + width || b.x + b.w < -scrollPos)
		{
			continue;
		}
		var k = ARCADE_GROUNDS[getArcadeTheme(b.x)];
		fill(k[1][0], k[1][1], k[1][2]);
		rect(b.x, b.y, b.w, b.h);
		fill(k[0][0], k[0][1], k[0][2]);
		rect(b.x, b.y, b.w, 8);
		rect(b.x, b.y + b.h - 8, b.w, 8);
	}
}

function drawArcadeThings()
{
	var c = arcade;
	noStroke();
	for(var i=0; i<c.beats.length; i++)
	{
		var b = c.beats[i];
		var on = getBeatState(b.kind);
		var k = b.kind == 0 ? PIXEL_COLOURS.m : PIXEL_COLOURS.c;
		if(isInView(b.x + b.w/2, b.w))
		{
			if(on == 0 || (on == 1 && frameCount % 8 < 4))
			{
				noFill();
				stroke(k[0], k[1], k[2], 150);
				strokeWeight(3);
				rect(b.x + 2, PIXEL_FLOOR + 2, b.w - 4, 40);
				noStroke();
			}
			else
			{
				fill(k[0], k[1], k[2]);
				rect(b.x, PIXEL_FLOOR, b.w, 44);
				fill(255,255,255,120);
				rect(b.x, PIXEL_FLOOR, b.w, 8);
				rect(b.x + 12, PIXEL_FLOOR + 18, 16, 12);
				rect(b.x + b.w - 28, PIXEL_FLOOR + 18, 16, 12);
			}
		}
	}
	for(var i=0; i<c.spikes.length; i++)
	{
		var s = c.spikes[i];
		if(isInView(s.x, 100))
		{
			var y = s.g > 0 ? PIXEL_FLOOR : PIXEL_TOP;
			for(var x=0; x + 16 <= s.w; x += 16)
			{
				fill(235,240,255);
				rect(s.x + x, y - (s.g > 0 ? 10 : 0), 16, 10);
				rect(s.x + x + 4, y - (s.g > 0 ? 20 : -10), 8, 10);
				fill(232,60,74);
				rect(s.x + x + 6, y - (s.g > 0 ? 26 : -20), 4, 6);
			}
		}
	}
	if(isInView((BOUNCE_LEFT + BOUNCE_RIGHT)/2, 260)) // the line that turns gravity
	{
		for(var x=BOUNCE_LEFT; x<BOUNCE_RIGHT; x+=20)
		{
			fill((floor(c.clock/6) + x/20) % 2 == 0 ? color(255,214,70) : color(255,255,255));
			rect(x, BOUNCE_Y - 4, 16, 8);
		}
	}
	for(var i=0; i<3; i++)
	{
		if(!arcadeProgress.carts[i] && isInView(GATES[i], 60))
		{
			for(var y=PIXEL_TOP; y<PIXEL_FLOOR; y+=20)
			{
				fill((floor(c.clock/8) + y/20) % 2 == 0 ? color(255,90,200) : color(120,40,150));
				rect(GATES[i], y, 24, 16);
			}
		}
		if(!arcadeProgress.carts[i] && isInView(CARTRIDGES[i].x, 60))
		{
			drawGlow(CARTRIDGES[i].x, CARTRIDGES[i].y, 80, 255, 220, 90, 0.75);
			drawCartridge(CARTRIDGES[i].x, CARTRIDGES[i].y + 4*sin(frameCount*0.06), 1);
		}
	}
	if(!arcadeProgress.hasPad && isInView(520, 60))
	{
		drawGlow(520, 950, 80, 90, 230, 255, 0.75);
		drawController(520, 950 + 4*sin(frameCount*0.06), 1.5);
	}
	for(var i=0; i<c.checkpoints.length; i++) // floppy disks save the game
	{
		var x = c.checkpoints[i] + 40;
		if(isInView(x, 60))
		{
			var isOn = checkpoint.isReached && checkpoint.x_pos >= c.checkpoints[i];
			if(isOn)
			{
				drawGlow(x, 962, 60, 110, 255, 160, 0.7);
			}
			fill(isOn ? color(70,190,110) : color(70,80,130));
			rect(x - 20, 942, 40, 40);
			fill(230,236,250);
			rect(x - 12, 942, 24, 14);
			rect(x - 14, 962, 28, 20);
			fill(60,66,108);
			rect(x + 2, 944, 6, 10);
		}
	}
	for(var i=0; i<c.bumps.length; i++)
	{
		var b = c.bumps[i];
		if(!b.isBroken && isInView(b.x, 60))
		{
			var y = b.g > 0 ? PIXEL_FLOOR - 100 : PIXEL_TOP;
			fill(232,60,74);
			rect(b.x - 28, y, 56, 100);
			fill(255,214,70);
			rect(b.x - 28, y + 20, 56, 12);
			rect(b.x - 28, y + 68, 56, 12);
			fill(255);
			rect(b.x - 4, y + 36, 8, 16);
			rect(b.x - 4, y + 56, 8, 8);
		}
	}
	if(!c.board.isDone && !c.board.isRiding && isInView(c.board.x, 80))
	{
		drawHoverboard(c.board.x, PIXEL_FLOOR - 10 + 3*sin(frameCount*0.1));
	}
	for(var i=0; i<c.orbs.length; i++)
	{
		var o = c.orbs[i];
		drawGlow(o.x, o.y, 70, 255, 230, 90, 0.8);
		drawPixels([".yyyy.", "yywwyy", "ywwwwy", "ywwwwy", "yywwyy", ".yyyy."], o.x, o.y, 6 + sin(frameCount*0.2));
	}
	for(var i=0; i<c.hearts.length; i++)
	{
		drawPixels([".rr.rr.", "rwrrrrr", "rrrrrrr", ".rrrrr.", "..rrr..", "...r..."], c.hearts[i].x, c.hearts[i].y, 6);
	}
	if(isInView(flagpole.x_pos, 200)) // the way out of the game
	{
		// a map to the next adventure
		drawPixels(["yyyyyyyy", "y......y".replace(/\./g, 'w'), "ywwyywwy", "ywyyyywy", "yyyyyyyy", "yrwrwrwy", "yyyyyyyy"], 14540, 930, 7);
		var x = flagpole.x_pos + 30;
		drawGlow(x, 910, 130, 120, 220, 255, 0.7);
		for(var i=0; i<5; i++)
		{
			var k = [PIXEL_COLOURS.b, PIXEL_COLOURS.c, PIXEL_COLOURS.w, PIXEL_COLOURS.c, PIXEL_COLOURS.b][(i + floor(frameCount/8)) % 5];
			fill(k[0], k[1], k[2]);
			rect(x - 60 + i*12, 820 + i*18, 120 - i*24, 180 - i*18);
		}
		fill(24,20,46);
		rect(x - 58, 776, 116, 34);
		fill(110,255,160);
		textFont("Courier New");
		textStyle(BOLD);
		textAlign(CENTER);
		textSize(24);
		text("EXIT", x, 801);
		textAlign(LEFT);
		textStyle(NORMAL);
	}
}

function drawCartridge(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(255,204,50);
	rect(-20, -24, 40, 46);
	fill(214,150,20);
	rect(-20, 14, 40, 8);
	rect(-14, 22, 28, 6);
	fill(250,250,255);
	rect(-13, -16, 26, 20);
	fill(232,60,74);
	rect(-9, -8, 18, 6);
	pop();
}

function drawController(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(230,234,248);
	rect(-24, -11, 48, 22);
	fill(24,20,46);
	rect(-19, -2, 12, 4);
	rect(-15, -6, 4, 12);
	fill(232,60,74);
	rect(5, -1, 6, 6);
	rect(14, -5, 6, 6);
	pop();
}

function drawHoverboard(x, y)
{
	noStroke();
	drawGlow(x, y + 4, 50, 90, 230, 255, 0.6);
	fill(255,90,200);
	rect(x - 38, y - 6, 76, 8);
	fill(90,230,255);
	rect(x - 46, y - 12, 10, 8);
	rect(x + 36, y - 12, 10, 8);
	rect(x - 24, y + 2, 12, 5);
	rect(x + 12, y + 2, 12, 5);
}

function drawPixelMan()
{
	var c = arcade;
	if(c.dead > 0 || (c.safe > 0 && c.safe % 10 < 4)) // blinks after a hit.
	{
		return;
	}
	var body = getPixelBody();
	push();
	translate(c.x, body.y);
	scale(1, abs(c.turn) < 0.15 ? 0.15 : c.turn);
	if(c.board.isRiding)
	{
		drawHoverboard(0, 32);
		translate(0, -7);
	}
	var isRunning = c.isGrounded && !c.board.isRiding && abs(c.vx) > 1 && floor(c.clock/7) % 2 == 0;
	var picture = isRunning || !c.isGrounded ? PIXEL_MAN_RUN : PIXEL_MAN;
	if(!isSoul)
	{
		picture = picture == PIXEL_MAN ? PIXEL_HUMAN : PIXEL_HUMAN_RUN;
	}
	for(var i=0; i<4 && isSoul; i++) // a light edge, so the soul is easy to see everywhere
	{
		drawPixels(picture, [-2.5,2.5,0,0][i], [0,0,-2.5,2.5][i], 5, c.facing < 0, [80,130,250]);
	}
	drawPixels(picture, 0, 0, 5, c.facing < 0);
	drawChange(0, 34);
	pop();
}

function drawArcadeEnemies()
{
	var c = arcade;
	for(var i=0; i<c.walkers.length; i++)
	{
		var w = c.walkers[i];
		if((w.out == 0 || arcadeProgress.glitchBeaten) && isInView(w.x, 50))
		{
			push();
			translate(w.x, (w.g > 0 ? PIXEL_FLOOR : PIXEL_TOP) - 20*w.g);
			scale(1, w.g);
			drawPixels(PIXEL_ROBOT, 0, 0, 5, w.dir < 0);
			pop();
		}
	}
	for(var i=0; i<c.ghosts.length; i++)
	{
		if(isInView(c.ghosts[i].x, 50))
		{
			drawPixels(PIXEL_GHOST, c.ghosts[i].x, getGhostY(c.ghosts[i]), 6, c.x < c.ghosts[i].x);
		}
	}
}

function drawGlitch()
{
	var c = arcade;
	var b = c.glitch;
	noStroke();
	for(var i=0; i<c.shocks.length; i++)
	{
		var k = c.shocks[i];
		var y = k.g > 0 ? PIXEL_FLOOR - 24 : PIXEL_TOP;
		for(var x=GLITCH_LEFT; x<GLITCH_RIGHT; x+=32)
		{
			if(k.time > 60)
			{
				fill(255,240,110);
				rect(x + random(12), y + random(8), 16, 8);
				rect(x + random(12), y + 8 + random(8), 16, 8);
			}
			else if(frameCount % 12 < 6)
			{
				fill(255,60,60,150);
				rect(x, y, 24, 24);
			}
		}
	}
	for(var i=0; i<c.columns.length; i++)
	{
		var k = c.columns[i];
		var dir = k.g > 0 ? 1 : -1;
		var y = k.g > 0 ? PIXEL_FLOOR : PIXEL_TOP;
		if(k.time < 50)
		{
			fill(255,60,60,90 + 80*sin(frameCount*0.5));
			rect(k.x - 30, dir > 0 ? y - 20 : y, 60, 20);
		}
		else
		{
			var tall = min(1, (k.time - 50)/8, (95 - k.time)/10)*180;
			for(var j=0; j<tall; j+=20)
			{
				fill(232,60,74);
				rect(k.x - 24 + 6*sin(j*0.05 + frameCount*0.3), dir > 0 ? y - j - 20 : y + j, 48 - j*0.14, 20.5);
				fill(255,190,200);
				rect(k.x - 6 + 6*sin(j*0.05 + frameCount*0.3), dir > 0 ? y - j - 14 : y + j + 6, 12, 8);
			}
		}
	}
	for(var i=0; i<c.runners.length; i++)
	{
		var k = c.runners[i];
		drawPixels(frameCount % 14 < 7 ? ["q..kk..q", "qqkkkkqq", ".qkrrkq.", "...kk..."] : ["...kk...", ".qkkkkq.", "qqkrrkqq", "q..kk..q"], k.x, (k.g > 0 ? PIXEL_FLOOR : PIXEL_TOP) - 26*k.g, 7);
	}
	for(var i=0; i<c.bolts.length; i++)
	{
		drawPixels([".lll.", "lwwwl", "lwwwl", "lwwwl", ".lll."], c.bolts[i].x, c.bolts[i].y, 6);
	}
	if(b.gone >= 100 || !isInView(b.x, 200))
	{
		return;
	}
	var form = getGlitchForm();
	var picture = PIXEL_BOSSES[b.isAwake ? form : floor(c.clock/12) % 4];
	var isBroken = b.hurt > 0 || b.gone > 0 || c.clock % 90 < 8;
	drawGlow(b.x, b.y, 170, 255, 60, 200, 0.4);
	if(isBroken) // three colours that do not fit together
	{
		drawPixels(picture, b.x - 9 + random(-6, 6), b.y + random(-4, 4), 11, false, PIXEL_COLOURS.m);
		drawPixels(picture, b.x + 9 + random(-6, 6), b.y + random(-4, 4), 11, false, PIXEL_COLOURS.c);
	}
	if(b.gone == 0 || b.gone % 8 < 4)
	{
		drawPixels(picture, b.x, b.y, 11, c.x < b.x);
	}
	if(b.isAwake && b.gone == 0)
	{
		fill(110,255,160);
		textFont("Courier New");
		textStyle(BOLD);
		textAlign(CENTER);
		textSize(18);
		text(PIXEL_BOSS_NAMES[form], b.x, b.y - 78);
		textAlign(LEFT);
		textStyle(NORMAL);
	}
}

function drawPixelDust()
{
	noStroke();
	for(var i=arcade.pops.length-1; i>=0; i--)
	{
		var p = arcade.pops[i];
		p.time += 1;
		fill(p.colour[0], p.colour[1], p.colour[2], 240 - p.time*5);
		rect(p.x + p.vx*p.time - 5, p.y + p.vy*p.time - 5, 10, 10);
		if(p.time > 40)
		{
			arcade.pops.splice(i, 1);
		}
	}
	for(var i=arcade.hits.length-1; i>=0; i--)
	{
		var h = arcade.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Courier New");
		textStyle(BOLD);
		textSize(26);
		stroke(20,0,40);
		strokeWeight(4);
		fill(h.isGood ? color(130,255,170) : color(255,120,120));
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			arcade.hits.splice(i, 1);
		}
	}
}

function drawArcadeHint(x, words)
{
	drawHint(constrain(x, 230 - scrollPos, width - 230 - scrollPos), PIXEL_CAMERA + (arcade.message > 0 ? 292 : 240), words);
}

function drawArcadeHints()
{
	var c = arcade;
	var flip = aim.isTouch ? "Tap Flip" : "Press S or Down";
	if(gameState != 'playing' || c.dead > 0 || isFlying)
	{
		return;
	}
	if(!arcadeProgress.hasPad)
	{
		drawArcadeHint(400, "A glitch is eating this game! Take the controller");
	}
	else if(c.x > 700 && c.x < 1060)
	{
		drawArcadeHint(960, flip + " to run on the ceiling");
	}
	else if(c.x > 1060 && c.x < 1640)
	{
		drawArcadeHint(1450, c.g > 0 ? flip + " and cross the hole on the ceiling" : "Flip again to come down, after the hole");
	}
	else if(c.x > 2880 && c.x < 3140)
	{
		drawArcadeHint(3080, "The blocks come and go with the beat");
	}
	else if(c.x > 3930 && c.x < 4180 && c.g > 0)
	{
		drawArcadeHint(4060, "Only the ceiling goes on: " + flip.toLowerCase());
	}
	else if(c.x > 4740 && c.x < 4870 && !arcadeProgress.carts[0])
	{
		drawArcadeHint(4700, "Go back: the golden cartridge is on the ceiling");
	}
	else if(c.x > 5980 && c.x < 6560 && !arcadeProgress.carts[1])
	{
		drawArcadeHint(6200, "The cartridge is on the low road. The way out is the high road");
	}
	else if(c.x > 6560 && c.x < 6620 && arcadeProgress.carts[1] && c.y > 830)
	{
		drawArcadeHint(6400, "Now go back and take the high road");
	}
	else if(c.x > 6940 && c.x < 7060)
	{
		drawArcadeHint(7150, "Just keep running: the yellow line pulls you across");
	}
	else if(c.x > 7440 && c.x < 7625 && !arcadeProgress.carts[1])
	{
		drawArcadeHint(7500, "Go back for the cartridge on the low road");
	}
	else if(isFightingGlitch() && c.orbs.length > 0 && !c.orbs[0].isShot && c.message == 0)
	{
		drawArcadeHint(c.orbs[0].x, "Grab the yellow ball!");
	}
}

function drawArcadeItems() // coins, energy and the objective.
{
	push();
	noStroke();
	fill(24,18,62,190);
	rect(8, 10, 172, 54, 10);
	fill(255);
	textSize(32);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 48);
	drawSeaBar(68, arcade.energy, false);
	fill(24,18,62,225);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	var n = countCarts();
	var isDone = arcadeProgress.glitchBeaten;
	text(isDone ? "Objective complete!" : (n == 3 ? "Objective: save the game" : "Objective: find the cartridges"), 200, 32);
	text(isDone ? "Go to the exit" : (n == 3 ? "Delete the glitch" : "Golden cartridges"), 200, 57);
	for(var i=0; i<3; i++)
	{
		if(arcadeProgress.carts[i])
		{
			drawCartridge(400 + i*30, 53, 0.45);
		}
		else
		{
			fill(80,74,130);
			rect(391 + i*30, 43, 18, 21);
		}
	}
	if(isFightingGlitch())
	{
		fill(24,18,62,225);
		rect(362, 540, 300, 28, 10);
		for(var i=0; i<8; i++)
		{
			fill(i < arcade.glitch.lives ? color(255,90,200) : color(70,62,110));
			rect(374 + i*35, 547, 28, 14);
		}
	}
	if(arcade.message > 0)
	{
		textAlign(CENTER);
		fill(24,18,62,235);
		rect(width/2 - 310, 210, 620, 50, 14); // below somebody on the ceiling
		fill(190,245,255);
		textSize(22);
		text(arcade.words, width/2, 243);
	}
	pop();
}
