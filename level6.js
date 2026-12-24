// ------------------------------------------------------------
// LEVEL 6: The Wild West train
// Town -> canyon -> horse chase -> on top of the train -> the bandit king
// The objective: get 3 stolen bags of gold back with the lasso, then stop the train.
// The train stays where it is and the desert moves past it (west.ride).
// ------------------------------------------------------------
var west;         // everything that moves or changes in level 6.
var westProgress; // the lasso, the gold and the bandit king, kept after losing a life.

var WEST_FLOOR = 1000;
var WEST_HEIGHT = 1170;
var ROOF = 800; // the top of the train
var HORSE_START = 4080;
var HORSE_SLOW = 8700; // from here the train is in sight
var HORSE_END = 9600;
var TRAIN_LEFT = 9720;
var BOSS_LEFT = 14520;
var BOSS_RIGHT = 15420;
var STATION_X = 16040;
var STATION_Y = 900;
var ROPE_LENGTH = 340;

function resetWestProgress()
{
	westProgress = {hasLasso:false, bags:[false, false, false], kingBeaten:false, braked:false,
		caught:[false, false, false, false], jailed:[false, false, false, false]}; // the first four bandits can be arrested
}

function countBags()
{
	return westProgress.bags.filter(Boolean).length;
}

function startLevel6(oldCollectables, oldScore)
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
	flagpole = {isReached:false, x_pos:16480};
	outOfReach = {isReached:false, x_pos:-300};
	
	west = {
		x:80, y:WEST_FLOOR, vx:0, vy:0, facing:1,
		isGrounded:true, isDucking:false, flung:0, leap:0,
		camera_y:560,
		energy:100, safe:60,
		dead:0, why:"",
		wasUp:true, wasSpace:true,
		message:0, words:"",
		speed:0, ride:0, rest:672, // how fast the desert moves, and how far it is to the station
		rope:{state:'idle', x:0, y:0, vx:0, vy:0, len:0, angle:0, turn:0, goal:null, hook:null, wait:0, held:null},
		pops:[], hits:[], bullets:[], dynamite:[], weeds:[], bridges:[], booms:[], waves:[],
		horse:{x:HORSE_START, up:0, vy:0, isRiding:false, time:0},
		riders:[{at:5500, off:760, time:0, life:0}, {at:8760, off:760, time:0, life:0}],
		tracks:[{x:4580, kind:'rock'}, {x:4980, kind:'cactus'}, {x:5380, kind:'gap'}, {x:7400, kind:'cactus'}, {x:7760, kind:'rock'}, {x:8130, kind:'gap'}, {x:8480, kind:'cactus'}],
		beans:[{x:11830, y:ROOF, isEaten:false}, {x:13800, y:ROOF, isEaten:false}, {x:14600, y:ROOF, isEaten:false}],
		checkpoints:[1560, 2480, 3790, 9790, 11800, 13830, 14560],
		cars:[{x:TRAIN_LEFT, w:460, kind:'caboose'}, {x:10290, w:640, kind:'passenger'}, {x:11040, w:680, kind:'flat'}, {x:11770, w:900, kind:'passenger'},
			  {x:12780, w:560, kind:'tank'}, {x:13760, w:640, kind:'bank'}, {x:BOSS_LEFT, w:900, kind:'boss'}],
		hooks:[{x:1940, y:715, len:170}, {x:2800, y:715, len:170}, {x:3360, y:715, len:170}, {x:3610, y:715, len:170}, {x:13550, y:560, len:150}],
		solids:[{x:-500, y:WEST_FLOOR, w:2250, h:300}, {x:2130, y:WEST_FLOOR, w:520, h:300}, {x:2960, y:WEST_FLOOR, w:250, h:300}, {x:3730, y:WEST_FLOOR, w:14000, h:300},
				{x:11140, y:860, w:80, h:60, isCrate:true}, {x:11290, y:ROOF, w:170, h:120, isCrate:true}, {x:11530, y:860, w:80, h:60, isCrate:true},
				{x:15440, y:760, w:170, h:200}, {x:15610, y:810, w:430, h:150}],
		gate:{x:14366, y:480, w:30, h:320, open:0},
		bandits:[], vultures:[], trail:[],
		office:null, // the room of the sheriff, when the player is inside
		king:{x:15180, lives:5, state:'walk', time:0, turn:0, hurt:0, gone:0}
	};
	for(var i=0; i<west.cars.length; i++)
	{
		var c = west.cars[i];
		west.solids.push(c.kind == 'flat' ? {x:c.x, y:920, w:c.w, h:40, isCar:true} : {x:c.x, y:ROOF, w:c.w, h:160, isCar:true});
	}
	// {position, floor, walks from, to, kind, which bag of gold}
	var people = [[960,1000,840,1100,'walk'], [1440,1000,1330,1590,'walk'], [2420,1000,2300,2590,'walk'], [3890,1000,3800,3990,'bag',0],
				  [10460,800,0,0,'hatch'], [10740,800,10600,10890,'walk'], [11380,800,11312,11438,'bag',1], [12120,800,0,0,'hatch'], [12500,800,12380,12630,'walk'],
				  [13990,800,13900,14080,'walk'], [14240,800,14140,14330,'bag',2]];
	for(var i=0; i<people.length; i++)
	{
		var p = people[i];
		var isCaught = p[4] == 'bag' && westProgress.bags[p[5]];
		west.bandits.push({x:p[0], y:p[1], from:p[2], to:p[3], kind:p[4], bag:p[5], inc:1.1, facing:-1, aim:0, wait:60, time:i*50, tied:isCaught ? 99 : 0, follows:false, jailed:false});
		if(i < 4 && westProgress.caught[i]) // stays on the rope after losing a life
		{
			var b = west.bandits[i];
			b.tied = 99;
			b.jailed = westProgress.jailed[i];
			b.follows = !b.jailed;
			b.x = checkpoint.isReached ? checkpoint.x_pos : west.x;
		}
	}
	var birds = [[3040,740], [12930,610], [13200,580]];
	for(var i=0; i<birds.length; i++)
	{
		west.vultures.push({x:birds[i][0], y:birds[i][1], home_x:birds[i][0], home_y:birds[i][1], time:i*70, wait:60, swoop:0, vx:0, vy:0, gone:0});
	}
	if(checkpoint.isReached)
	{
		west.x = checkpoint.x_pos;
		west.y = west.x > TRAIN_LEFT ? ROOF : WEST_FLOOR;
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createWestCoins();
		game_score = startScore;
	}
	if(countBags() == 3)
	{
		west.gate.open = 1;
	}
	if(westProgress.kingBeaten)
	{
		west.king.gone = 999;
	}
	if(westProgress.braked)
	{
		west.rest = 0;
	}
	followCowboy(1);
}

function createWestCoins()
{
	var spots = [[250,970], [320,970], [700,970], [760,890], [820,970], [1200,970], [1260,900], [1680,970],
				 [1850,880], [1940,900], [2030,880], [2200,970], [2350,970], [2720,880], [2800,905], [2880,880], [3010,970], [3080,970],
				 [3150,970], [3280,880], [3360,905], [3440,880], [3490,840], [3540,880], [3610,905], [3680,880], [4020,970],
				 [9860,770], [9960,770], [10060,770], [10235,690], [10580,770], [10860,770], [10985,700], [11100,890], [11250,820], [11495,820], [11745,720],
				 [11960,770], [12060,770], [12250,770], [12340,770], [12725,690], [12880,770], [13060,770], [13250,770], [13460,720], [13550,745], [13640,720], [13720,690],
				 [14110,770], [14460,690], [15500,730], [15700,780], [15800,780], [16160,870], [16240,870], [16320,870]];
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	var over = [4580, 4980, 5380, 7400, 7760, 8130, 8480]; // an arch of coins shows where the horse has to jump
	for(var i=0; i<over.length; i++)
	{
		coins.push({x_pos:over[i] - 80, y_pos:825, size:27, size2:38, isFound:false});
		coins.push({x_pos:over[i], y_pos:795, size:27, size2:38, isFound:false});
		coins.push({x_pos:over[i] + 80, y_pos:825, size:27, size2:38, isFound:false});
	}
	return coins;
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playWest()
{
	if(west.office)
	{
		if(gameState == 'playing')
		{
			updateOffice();
		}
		if(west.office)
		{
			drawOffice();
			drawWestItems();
			checkPlayerDie();
			drawMessages();
			return;
		}
	}
	if(gameState == 'playing')
	{
		if(west.dead > 0)
		{
			updateFainting();
		}
		else
		{
			moveCowboy();
			updateLasso();
			updateWest();
		}
	}
	drawWest();
	drawWestItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingKing()
{
	return !westProgress.kingBeaten && countBags() == 3 && west.x > BOSS_LEFT + 10 && west.x < STATION_X;
}

function isOnTrain()
{
	return west.x > TRAIN_LEFT - 60 && west.x < STATION_X;
}

function followCowboy(speed)
{
	var wanted = 512 - west.facing*70;
	if(west.horse.isRiding)
	{
		wanted = 270;
	}
	else if(isFightingKing())
	{
		wanted = constrain(200 + (west.x - BOSS_LEFT)*0.55, 200, 480);
	}
	var screen_x = gameChar_x + (wanted - gameChar_x)*(speed == 1 ? 1 : 0.05);
	scrollPos = screen_x - west.x;
	var wanted_y = west.x > TRAIN_LEFT - 200 && west.x < STATION_X + 40 ? 462 : 560 + min(0, west.y - 860)*0.5;
	west.camera_y += (wanted_y - west.camera_y)*(speed == 1 ? 1 : 0.06);
	gameChar_x = screen_x;
	gameChar_y = min(west.y - west.camera_y, height - 1);
	gameChar_world_x = west.x;
}

// ------------------------------
// Walking, jumping, ducking and swinging
// ------------------------------
function getWestWalls() // everything solid right now
{
	var walls = west.solids.slice();
	if(west.gate.open < 0.7)
	{
		walls.push(west.gate);
	}
	if(west.rest <= 0)
	{
		walls.push({x:STATION_X, y:STATION_Y, w:3000, h:300});
	}
	return walls;
}

function moveCowboy()
{
	var up = keyIsDown(UP_ARROW) || isHopping();
	var use = isUpHeld();
	var newUse = use && west.wasUse === false; // doors, levers and other things
	west.wasUse = use;
	var space = keyIsDown(32);
	var newUp = up && !west.wasUp;
	var newSpace = space && !west.wasSpace;
	var goNow = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var isNewGo = goNow != 0 && goNow != west.wasGo;
	west.wasUp = up;
	west.wasSpace = space;
	west.wasGo = goNow;
	west.flung = max(0, west.flung - 1);
	west.leap = max(0, west.leap - 1);
	
	if(isFlying)
	{
		west.horse.isRiding = false;
		dropRope();
		west.x = constrain(west.x + ((isRight ? 1 : 0) - (isLeft ? 1 : 0))*10, -280, 16900);
		west.y = constrain(west.y + ((isDownHeld() ? 1 : 0) - (use ? 1 : 0))*7, 520, west.x > TRAIN_LEFT - 60 && west.x < STATION_X ? ROOF - 40 : WEST_FLOOR);
		west.facing = isLeft ? -1 : (isRight ? 1 : west.facing);
		west.vy = 0;
		west.isGrounded = false;
		west.isDucking = false;
		isFalling = true;
		followCowboy(0);
		return;
	}
	if(west.horse.isRiding)
	{
		rideHorse(newSpace || newUp);
		followCowboy(0);
		return;
	}
	if(west.rope.state == 'swing')
	{
		swingOnRope(newSpace || newUp, isNewGo);
		followCowboy(0);
		return;
	}
	
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	if(west.leap > 0)
	{
		go = 1;
	}
	if(go != 0)
	{
		west.facing = go;
	}
	west.isDucking = west.isGrounded && keyIsDown(DOWN_ARROW);
	if(west.flung > 0 && !west.isGrounded) // keeps the speed of the swing
	{
		west.vx = constrain(west.vx*0.985 + go*(go*west.vx < 0 ? 0.45 : 0.1), -7.5, 7.5);
	}
	else
	{
		var wind = isOnTrain() && west.speed > 4 ? -0.5 : 0;
		west.vx += (go*(west.isDucking ? 1.6 : 4.7) + wind - west.vx)*0.3;
	}
	
	if(newUse && enterOffice())
	{
		return;
	}
	if(newUse && pullBrake())
	{
		west.wasUp = true;
	}
	else if((newUp || newSpace) && west.isGrounded)
	{
		west.vy = -JUMP_SPEED;
		west.isGrounded = false;
		jumpSound.play();
	}
	if(!up && !space && west.vy < -4 && west.flung == 0 && west.leap == 0) // a short press is a short hop
	{
		west.vy = -4;
	}
	var boost = boostHop(west.y, west.isGrounded, GRAVITY, JUMP_SPEED*JUMP_SPEED/(2*GRAVITY));
	if(boost > 0)
	{
		west.vy = -boost;
	}
	west.vy = min(west.vy + GRAVITY, 13);
	
	var tall = west.isDucking ? 42 : 72;
	var walls = getWestWalls();
	west.x = constrain(west.x + west.vx, -280, 16900);
	if(west.x > BOSS_RIGHT - 90 && !westProgress.kingBeaten && west.x < STATION_X)
	{
		west.x = BOSS_RIGHT - 90;
	}
	if(west.x > TRAIN_LEFT && checkpoint.x_pos > TRAIN_LEFT && west.x < TRAIN_LEFT + 16) // no way back
	{
		west.x = TRAIN_LEFT + 16;
	}
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(west.x + 14 > w.x && west.x - 14 < w.x + w.w && west.y > w.y + 1 && west.y - tall < w.y + w.h)
		{
			if(west.y - w.y < 18 && west.vy >= 0) // helps the player up when the jump was almost far enough
			{
				west.y = w.y;
				continue;
			}
			west.x = west.x < w.x + w.w/2 ? w.x - 14 : w.x + w.w + 14;
			west.vx = 0;
		}
	}
	var old_y = west.y;
	west.y += west.vy;
	west.isGrounded = false;
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(west.x + 13 > w.x && west.x - 13 < w.x + w.w && west.y > w.y && west.y - tall < w.y + w.h)
		{
			if(west.vy >= 0 && old_y <= w.y + 14)
			{
				west.y = w.y;
				west.isGrounded = true;
				west.vy = 0;
				west.flung = 0;
				west.leap = 0;
			}
			else
			{
				west.y = max(west.y, w.y + w.h + tall);
				west.vy = max(0, west.vy);
			}
		}
	}
	isFalling = !west.isGrounded;
	checkWestFall();
	followCowboy(0);
}

function checkWestFall()
{
	if(west.y > WEST_FLOOR + 90)
	{
		startFainting("Mind the canyon!");
	}
	else if(isOnTrain() && west.y > WEST_FLOOR - 30)
	{
		playSound('thud', 0.5);
		startFainting("Fell off the train!");
	}
}

function leapsOff(go, isNew, angle, turn, isHeldOk) // the left and right buttons jump off a swing, in level 6.
{
	if(go == 0 || turn*go <= 0) // only while swinging that way
	{
		return false;
	}
	if(isNew && angle*go > 0.1) // a tap, once past the middle
	{
		return true;
	}
	// still held down near the top of the swing
	return isHeldOk && (angle*go > 0.62 || (angle*go > 0.3 && turn*go < 0.01));
}

function swingOnRope(wantsJump, isNewGo)
{
	var r = west.rope;
	var h = r.hook;
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	if(go != 0)
	{
		west.facing = go;
	}
	if(r.len > h.len) // pulls the player in
	{
		var shorter = max(h.len, r.len - 7);
		r.turn *= r.len/shorter;
		r.len = shorter;
	}
	r.turn += -GRAVITY/r.len*sin(r.angle) + go*0.0007;
	r.turn = constrain(r.turn*0.999, -0.062, 0.062);
	r.angle += r.turn;
	if(abs(r.angle) > 1.35)
	{
		r.angle = constrain(r.angle, -1.35, 1.35);
		r.turn *= -0.3;
	}
	west.x = h.x + r.len*sin(r.angle);
	west.y = h.y + r.len*cos(r.angle) + 70; // the hand is 70 above the feet
	west.vx = r.turn*r.len*cos(r.angle);
	west.vy = -r.turn*r.len*sin(r.angle);
	west.isGrounded = false;
	west.isDucking = false;
	isFalling = true;
	var wantsLeap = !wantsJump && leapsOff(go, isNewGo, r.angle, r.turn, true);
	if(wantsJump || wantsLeap || keyIsDown(DOWN_ARROW))
	{
		if(wantsJump || wantsLeap)
		{
			west.vx = constrain(west.vx*1.1, -7.5, 7.5);
			if(wantsLeap)
			{
				west.vx = go*max(abs(west.vx), 5.5);
			}
			west.vy = min(west.vy, 0) - 6.5;
			jumpSound.play();
		}
		west.flung = 200;
		dropRope();
	}
}

function dropRope()
{
	west.rope.state = 'idle';
	west.rope.wait = 8;
	west.rope.goal = null;
	west.rope.hook = null;
}

// ------------------------------
// The lasso
// ------------------------------
function getHand()
{
	return {x:west.x + west.facing*8, y:west.y - (west.isDucking ? 30 : 48)};
}

function getLassoGoals() // everything the lasso can catch, with the place to catch it
{
	var goals = [];
	for(var i=0; i<west.hooks.length; i++)
	{
		if(!west.horse.isRiding)
		{
			goals.push({kind:'hook', thing:west.hooks[i], x:west.hooks[i].x, y:west.hooks[i].y});
		}
	}
	for(var i=0; i<west.bandits.length; i++)
	{
		var b = west.bandits[i];
		if(b.tied == 0 && (b.kind != 'hatch' || isHatchOpen(b)))
		{
			goals.push({kind:'bandit', thing:b, x:b.x, y:b.y - 36});
		}
	}
	for(var i=0; i<west.riders.length; i++)
	{
		var d = west.riders[i];
		if(d.life == 1)
		{
			goals.push({kind:'rider', thing:d, x:west.horse.x + d.off, y:WEST_FLOOR - 100});
		}
	}
	for(var i=0; i<west.vultures.length; i++)
	{
		if(west.vultures[i].gone == 0)
		{
			goals.push({kind:'vulture', thing:west.vultures[i], x:west.vultures[i].x, y:west.vultures[i].y});
		}
	}
	for(var i=0; i<west.dynamite.length; i++)
	{
		if(!west.dynamite[i].isThrown)
		{
			goals.push({kind:'dynamite', thing:west.dynamite[i], x:west.dynamite[i].x, y:west.dynamite[i].y - 8});
		}
	}
	return goals;
}

function findLassoGoal(angle) // the best thing to catch. Without an angle it looks to the front first.
{
	var hand = getHand();
	var goals = getLassoGoals();
	var best = null;
	var bestScore = 99999;
	for(var i=0; i<goals.length; i++)
	{
		var g = goals[i];
		var away = dist(g.x, g.y, hand.x, hand.y);
		if(away > ROPE_LENGTH)
		{
			continue;
		}
		var score = away;
		if(angle === undefined)
		{
			score += (g.x - west.x)*west.facing < -20 ? 260 : 0;
			score -= g.kind == 'dynamite' ? 120 : 0;
		}
		else
		{
			var off = atan2(g.y - hand.y, g.x - hand.x) - angle;
			off = abs(atan2(sin(off), cos(off)));
			if(off > 0.42)
			{
				continue;
			}
			score = off*400 + away*0.3;
		}
		if(score < bestScore)
		{
			best = g;
			bestScore = score;
		}
	}
	return best;
}

function throwLasso(angle) // the S key, the mouse or the Lasso stick
{
	var r = west.rope;
	if(!westProgress.hasLasso || west.office || west.dead > 0 || isFlying || r.wait > 0 || gameState != 'playing')
	{
		return;
	}
	if(r.state == 'hold') // throws the dynamite back
	{
		throwDynamiteBack(angle);
		return;
	}
	if(r.state != 'idle')
	{
		return;
	}
	var hand = getHand();
	var goal = findLassoGoal(angle);
	r.goal = goal ? {kind:goal.kind, thing:goal.thing} : null;
	if(goal)
	{
		angle = atan2(goal.y - hand.y, goal.x - hand.x);
	}
	else if(angle === undefined)
	{
		angle = west.facing > 0 ? -0.25 : PI + 0.25;
	}
	if(!west.horse.isRiding && abs(cos(angle)) > 0.2)
	{
		west.facing = cos(angle) < 0 ? -1 : 1;
	}
	r.state = 'out';
	r.x = hand.x;
	r.y = hand.y;
	r.vx = 27*cos(angle);
	r.vy = 27*sin(angle);
	playSound('swoosh', 0.3);
}

function updateLasso()
{
	var r = west.rope;
	pointAtMouse(gameChar_x, gameChar_y - 45);
	r.wait = max(0, r.wait - 1);
	if(aim.isOn && (r.state == 'idle' || r.state == 'hold'))
	{
		throwLasso(atan2(aim.y, aim.x));
	}
	var hand = getHand();
	if(r.state == 'out')
	{
		if(west.horse.isRiding) // the rope moves along with the horse
		{
			r.x += west.horse.step;
		}
		var target = null;
		if(r.goal) // flies after the thing it was thrown at
		{
			var goals = getLassoGoals();
			for(var i=0; i<goals.length; i++)
			{
				if(goals[i].thing == r.goal.thing)
				{
					target = goals[i];
				}
			}
			if(target)
			{
				var angle = atan2(target.y - r.y, target.x - r.x);
				r.vx = 27*cos(angle);
				r.vy = 27*sin(angle);
			}
		}
		r.x += r.vx;
		r.y += r.vy;
		if(target && dist(r.x, r.y, target.x, target.y) < 30)
		{
			catchWithLasso(target);
		}
		else
		{
			var goals = getLassoGoals();
			for(var i=0; i<goals.length && r.state == 'out'; i++)
			{
				if(dist(r.x, r.y, goals[i].x, goals[i].y) < 32)
				{
					catchWithLasso(goals[i]);
				}
			}
		}
		if(r.state == 'out' && dist(r.x, r.y, hand.x, hand.y) > ROPE_LENGTH + 40)
		{
			r.state = 'back';
		}
	}
	else if(r.state == 'back')
	{
		var away = dist(r.x, r.y, hand.x, hand.y);
		if(away < 40)
		{
			r.state = 'idle';
			r.wait = 5;
		}
		else
		{
			r.x += (hand.x - r.x)/away*34;
			r.y += (hand.y - r.y)/away*34;
		}
	}
	else if(r.state == 'hold')
	{
		if(!r.held || west.dynamite.indexOf(r.held) < 0)
		{
			r.state = 'idle';
		}
		else // swings it around above the head
		{
			r.held.x = west.x + 34*cos(frameCount*0.3);
			r.held.y = west.y - 112 + 11*sin(frameCount*0.3);
		}
	}
}

function catchWithLasso(goal)
{
	var r = west.rope;
	var t = goal.thing;
	if(goal.kind == 'hook')
	{
		var hand_y = west.y - 70;
		r.state = 'swing';
		r.hook = t;
		r.len = max(60, dist(west.x, hand_y, t.x, t.y));
		r.angle = constrain(atan2(west.x - t.x, hand_y - t.y), -1.35, 1.35);
		r.turn = (west.vx*cos(r.angle) - west.vy*sin(r.angle))/r.len;
		playSound('twang', 0.4);
		return;
	}
	r.state = 'back';
	if(goal.kind == 'dynamite')
	{
		t.fuse = max(t.fuse, 170); // enough time to throw it back
		r.state = 'hold';
		r.held = t;
		r.wait = 16;
		playSound('twang', 0.3);
		return;
	}
	game_score += 1;
	coinSound.play();
	if(goal.kind == 'bandit')
	{
		tieBandit(t);
	}
	else if(goal.kind == 'vulture')
	{
		t.gone = 1;
		addDust(t.x, t.y, [90,70,80]);
		playSound('screech', 0.3);
	}
	else if(goal.kind == 'rider')
	{
		t.life = 2;
		t.time = 0;
		t.fall_x = west.horse.x + t.off;
		playSound('thud', 0.4);
	}
}

function tieBandit(b)
{
	b.tied = 1;
	var number = west.bandits.indexOf(b);
	if(number >= 0 && number < 4)
	{
		westProgress.caught[number] = true;
		showWestMessage(b.x < 1760 ? "Got him! Take him to the sheriff" : "Got him! There is a sheriff next to the horse");
	}
	addDust(b.x, b.y - 30, [214,170,110]);
	playSound('thud', 0.35);
	if(b.kind == 'bag' && !westProgress.bags[b.bag])
	{
		westProgress.bags[b.bag] = true;
		levelcompleteSound.play();
		var left = 3 - countBags();
		showWestMessage(left == 0 ? "All the gold! The gate to the engine is open" : "A bag of gold! " + left + " more to find");
	}
}

function throwDynamiteBack(angle)
{
	var d = west.rope.held;
	var goal = null;
	if(isFightingKing())
	{
		goal = {x:west.king.x - 20, y:ROOF - 120};
	}
	else if(angle === undefined)
	{
		for(var i=0; i<west.bandits.length; i++)
		{
			var b = west.bandits[i];
			if(b.tied == 0 && abs(b.x - west.x) < 500 && abs(b.y - west.y) < 200)
			{
				goal = {x:b.x, y:b.y - 30};
			}
		}
	}
	var way = goal ? atan2(goal.y - d.y, goal.x - d.x) : (angle === undefined ? (west.facing > 0 ? -0.3 : PI + 0.3) : angle);
	d.isThrown = true;
	d.fuse = 70;
	d.vx = 13*cos(way);
	d.vy = 13*sin(way);
	west.rope.state = 'idle';
	west.rope.held = null;
	west.rope.wait = 14;
	playSound('swoosh', 0.4);
}

// ------------------------------
// Everything that happens in the west, once every frame
// ------------------------------
function updateWest()
{
	west.safe = max(0, west.safe - 1);
	west.message = max(0, west.message - 1);
	
	// the desert moves past the train
	if(west.horse.isRiding)
	{
		west.speed = west.x > HORSE_SLOW ? 5.2 : 0;
	}
	else if(westProgress.braked)
	{
		west.speed = west.rest > 0 ? max(0.6, sqrt(0.1*west.rest)) : 0;
		west.rest = max(0, west.rest - west.speed);
		if(west.rest == 0 && west.speed > 0)
		{
			west.speed = 0;
			playSound('geyser', 0.3);
			showWestMessage("The train stopped! Walk to the station");
		}
	}
	else
	{
		west.speed = west.x > HORSE_END - 200 ? 8.2 : 0;
	}
	west.ride += west.speed;
	
	for(var i=0; i<west.checkpoints.length; i++)
	{
		var c = west.checkpoints[i];
		if(west.x >= c && (!checkpoint.isReached || checkpoint.x_pos < c) && !west.horse.isRiding && west.isGrounded && (c < TRAIN_LEFT || west.y < WEST_FLOOR - 40))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = c;
			west.energy = 100;
			playSound('heal', 0.3);
		}
	}
	for(var i=0; i<collectables.length; i++)
	{
		var c = collectables[i];
		var reach = west.horse.isRiding ? 46 : 34;
		if(!c.isFound && abs(west.x - c.x_pos) < reach && c.y_pos > west.y - 96 && c.y_pos < west.y + 30)
		{
			c.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	for(var i=0; i<west.beans.length; i++)
	{
		var b = west.beans[i];
		if(!b.isEaten && west.energy < 100 && abs(west.x - b.x) < 30 && abs(west.y - b.y) < 40)
		{
			b.isEaten = true;
			west.energy = min(100, west.energy + 50);
			west.hits.push({x:west.x, y:west.y - 90, time:0, words:"+50", isGood:true});
			playSound('heal', 0.4);
		}
	}
	if(!westProgress.hasLasso && abs(west.x - 500) < 32)
	{
		westProgress.hasLasso = true;
		showWestMessage("A lasso! Aim with the mouse, the keys or the stick");
		levelcompleteSound.play();
	}
	if(!west.hasClock && west.rest <= 0 && west.x > 16415) // a strange clock, level 7 is next
	{
		west.hasClock = true;
		showWestMessage("A strange watch... its hands turn backwards!");
		playSound('portal', 0.35);
	}
	if(countBags() == 3 && west.gate.open < 1)
	{
		if(west.gate.open == 0)
		{
			playSound('stone', 0.4);
		}
		west.gate.open = min(1, west.gate.open + 0.015);
	}
	
	updateHorse();
	updateBandits();
	updateVultures();
	updateBullets();
	updateDynamite();
	updateWeeds();
	updateBridges();
	updateKing();
	
	for(var i=west.pops.length-1; i>=0; i--)
	{
		west.pops[i].time += 1;
		if(west.pops[i].time > 40)
		{
			west.pops.splice(i, 1);
		}
	}
	if(west.energy <= 0 && west.dead == 0)
	{
		startFainting("Out of energy!");
	}
	if(west.x > flagpole.x_pos - 15 && west.dead == 0 && isObjectiveDone())
	{
		flagpole.isReached = true;
		west.message = 0;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function addDust(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		west.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function showWestMessage(words)
{
	west.words = words;
	west.message = 230;
}

function hurtCowboy(amount)
{
	if(west.safe > 0 || isFlying || west.dead > 0)
	{
		return false;
	}
	west.energy = max(0, west.energy - amount);
	west.safe = 75;
	west.hits.push({x:west.x, y:west.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function startFainting(why)
{
	if(west.dead > 0 || isFlying)
	{
		return;
	}
	west.dead = 1;
	west.why = why;
	west.horse.isRiding = false;
	dropRope();
	west.rope.held = null;
	addDust(west.x, west.y - 20, [222,180,120]);
	fallSound.play();
}

function updateFainting() // the player falls over and the hat rolls away, then a life is lost.
{
	west.dead += 1;
	if(west.dead > 85)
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

function pullBrake()
{
	if(westProgress.kingBeaten && !westProgress.braked && west.isGrounded && abs(west.x - 15390) < 50)
	{
		westProgress.braked = true;
		playSound('lever', 0.5);
		playSound('brake', 0.45);
		showWestMessage("Hold on tight!");
		return true;
	}
	return false;
}

// ------------------------------
// The horse
// ------------------------------
function updateHorse()
{
	var h = west.horse;
	if(!h.isRiding && !isFlying && westProgress.bags[0] && west.y > WEST_FLOOR - 60 && ((abs(west.x - h.x) < 40 && h.x == HORSE_START) || (west.x > HORSE_START + 200 && west.x < HORSE_END)))
	{
		h.isRiding = true; // also comes running when the player lands far away from it
		h.x = west.x;
		h.up = 0;
		h.vy = 0;
		west.vx = 0;
		west.facing = 1;
		dropRope();
		playSound('neigh', 0.4);
	}
	for(var i=0; i<west.riders.length; i++) // bandits on horses
	{
		var d = west.riders[i];
		if(d.life == 0 && h.isRiding && h.x > d.at && h.x < d.at + 500)
		{
			d.life = 1;
			d.time = 0;
		}
		if(d.life == 0)
		{
			continue;
		}
		d.time += 1;
		if(d.life == 1)
		{
			d.off += (d.time < 235 ? 300 - d.off : 60)*(d.time < 235 ? 0.035 : 0.1);
			if(d.time > 70 && d.time < 230 && d.time % 62 == 0)
			{
				west.bullets.push({x:h.x + d.off - 30, y:WEST_FLOOR - 112, vx:-5.2, rides:true, time:0});
				playSound('shot', 0.3);
			}
			if(d.off > 950)
			{
				d.life = 3;
			}
		}
	}
}

function rideHorse(wantsJump)
{
	var h = west.horse;
	h.step = h.x > HORSE_SLOW ? 3 : 8.2;
	h.x += h.step;
	h.time += 1;
	west.isDucking = keyIsDown(DOWN_ARROW) && h.up == 0;
	if(wantsJump && h.up == 0)
	{
		h.vy = 10.5;
		jumpSound.play();
	}
	if(h.vy != 0 || h.up > 0)
	{
		h.up = max(0, h.up + h.vy);
		h.vy -= 0.5;
		if(h.up == 0)
		{
			h.vy = 0;
			playSound('thud', 0.2);
		}
	}
	west.x = h.x;
	west.y = WEST_FLOOR - 58 - h.up;
	west.isGrounded = h.up == 0;
	west.facing = 1;
	isFalling = false;
	for(var i=0; i<west.tracks.length; i++)
	{
		var o = west.tracks[i];
		var off = abs(h.x - o.x);
		if(o.isHit)
		{
			continue;
		}
		if(o.kind == 'gap' && off < 66 && h.up == 0)
		{
			west.y = WEST_FLOOR;
			startFainting("Jump over the holes!");
			return;
		}
		if(o.kind != 'gap' && off < 50 && h.up < 42)
		{
			o.isHit = true;
			if(hurtCowboy(20))
			{
				playSound('chop', 0.4);
			}
			addDust(o.x, WEST_FLOOR - 30, [170,120,80]);
		}
	}
	if(h.x > HORSE_END) // jumps onto the train by itself
	{
		h.isRiding = false;
		west.y = WEST_FLOOR - 62;
		west.vy = -13.4;
		west.vx = 5;
		west.leap = 70;
		west.isGrounded = false;
		dropRope();
		playSound('neigh', 0.35);
		showWestMessage("You're on the train! Get the gold back");
	}
}

// ------------------------------
// Bandits, vultures, bullets and dynamite
// ------------------------------
function isHatchOpen(b)
{
	var t = b.time % 250;
	return t > 70 && t < 190;
}

function updateBandits()
{
	updateTrail();
	for(var i=0; i<west.bandits.length; i++)
	{
		var b = west.bandits[i];
		b.time += 1;
		if(b.tied > 0)
		{
			b.tied += 1;
			if(i < 4 && !b.jailed)
			{
				followOnRope(b);
			}
			continue;
		}
		var dx = west.x - b.x;
		var canSee = abs(dx) < 440 && abs(west.y - b.y) < 150 && !isFlying && !west.horse.isRiding;
		if(b.kind == 'hatch')
		{
			b.facing = dx < 0 ? -1 : 1;
			if(b.time % 250 == 110 && abs(dx) < 560 && !isFlying)
			{
				lightDynamite(b.x, b.y - 60, west.x + west.vx*14, 78, 150);
			}
			if(isHatchOpen(b) && abs(dx) < 28 && abs(west.y - b.y) < 60)
			{
				hurtCowboy(15);
			}
			continue;
		}
		b.wait = max(0, b.wait - 1);
		if(b.aim > 0)
		{
			b.aim += 1;
			if(b.aim == 48)
			{
				west.bullets.push({x:b.x + b.facing*30, y:b.y - 50, vx:b.facing*5.6, time:0});
				playNear('shot', b.x, 0.35);
			}
			if(b.aim > 66)
			{
				b.aim = 0;
				b.wait = 110;
			}
		}
		else if(canSee && b.wait == 0)
		{
			b.facing = dx < 0 ? -1 : 1;
			b.aim = 1;
		}
		else
		{
			b.x += b.inc;
			b.facing = canSee ? (dx < 0 ? -1 : 1) : (b.inc < 0 ? -1 : 1);
			if(b.x > b.to || b.x < b.from)
			{
				b.inc *= -1;
				b.x = constrain(b.x, b.from, b.to);
			}
		}
		if(abs(dx) < 26 && west.y > b.y - 66 && west.y - 60 < b.y && !west.horse.isRiding)
		{
			hurtCowboy(15);
		}
	}
}

// ------------------------------
// Taking bandits to the sheriff: they walk behind the player on a rope
// ------------------------------
function getPrisoners()
{
	return west.bandits.filter(function(b, i){ return i < 4 && b.follows; });
}

function countJailed()
{
	return westProgress.jailed.filter(Boolean).length;
}

function updateTrail() // remembers where the player walked
{
	var last = west.trail[0];
	if(!last || dist(last.x, last.y, west.x, west.y) > 3)
	{
		west.trail.unshift({x:west.x, y:west.y});
		if(west.trail.length > 90)
		{
			west.trail.pop();
		}
	}
}

function followOnRope(b)
{
	if(west.horse.isRiding) // too fast for them, so they sit down and wait
	{
		b.follows = false;
		b.y = WEST_FLOOR;
		b.x = max(b.x, 3760);
		return;
	}
	if(!b.follows)
	{
		b.follows = b.tied > 30 && abs(west.x - b.x) < 420 && west.x < HORSE_START;
		return;
	}
	var place = getPrisoners().indexOf(b);
	var goal = west.trail[min(west.trail.length - 1, (place + 1)*10)];
	var step = constrain(goal.x - b.x, -9, 9);
	if(west.trail.length < 12 && abs(goal.x - b.x) < 44*(place + 1)) // no trail yet
	{
		step = 0;
	}
	b.stands = abs(step) < 0.5;
	b.x += step;
	b.y += constrain(goal.y - b.y, -14, 14);
	if(!b.stands)
	{
		b.facing = step < 0 ? -1 : 1;
	}
}

function drawPrisonerRope()
{
	var list = getPrisoners();
	var from_x = west.x;
	var from_y = west.y - 36;
	push();
	noFill();
	stroke(224,180,104);
	strokeWeight(4);
	for(var i=0; i<list.length; i++)
	{
		var to_y = list[i].y - 36;
		bezier(from_x, from_y, from_x, from_y + 18, list[i].x, to_y + 18, list[i].x, to_y);
		from_x = list[i].x;
		from_y = to_y;
	}
	pop();
}

function getOfficeDoor() // the door the player stands in front of, or 0
{
	var doors = [365, 3896];
	for(var i=0; i<doors.length; i++)
	{
		if(abs(west.x - doors[i]) < 42 && west.y > WEST_FLOOR - 10)
		{
			return doors[i];
		}
	}
	return 0;
}

function enterOffice()
{
	var door = getOfficeDoor();
	if(door == 0 || !west.isGrounded)
	{
		return false;
	}
	dropRope();
	west.rope.state = 'idle';
	west.vx = 0;
	west.bullets = [];
	west.office = {door:door, x:170, vx:0, y:0, vy:0, time:0, gate:0, isPutting:false, happy:0, people:getPrisoners(), old_x:gameChar_x, old_y:gameChar_y};
	for(var i=0; i<west.office.people.length; i++)
	{
		west.office.people[i].room_x = 130 - i*40;
	}
	playSound('door', 0.4);
	return true;
}

function leaveOffice()
{
	var o = west.office;
	gameChar_x = o.old_x;
	gameChar_y = o.old_y;
	west.office = null;
	west.x = o.door;
	west.trail = [];
	west.safe = 90;
	west.wasUp = true;
	west.wasSpace = true;
	playSound('door', 0.4);
}

function updateOffice()
{
	var o = west.office;
	var up = keyIsDown(UP_ARROW) || isHopping();
	var use = isUpHeld();
	var newUse = use && west.wasUse === false; // doors, levers and other things
	west.wasUse = use;
	var space = keyIsDown(32);
	o.time += 1;
	west.message = max(0, west.message - 1);
	o.happy = max(0, o.happy - 1);
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	if(go != 0)
	{
		west.facing = go;
	}
	o.vx += (go*4.7 - o.vx)*0.3;
	o.x = constrain(o.x + o.vx, 60, 575);
	var isAtDoor = o.x < 200;
	if(isFlying || (newUse && isAtDoor && !o.isPutting))
	{
		leaveOffice();
		return;
	}
	if(((space && !west.wasSpace) || (up && !west.wasUp && !isAtDoor)) && o.y == 0)
	{
		o.vy = 10;
		jumpSound.play();
	}
	west.wasUp = up;
	west.wasSpace = space;
	o.vy -= 0.5;
	o.y = max(0, o.y + o.vy);
	if(o.y == 0)
	{
		o.vy = 0;
	}
	isFalling = o.y > 0;
	
	if(o.people.length > 0 && o.x > 400 && !o.isPutting)
	{
		o.isPutting = true;
		playSound('stone', 0.3);
	}
	o.gate = constrain(o.gate + (o.isPutting ? 0.05 : -0.08), 0, 1);
	var areIn = true;
	for(var i=0; i<o.people.length; i++)
	{
		var b = o.people[i];
		b.time += 1;
		var goal = o.isPutting ? getCellPlace(b) : o.x - 58*(i + 1);
		var step = constrain(goal - b.room_x, -7, 7);
		if(o.isPutting && o.gate < 1)
		{
			step = 0;
		}
		b.room_x += step;
		b.stands = abs(step) < 0.5;
		if(!b.stands)
		{
			b.facing = step < 0 ? -1 : 1;
		}
		areIn = areIn && o.isPutting && abs(goal - b.room_x) < 3;
	}
	if(o.people.length > 0 && areIn)
	{
		lockThemUp();
	}
}

function getCellPlace(b)
{
	return 712 + west.bandits.indexOf(b)*66;
}

function lockThemUp()
{
	var o = west.office;
	for(var i=0; i<o.people.length; i++)
	{
		var b = o.people[i];
		b.jailed = true;
		b.follows = false;
		westProgress.jailed[west.bandits.indexOf(b)] = true;
	}
	var coins = o.people.length*3;
	game_score += coins;
	o.people = [];
	o.isPutting = false;
	o.happy = 200;
	west.energy = 100;
	if(!checkpoint.isReached || checkpoint.x_pos < o.door)
	{
		checkpoint.isReached = true;
		checkpoint.x_pos = o.door;
	}
	playSound('thud', 0.5);
	coinSound.play();
	if(countJailed() == 4)
	{
		lives += 1;
		levelcompleteSound.play();
		showWestMessage("All four arrested! +" + coins + " coins and an extra life");
	}
	else
	{
		showWestMessage("Locked up! The sheriff gives you " + coins + " coins");
	}
}

function drawOffice()
{
	var o = west.office;
	var ground = 470;
	push();
	noStroke();
	background(150,98,66);
	fill(132,84,58);
	for(var y=30; y<ground; y+=40) // wooden walls
	{
		rect(0, y, width, 4);
	}
	fill(98,60,46);
	rect(0, 0, width, 16);
	rect(0, ground - 14, width, 16);
	fill(116,74,54); // the floor
	rect(0, ground, width, height - ground);
	fill(96,60,46);
	for(var i=0; i<4; i++)
	{
		rect(0, ground + 24 + i*26, width, 3);
	}
	// the door to the street
	fill(82,48,42);
	rect(72, ground - 176, 116, 176, 4);
	fill(250,190,120);
	rect(82, ground - 166, 96, 166);
	fill(236,176,104);
	rect(82, ground - 34, 96, 34);
	fill(206,122,84);
	ellipse(150, ground - 34, 60, 50);
	fill(236,176,104);
	rect(82, ground - 30, 96, 30);
	// the wanted posters
	var coats = [[86,104,72], [86,104,72], [86,104,72], [54,48,66]];
	for(var i=0; i<4; i++)
	{
		var x = 226 + i*84;
		fill(240,216,164);
		rect(x, 215, 70, 92, 2);
		fill(90,54,44);
		textAlign(CENTER);
		textFont("Georgia");
		textSize(13);
		text("WANTED", x + 35, 231);
		fill(coats[i][0], coats[i][1], coats[i][2]);
		rect(x + 19, 279, 32, 16, 4);
		fill(232,184,144);
		ellipse(x + 35, 268, 23, 23);
		fill(196,40,48);
		rect(x + 24, 268, 22, 10, 3);
		drawHat(x + 35, 260, 0.8, i == 3 ? [34,30,42] : [92,62,50]);
		if(westProgress.jailed[i])
		{
			push();
			translate(x + 35, 268);
			rotate(-0.3);
			noFill();
			stroke(200,30,40);
			strokeWeight(3);
			rect(-36, -13, 72, 25, 4);
			noStroke();
			fill(200,30,40);
			textStyle(BOLD);
			textSize(15);
			text("CAUGHT", 0, 6);
			pop();
		}
	}
	// a lamp and the desk of the sheriff
	drawGlow(440, 350, 150, 255, 214, 120, 0.35);
	push();
	translate(470, ground);
	scale(1.35);
	drawTownPerson(0, 0, [70,90,150], o.happy > 0);
	pop();
	fill(104,62,44);
	rect(396, ground - 52, 140, 52, 4);
	fill(140,88,58);
	rect(386, ground - 62, 160, 13, 4);
	fill(255,214,80);
	ellipse(466, ground - 26, 26, 26);
	fill(240,232,210); // papers and a cup
	rect(410, ground - 67, 32, 5);
	fill(200,60,60);
	rect(510, ground - 78, 16, 16, 3);
	// the cell
	fill(108,102,112);
	rect(640, 120, 384, ground - 120);
	fill(94,88,98);
	for(var j=0; j<9; j++)
	{
		for(var i=0; i<7; i++)
		{
			rect(644 + i*62 - (j % 2)*30 + (j % 2 && i == 0 ? 30 : 0), 126 + j*38, j % 2 && i == 0 ? 26 : 56, 32, 4);
		}
	}
	fill(250,190,120); // a small window with bars
	rect(800, 160, 90, 62);
	fill(60,56,66);
	for(var i=0; i<4; i++)
	{
		rect(814 + i*20, 160, 5, 62);
	}
	fill(90,60,48); // a bench
	rect(672, ground - 30, 330, 9, 3);
	rect(690, ground - 24, 9, 24);
	rect(970, ground - 24, 9, 24);
	
	for(var i=0; i<4; i++)
	{
		var b = west.bandits[i];
		if(b.jailed)
		{
			drawRoomBandit(b, getCellPlace(b), ground, true);
		}
		else if(o.people.indexOf(b) >= 0 && b.room_x > 610)
		{
			drawRoomBandit(b, b.room_x, ground, false);
		}
	}
	fill(58,56,68); // the bars. The first part slides open
	rect(632, 112, 392, 14);
	rect(632, ground - 8, 392, 10);
	for(var i=0; i<14; i++)
	{
		var x = 640 + i*29;
		rect(i < 4 ? x + (756 - x)*o.gate : x, 120, 8, ground - 120);
	}
	
	// everybody who is still outside the cell
	push();
	noFill();
	stroke(224,180,104);
	strokeWeight(5);
	var from = o.x;
	for(var i=0; i<o.people.length && !o.isPutting; i++)
	{
		var b = o.people[i];
		bezier(from, ground - 54 - o.y*(i == 0 ? 1 : 0), from, ground - 30, b.room_x, ground - 30, b.room_x, ground - 54);
		from = b.room_x;
	}
	pop();
	for(var i=0; i<o.people.length; i++)
	{
		if(o.people[i].room_x <= 610)
		{
			drawRoomBandit(o.people[i], o.people[i].room_x, ground, false);
		}
	}
	push();
	translate(o.x, ground - o.y);
	scale(1.4);
	gameChar_x = 0;
	gameChar_y = 0;
	drawGameChar();
	drawHat(2, -73, 0.9, [168,104,60]);
	pop();
	gameChar_x = o.old_x;
	gameChar_y = o.old_y;
	
	if(o.happy > 0)
	{
		drawWestHint(470, ground - 152, "Great work, partner!");
	}
	else if(o.people.length > 0 && !o.isPutting)
	{
		drawWestHint(470, ground - 152, "Bring " + (o.people.length > 1 ? "them" : "him") + " to me!");
	}
	else if(!o.isPutting && countJailed() < 4)
	{
		drawWestHint(470, ground - 152, "Tie up the bandits and bring them here");
	}
	if(o.x < 200 && o.people.length == 0)
	{
		drawWestHint(150, ground - 200, "Press Up to go out");
	}
	pop();
}

function drawRoomBandit(b, x, y, isJailed)
{
	push();
	translate(x, y);
	scale(1.4);
	drawBandit({x:0, y:0, kind:b.kind, facing:isJailed ? -1 : b.facing, tied:isJailed ? 0 : 9, follows:true, stands:isJailed || b.stands, aim:0, time:b.time, isPrisoner:true});
	pop();
}

function updateVultures()
{
	for(var i=0; i<west.vultures.length; i++)
	{
		var v = west.vultures[i];
		if(v.gone > 0)
		{
			continue;
		}
		v.time += 1;
		v.wait = max(0, v.wait - 1);
		var body_y = west.y - 45;
		if(v.swoop > 0)
		{
			v.swoop -= 1;
			v.x += v.vx;
			v.y += v.vy;
			v.vy -= 0.13;
			if(v.swoop == 0)
			{
				v.wait = 150;
			}
		}
		else
		{
			v.x += (v.home_x + 80*sin(v.time*0.02) - v.x)*0.04;
			v.y += (v.home_y + 18*sin(v.time*0.05) - v.y)*0.04;
			var away = max(1, dist(v.x, v.y, west.x, body_y));
			if(v.wait == 0 && away < 330 && !isFlying && west.rope.state != 'swing')
			{
				v.swoop = 70;
				v.vx = (west.x - v.x)/away*5.4;
				v.vy = (body_y - v.y)/away*5.4 + 2.2;
				playSound('screech', 0.25);
			}
		}
		if(dist(v.x, v.y, west.x, west.y - (west.isDucking ? 20 : 42)) < 34)
		{
			hurtCowboy(15);
		}
	}
}

function updateBullets()
{
	for(var i=west.bullets.length-1; i>=0; i--)
	{
		var b = west.bullets[i];
		b.time += 1;
		b.x += b.vx + (b.rides && west.horse.isRiding ? west.horse.step : 0);
		var tall = west.isDucking ? 42 : 72;
		var isHit = abs(b.x - west.x) < 17 && b.y > west.y - tall && b.y < west.y;
		if(isHit && hurtCowboy(15))
		{
			b.time = 999;
		}
		if(b.time > 150)
		{
			west.bullets.splice(i, 1);
		}
	}
}

function lightDynamite(x, y, to_x, frames, fuse)
{
	west.dynamite.push({x:x, y:y, vx:constrain((to_x - x)/frames, -9, 9), vy:-0.15*frames + (ROOF - y)/frames, fuse:fuse, isThrown:false});
	playNear('ignite', x, 0.3);
}

function getFloorUnder(x, y) // for things that land
{
	var walls = getWestWalls();
	var best = 99999;
	for(var i=0; i<walls.length; i++)
	{
		if(x > walls[i].x && x < walls[i].x + walls[i].w && y < walls[i].y + 20)
		{
			best = min(best, walls[i].y);
		}
	}
	return best;
}

function updateDynamite()
{
	for(var i=west.dynamite.length-1; i>=0; i--)
	{
		var d = west.dynamite[i];
		d.fuse -= 1;
		var isHeld = west.rope.held == d && west.rope.state == 'hold';
		if(d.isThrown)
		{
			d.x += d.vx;
			d.y += d.vy;
			if(isFightingKing() && abs(d.x - west.king.x) < 80 && d.y > ROOF - 230)
			{
				hurtKing();
				d.fuse = 0;
			}
			for(var j=0; j<west.bandits.length; j++)
			{
				var b = west.bandits[j];
				if(b.tied == 0 && dist(d.x, d.y, b.x, b.y - 36) < 44)
				{
					d.fuse = 0;
				}
			}
		}
		else if(!isHeld)
		{
			d.vy += 0.3;
			d.x += d.vx;
			var floor_y = getFloorUnder(d.x, d.y);
			d.y += d.vy;
			if(d.vy > 0 && d.y > floor_y - 9)
			{
				d.y = floor_y - 9;
				d.vy = d.vy > 3 ? -d.vy*0.3 : 0;
				d.vx *= 0.5;
			}
		}
		if(d.fuse <= 0 || d.y > WEST_FLOOR + 200)
		{
			west.dynamite.splice(i, 1);
			if(d.y < WEST_FLOOR + 200)
			{
				explode(d.x, d.y, isHeld, d.isThrown);
			}
		}
	}
	for(var i=west.booms.length-1; i>=0; i--)
	{
		west.booms[i].time += 1;
		if(west.booms[i].time > 32)
		{
			west.booms.splice(i, 1);
		}
	}
}

function explode(x, y, isHeld, isFriendly)
{
	west.booms.push({x:x, y:y, time:0});
	playNear('boom', x, 0.45);
	if(isHeld)
	{
		west.rope.held = null;
		west.rope.state = 'idle';
	}
	if(!isFriendly && dist(x, y, west.x, west.y - 36) < 92)
	{
		hurtCowboy(25);
	}
	for(var i=0; i<west.bandits.length; i++)
	{
		var b = west.bandits[i];
		if(b.tied == 0 && isFriendly && dist(x, y, b.x, b.y - 36) < 95)
		{
			game_score += 1;
			tieBandit(b);
		}
	}
}

function updateWeeds() // tumbleweeds roll through the town
{
	if(frameCount % 230 == 0 && west.x > 560 && west.x < 1450 && !isFlying)
	{
		west.weeds.push({x:west.x + 760, y:WEST_FLOOR - 22, vy:0, time:0});
	}
	for(var i=west.weeds.length-1; i>=0; i--)
	{
		var t = west.weeds[i];
		t.time += 1;
		t.x -= 4.2;
		t.vy += 0.25;
		t.y += t.vy;
		if(t.y > WEST_FLOOR - 22)
		{
			t.y = WEST_FLOOR - 22;
			t.vy = -3.4;
		}
		if(dist(t.x, t.y, west.x, west.y - 24) < 36)
		{
			hurtCowboy(10);
		}
		if(t.time > 420)
		{
			west.weeds.splice(i, 1);
		}
	}
}

function updateBridges() // low bridges that the train drives under
{
	west.bridgeWait = max(0, (west.bridgeWait === undefined ? 40 : west.bridgeWait) - 1);
	if(west.bridgeWait == 0 && west.speed > 8 && west.x > 11800 && west.x < 12640 && !isFlying)
	{
		west.bridges.push({x:west.x + 1050, isHit:false});
		west.bridgeWait = 290;
		playSound('whistle', 0.35);
	}
	for(var i=west.bridges.length-1; i>=0; i--)
	{
		var b = west.bridges[i];
		b.x -= west.speed;
		var tall = west.isDucking ? 42 : 72;
		if(!b.isHit && abs(b.x - west.x) < 72 && west.y - tall < ROOF - 50 && west.x < 13340)
		{
			b.isHit = true;
			if(hurtCowboy(20))
			{
				west.vx = -7;
				playSound('thud', 0.5);
			}
		}
		if(b.x < west.x - 1300)
		{
			west.bridges.splice(i, 1);
		}
	}
}

function getNextBridge() // how far away the next low bridge is
{
	var best = 9999;
	for(var i=0; i<west.bridges.length; i++)
	{
		if(west.bridges[i].x > west.x - 75)
		{
			best = min(best, west.bridges[i].x - west.x);
		}
	}
	return best;
}

// ------------------------------
// The bandit king in his steam robot
// Catch his dynamite with the lasso and throw it back.
// ------------------------------
function hurtKing()
{
	var k = west.king;
	k.lives -= 1;
	k.hurt = 45;
	playSound('icebreak', 0.4);
	if(k.lives <= 0)
	{
		westProgress.kingBeaten = true;
		k.gone = 1;
		west.dynamite = [];
		west.waves = [];
		levelcompleteSound.play();
		showWestMessage("You beat the bandit king! Now pull the brake");
		return;
	}
	k.state = 'walk';
	k.time = 0;
	showWestMessage(k.lives == 1 ? "One more!" : "Direct hit! " + k.lives + " more");
}

function updateKing()
{
	var k = west.king;
	if(westProgress.kingBeaten)
	{
		k.gone += 1;
		if(k.gone < 110 && k.gone % 13 == 0)
		{
			west.booms.push({x:k.x + random(-60, 60), y:ROOF - random(30, 210), time:0});
			playSound('boom', 0.25);
		}
		return;
	}
	for(var i=west.waves.length-1; i>=0; i--) // the stomp makes a wave that runs over the roof
	{
		var w = west.waves[i];
		w.x -= 6.4;
		if(abs(w.x - west.x) < 26 && west.y > ROOF - 26)
		{
			hurtCowboy(15);
		}
		if(w.x < BOSS_LEFT)
		{
			west.waves.splice(i, 1);
		}
	}
	k.hurt = max(0, k.hurt - 1);
	if(!isFightingKing() || isFlying)
	{
		return;
	}
	west.x = max(west.x, BOSS_LEFT + 24); // no running away
	k.time += 1;
	var isMad = k.lives <= 2;
	if(k.state == 'walk')
	{
		k.x += 1.5*sin(frameCount*0.025);
		k.x = constrain(k.x, 15090, 15270);
		if(k.time > (isMad ? 55 : 80))
		{
			k.state = ['dynamite', 'stomp', 'dynamite', 'steam'][k.turn % 4];
			k.turn += 1;
			k.time = 0;
			if(k.state == 'steam')
			{
				playSound('sizzle', 0.35);
			}
		}
	}
	else if(k.state == 'dynamite')
	{
		if(k.time == 28 || (isMad && k.time == 62))
		{
			lightDynamite(k.x - 60, ROOF - 190, west.x + random(-50, 90), 80, 200);
		}
		if(k.time > (isMad ? 120 : 95))
		{
			k.state = 'walk';
			k.time = 0;
		}
	}
	else if(k.state == 'stomp')
	{
		if(k.time == 42)
		{
			west.waves.push({x:k.x - 80});
			playSound('boom', 0.35);
		}
		if(isMad && k.time == 86)
		{
			west.waves.push({x:k.x - 80});
			playSound('boom', 0.35);
		}
		if(k.time > (isMad ? 110 : 75))
		{
			k.state = 'walk';
			k.time = 0;
		}
	}
	else if(k.state == 'steam')
	{
		if(k.time == 60)
		{
			playSound('geyser', 0.45);
		}
		if(k.time > 60 && k.time < 112 && west.x > k.x - 560 && west.y - (west.isDucking ? 42 : 72) < ROOF - 48 && west.y > ROOF - 105)
		{
			hurtCowboy(20);
		}
		if(k.time > 130)
		{
			k.state = 'walk';
			k.time = 0;
		}
	}
	if(west.x > k.x - 92)
	{
		if(hurtCowboy(15))
		{
			west.vx = -9;
			playSound('thud', 0.4);
		}
		west.x = min(west.x, k.x - 70);
	}
}

// ------------------------------
// Drawing the west
// ------------------------------
function isInView(x, size)
{
	return x + scrollPos > -size && x + scrollPos < width + size;
}

function drawWest()
{
	drawDesertSky();
	push();
	translate(scrollPos, -west.camera_y);
	drawTown();
	drawPoles();
	drawWestGround();
	drawCanyonCables();
	drawStation();
	drawRailObstacles();
	drawWestTrain();
	drawBridges(false);
	push(); // the flag stands on the platform of the station
	translate(west.rest, STATION_Y - floorPos_y);
	if(westProgress.braked)
	{
		renderFlagpole();
	}
	pop();
	drawWestThings();
	for(var i=0; i<collectables.length; i++)
	{
		var isAtStation = collectables[i].x_pos > STATION_X;
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40) && (!isAtStation || west.rest <= 0))
		{
			drawCollectable(collectables[i]);
		}
	}
	for(var i=0; i<west.bandits.length; i++)
	{
		if(isInView(west.bandits[i].x, 90) && !west.bandits[i].jailed)
		{
			drawBandit(west.bandits[i]);
		}
	}
	drawKing();
	drawRiders();
	drawVultures();
	drawCowboy();
	drawPrisonerRope();
	drawRope();
	drawWestFlyers();
	drawBridges(true);
	drawWestPuffs();
	drawWestHints();
	pop();
}

function drawDesertSky()
{
	var g = drawingContext.createLinearGradient(0, 0, 0, height);
	g.addColorStop(0, '#5a3f8f');
	g.addColorStop(0.35, '#d9607a');
	g.addColorStop(0.62, '#ffa35c');
	g.addColorStop(0.85, '#ffd98c');
	drawingContext.fillStyle = g;
	drawingContext.fillRect(0, 0, width, height);
	noStroke();
	drawGlow(690, 300, 330, 255, 236, 170, 0.8);
	fill(255,240,190);
	ellipse(690, 300, 118, 118);
	fill(255,214,190,120); // long thin clouds
	for(var i=0; i<6; i++)
	{
		var x = (((i*263 + (scrollPos - west.ride)*0.03) % 1400) + 1400) % 1400 - 190;
		ellipse(x, 70 + (i*47) % 150, 210, 13);
		ellipse(x + 50, 78 + (i*47) % 150, 150, 10);
	}
	var lift = (560 - west.camera_y)*0.5;
	drawMesas(0.06, 372 + lift, [176,84,104], 330, 5);
	drawMesas(0.14, 414 + lift, [150,64,72], 430, 11);
	fill(196,104,72);
	rect(0, 410 + lift, width, height);
	drawingContext.fillStyle = 'rgba(255,196,130,0.25)';
	drawingContext.fillRect(0, 330 + lift, width, 90);
}

function drawMesas(slow, y, c, space, seed) // flat mountains far away
{
	noStroke();
	var move = (scrollPos - west.ride)*slow;
	var first = floor(-move/space) - 1;
	for(var i=first; i<first + 6; i++)
	{
		var kind = ((i*seed) % 4 + 4) % 4;
		var x = i*space + move + kind*23;
		var w = [230, 150, 290, 90][kind];
		var h = [120, 170, 84, 150][kind];
		fill(c[0], c[1], c[2]);
		quad(x, y + 40, x + w, y + 40, x + w*0.86, y - h, x + w*0.14, y - h);
		rect(x - 30, y + 6, w + 60, 60);
		fill(c[0] + 26, c[1] + 22, c[2] + 14);
		quad(x + w*0.14, y - h, x + w*0.86, y - h, x + w*0.87, y - h + 12, x + w*0.13, y - h + 12);
		rect(x + w*0.1, y - h*0.5, w*0.8, 7);
		fill(c[0] - 22, c[1] - 14, c[2] - 10);
		quad(x + w*0.6, y + 40, x + w, y + 40, x + w*0.86, y - h + 12, x + w*0.68, y - h + 12);
	}
	fill(c[0], c[1], c[2]);
	rect(0, y + 36, width, 90);
}

function drawWestGround()
{
	noStroke();
	var walls = west.solids;
	for(var i=0; i<3; i++) // the canyons are deep and dark
	{
		var from_x = walls[i].x + walls[i].w;
		var to_x = walls[i + 1].x;
		if(to_x + scrollPos > 0 && from_x + scrollPos < width)
		{
			var g = drawingContext.createLinearGradient(0, WEST_FLOOR - 26, 0, WEST_FLOOR + 130);
			g.addColorStop(0, 'rgba(92,34,58,0)');
			g.addColorStop(0.2, 'rgba(92,34,58,0.8)');
			g.addColorStop(1, 'rgba(38,14,40,1)');
			drawingContext.fillStyle = g;
			drawingContext.fillRect(from_x, WEST_FLOOR - 26, to_x - from_x, 260);
		}
	}
	for(var i=0; i<4; i++) // the four pieces of ground
	{
		var s = walls[i];
		var left = max(s.x, -scrollPos - 30);
		var right = min(s.x + s.w, -scrollPos + width + 30);
		if(right <= left)
		{
			continue;
		}
		fill(178,98,58);
		rect(left, s.y, right - left, s.h);
		fill(150,78,50);
		rect(left, s.y + 60, right - left, 12);
		rect(left, s.y + 112, right - left, 60);
		fill(236,176,104);
		rect(left, s.y, right - left, 17);
		fill(214,146,84);
		for(var x=floor((left + west.ride)/64)*64 - west.ride; x<right; x+=64) // stones in the sand, they show how fast the train goes
		{
			if(x > left && x < right - 34)
			{
				ellipse(x + 14, s.y + 11, 22, 6);
				ellipse(x + 32, s.y + 38, 13, 7);
			}
		}
		if(i < 3 || left < 3800) // dark sides of the canyon
		{
			fill(128,64,46);
			if(s.x > 0)
			{
				rect(s.x, s.y + 17, 12, s.h);
			}
			if(i < 3)
			{
				rect(s.x + s.w - 12, s.y + 17, 12, s.h);
			}
		}
	}
	// the railway
	var from = max(4230, -scrollPos - 40);
	var to = -scrollPos + width + 40;
	if(to > from)
	{
		for(var x=floor((from + west.ride)/40)*40 - west.ride; x<to; x+=40)
		{
			if(x > from - 20)
			{
				fill(104,66,46);
				rect(x, WEST_FLOOR - 7, 24, 9, 2);
			}
		}
		fill(150,150,166);
		rect(from, WEST_FLOOR - 13, to - from, 6);
		fill(214,214,226);
		rect(from, WEST_FLOOR - 13, to - from, 2);
	}
}

function drawPoles() // telegraph poles and cactuses that fly past the train
{
	noStroke();
	var first = floor((-scrollPos + west.ride)/430) - 1;
	for(var i=first; i<first + 5; i++)
	{
		var x = i*430 - west.ride;
		if(x < 4300 || (x > STATION_X + west.rest - 100 && westProgress.braked) || !isInView(x, 260))
		{
			continue;
		}
		fill(98,60,46);
		rect(x - 5, 640, 10, 362);
		rect(x - 42, 662, 84, 8, 2);
		stroke(70,44,44);
		strokeWeight(2);
		noFill();
		for(var j=-1; j<=1; j+=2)
		{
			bezier(x + j*34, 660, x + 140 + j*34, 706, x + 290 + j*34, 706, x + 430 + j*34, 660);
		}
		strokeWeight(1);
		noStroke();
		drawCactus(x + 190 + (i % 3)*24, WEST_FLOOR - 4, 0.75 + (abs(i) % 3)*0.2);
	}
}

function drawCactus(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noStroke();
	fill(62,122,84);
	rect(-13, -112, 26, 114, 13);
	rect(-44, -82, 18, 42, 9);
	rect(-44, -56, 36, 16, 8);
	rect(26, -94, 18, 46, 9);
	rect(8, -64, 36, 16, 8);
	fill(92,158,104);
	rect(-7, -104, 5, 100, 3);
	rect(3, -104, 4, 100, 3);
	rect(-39, -78, 4, 30, 2);
	rect(32, -90, 4, 34, 2);
	fill(255,120,150);
	ellipse(0, -113, 15, 10);
	pop();
}

function drawTown()
{
	drawWestHouse(3768, 256, 250, [172,104,74], "SHERIFF", 0); // the second sheriff, next to the horse
	if(west.x > 3400)
	{
		return;
	}
	drawWestHouse(200, 330, 250, [172,104,74], "SHERIFF", 0);
	drawWestHouse(610, 380, 330, [190,92,70], "SALOON", 1);
	drawWestHouse(1080, 330, 270, [120,112,120], "BANK", 2);
	drawWestHouse(1460, 210, 210, [158,120,80], "HOTEL", 0);
	noStroke();
	if(isInView(1850, 900)) // a water tower
	{
		fill(110,70,52);
		for(var i=0; i<3; i++)
		{
			rect(2340 + i*44, 800, 8, 202);
		}
		rect(2330, 880, 116, 7);
		fill(150,96,66);
		rect(2322, 690, 132, 116, 6);
		fill(120,74,54);
		rect(2322, 716, 132, 7);
		rect(2322, 776, 132, 7);
		triangle(2310, 692, 2466, 692, 2388, 636);
	}
	drawCactus(40, WEST_FLOOR + 3, 1);
	drawCactus(-150, WEST_FLOOR + 3, 1.3);
	drawCactus(1715, WEST_FLOOR + 3, 0.7);
	drawCactus(2200, WEST_FLOOR + 3, 1.2);
	drawCactus(2560, WEST_FLOOR + 3, 0.9);
	drawCactus(3000, WEST_FLOOR + 3, 0.7);
}

function drawWestHouse(x, w, h, c, words, kind)
{
	if(x + w + scrollPos < -80 || x + scrollPos > width + 80)
	{
		return;
	}
	var y = WEST_FLOOR - h;
	noStroke();
	fill(c[0], c[1], c[2]);
	rect(x, y, w, h + 2);
	fill(c[0] - 18, c[1] - 14, c[2] - 12);
	for(var i=18; i<h; i+=22) // wooden boards
	{
		rect(x, y + i, w, 3);
	}
	fill(c[0] + 34, c[1] + 30, c[2] + 24); // the top
	rect(x - 10, y - 10, w + 20, 16, 3);
	if(kind == 1)
	{
		rect(x + w*0.25, y - 44, w*0.5, 38, 4);
	}
	fill(82,48,42); // the sign
	rect(x + w/2 - 74, y + 18, 148, 40, 5);
	fill(255,226,150);
	push();
	textAlign(CENTER);
	textFont("Georgia");
	textStyle(BOLD);
	textSize(24);
	text(words, x + w/2, y + 47);
	pop();
	for(var i=0; i<2; i++) // windows, warm light inside
	{
		var wx = x + (i == 0 ? 28 : w - 82);
		fill(82,48,42);
		rect(wx - 5, y + h - 152, 64, 76, 3);
		fill(255,214,120);
		rect(wx, y + h - 147, 54, 66);
		fill(82,48,42);
		rect(wx + 25, y + h - 147, 4, 66);
		rect(wx, y + h - 117, 54, 4);
	}
	fill(66,38,38);
	rect(x + w/2 - 30, y + h - 112, 60, 114);
	if(kind == 1) // the swinging doors of the saloon
	{
		fill(214,140,80);
		var swing = 4*sin(frameCount*0.05);
		quad(x + w/2 - 30, y + h - 90, x + w/2 - 2 + swing, y + h - 84, x + w/2 - 2 + swing, y + h - 34, x + w/2 - 30, y + h - 28);
		quad(x + w/2 + 30, y + h - 90, x + w/2 + 2 + swing, y + h - 84, x + w/2 + 2 + swing, y + h - 34, x + w/2 + 30, y + h - 28);
	}
	else if(kind == 2) // the bank was robbed
	{
		fill(40,24,30);
		ellipse(x + w/2, y + h - 54, 92, 104);
		fill(140,130,136);
		triangle(x + w/2 - 60, y + h, x + w/2 - 20, y + h, x + w/2 - 44, y + h - 22);
		triangle(x + w/2 + 14, y + h, x + w/2 + 62, y + h, x + w/2 + 40, y + h - 18);
	}
	else
	{
		fill(116,70,52);
		rect(x + w/2 - 25, y + h - 106, 50, 108);
		fill(255,214,120);
		ellipse(x + w/2 + 16, y + h - 50, 7, 7);
	}
	fill(c[0] - 40, c[1] - 30, c[2] - 26); // a little roof above the walkway
	quad(x - 12, y + h - 164, x + w + 12, y + h - 164, x + w + 26, y + h - 150, x - 26, y + h - 150);
}

function drawCanyonCables() // rings to swing from
{
	var cables = [[1700, 2180], [2610, 3000], [3180, 3780]];
	for(var i=0; i<cables.length; i++)
	{
		var a = cables[i][0];
		var b = cables[i][1];
		if(b + scrollPos < -60 || a + scrollPos > width + 60)
		{
			continue;
		}
		noStroke();
		fill(112,68,50);
		rect(a - 7, 640, 14, 362, 3);
		rect(b - 7, 640, 14, 362, 3);
		stroke(74,48,46);
		strokeWeight(4);
		noFill();
		bezier(a, 648, a + (b - a)*0.3, 690, a + (b - a)*0.7, 690, b, 648);
		strokeWeight(1);
	}
	for(var i=0; i<west.hooks.length; i++)
	{
		var h = west.hooks[i];
		if(!isInView(h.x, 60))
		{
			continue;
		}
		var isNear = westProgress.hasLasso && west.rope.state != 'swing' && dist(h.x, h.y, west.x, west.y - 48) < ROPE_LENGTH;
		stroke(74,48,46);
		strokeWeight(4);
		line(h.x, h.y - (i < 4 ? 38 : 30), h.x, h.y - 14);
		noFill();
		stroke(isNear ? color(255,240,140) : color(226,186,80));
		strokeWeight(isNear ? 8 + sin(frameCount*0.2) : 6);
		ellipse(h.x, h.y, 30, 30);
		strokeWeight(1);
		noStroke();
		if(isNear)
		{
			drawGlow(h.x, h.y, 60, 255, 236, 140, 0.6);
		}
	}
}

function drawRailObstacles()
{
	for(var i=0; i<west.tracks.length; i++)
	{
		var o = west.tracks[i];
		if(!isInView(o.x, 140))
		{
			continue;
		}
		noStroke();
		if(o.kind == 'gap')
		{
			fill(72,34,40);
			rect(o.x - 72, WEST_FLOOR - 16, 144, 220);
			fill(128,64,46);
			rect(o.x - 82, WEST_FLOOR + 14, 12, 190);
			rect(o.x + 70, WEST_FLOOR + 14, 12, 190);
			fill(104,66,46);
			quad(o.x - 84, WEST_FLOOR - 12, o.x - 44, WEST_FLOOR + 6, o.x - 48, WEST_FLOOR + 14, o.x - 84, WEST_FLOOR - 2);
			quad(o.x + 84, WEST_FLOOR - 12, o.x + 44, WEST_FLOOR + 6, o.x + 48, WEST_FLOOR + 14, o.x + 84, WEST_FLOOR - 2);
		}
		else if(!o.isHit)
		{
			if(o.kind == 'cactus')
			{
				drawCactus(o.x, WEST_FLOOR, 0.62);
				drawCactus(o.x + 28, WEST_FLOOR + 2, 0.45);
			}
			else
			{
				fill(142,96,84);
				quad(o.x - 42, WEST_FLOOR + 2, o.x + 42, WEST_FLOOR + 2, o.x + 24, WEST_FLOOR - 50, o.x - 22, WEST_FLOOR - 44);
				fill(176,126,106);
				quad(o.x - 32, WEST_FLOOR - 4, o.x + 6, WEST_FLOOR - 4, o.x + 14, WEST_FLOOR - 44, o.x - 18, WEST_FLOOR - 40);
			}
		}
	}
}

// ------------------------------
// The train and the station
// ------------------------------
function drawWestWheel(x, size)
{
	noStroke();
	fill(48,40,52);
	ellipse(x, WEST_FLOOR - 12 - size/2, size, size);
	fill(196,72,58);
	ellipse(x, WEST_FLOOR - 12 - size/2, size*0.72, size*0.72);
	push();
	translate(x, WEST_FLOOR - 12 - size/2);
	rotate(west.ride*2/size);
	fill(48,40,52);
	for(var i=0; i<3; i++)
	{
		rotate(PI/3);
		rect(-size*0.36, -2.5, size*0.72, 5);
	}
	pop();
	fill(226,186,80);
	ellipse(x, WEST_FLOOR - 12 - size/2, size*0.2, size*0.2);
}

function drawWestTrain()
{
	if(-scrollPos + width < TRAIN_LEFT - 60)
	{
		return;
	}
	var shake = west.speed > 1 ? sin(frameCount*0.7)*0.8 : 0;
	for(var i=0; i<west.cars.length; i++)
	{
		var c = west.cars[i];
		if(c.x + c.w + scrollPos < -160 || c.x + scrollPos > width + 160)
		{
			continue;
		}
		noStroke();
		fill(60,50,62); // between the cars
		rect(c.x + c.w - 10, 948, 140, 9);
		drawWestCar(c, shake);
		for(var j=0; j<4; j++)
		{
			drawWestWheel([c.x + 62, c.x + 116, c.x + c.w - 116, c.x + c.w - 62][j], 48);
		}
	}
	drawWestEngine();
}

function drawWestCar(c, shake)
{
	var x = c.x;
	var w = c.w;
	push();
	translate(0, shake);
	fill(52,42,56);
	rect(x + 6, 938, w - 12, 20, 4);
	if(c.kind == 'flat')
	{
		fill(138,88,58);
		rect(x, 920, w, 22, 3);
		fill(108,66,48);
		for(var i=20; i<w; i+=40)
		{
			rect(x + i, 920, 3, 22);
		}
		pop();
		for(var i=0; i<west.solids.length; i++)
		{
			var s = west.solids[i];
			if(s.isCrate)
			{
				fill(170,112,68);
				rect(s.x, s.y, s.w, s.h, 3);
				fill(206,148,92);
				rect(s.x + 5, s.y + 5, s.w - 10, 9);
				rect(s.x + 5, s.y + s.h - 14, s.w - 10, 9);
				rect(s.x + 5, s.y + 5, 9, s.h - 10);
				rect(s.x + s.w - 14, s.y + 5, 9, s.h - 10);
				stroke(140,88,54);
				strokeWeight(5);
				line(s.x + 16, s.y + s.h - 16, s.x + s.w - 16, s.y + 16);
				strokeWeight(1);
				noStroke();
			}
		}
		return;
	}
	if(c.kind == 'tank')
	{
		fill(88,112,132);
		rect(x + 4, ROOF, w - 8, 140, 46);
		fill(122,150,170);
		rect(x + 20, ROOF + 12, w - 40, 26, 13);
		fill(64,84,102);
		for(var i=70; i<w - 40; i+=130)
		{
			rect(x + i, ROOF, 10, 140);
		}
		fill(230,240,246);
		push();
		textAlign(CENTER);
		textFont("Georgia");
		textStyle(BOLD);
		textSize(34);
		text("WATER", x + w/2 + 10, ROOF + 90);
		pop();
		fill(104,130,150);
		rect(x, ROOF, w, 9, 4);
		pop();
		return;
	}
	var colours = {caboose:[178,52,48], passenger:[60,112,92], bank:[92,84,104], boss:[104,48,58]};
	var k = colours[c.kind];
	if(c.kind == 'passenger' && x > 11500)
	{
		k = [70,92,140];
	}
	fill(k[0], k[1], k[2]);
	rect(x, ROOF + 8, w, 134, 5);
	fill(k[0] + 26, k[1] + 26, k[2] + 26);
	rect(x + 6, ROOF + 20, w - 12, 8);
	rect(x + 6, ROOF + 122, w - 12, 8);
	fill(226,186,80);
	rect(x, ROOF + 112, w, 4);
	if(c.kind == 'bank') // steel with rivets
	{
		fill(130,122,144);
		for(var i=16; i<w; i+=34)
		{
			ellipse(x + i, ROOF + 38, 6, 6);
			ellipse(x + i, ROOF + 104, 6, 6);
		}
		fill(226,186,80);
		push();
		textAlign(CENTER);
		textFont("Georgia");
		textStyle(BOLD);
		textSize(38);
		text("$  GOLD  $", x + w/2, ROOF + 86);
		pop();
	}
	else if(c.kind == 'boss')
	{
		drawSkullSign(x + 210, ROOF + 70);
		drawSkullSign(x + 450, ROOF + 70);
		drawSkullSign(x + 690, ROOF + 70);
	}
	else
	{
		for(var i=36; i<w - 60; i+=88) // windows with little people
		{
			fill(226,186,80);
			rect(x + i - 4, ROOF + 38, 58, 62, 6);
			fill(255,226,150);
			rect(x + i, ROOF + 42, 50, 54, 4);
			if(floor(i/88) % 3 == 1)
			{
				fill(120,70,60);
				ellipse(x + i + 25, ROOF + 74, 22, 24);
				rect(x + i + 10, ROOF + 84, 30, 12, 5);
				rect(x + i + 9, ROOF + 62, 32, 5, 2);
				rect(x + i + 16, ROOF + 52, 18, 12, 3);
			}
			fill(k[0], k[1], k[2]);
			rect(x + i + 23, ROOF + 42, 4, 54);
		}
	}
	fill(70,56,66); // the roof
	rect(x - 8, ROOF, w + 16, 13, 5);
	fill(110,92,102);
	rect(x - 8, ROOF, w + 16, 4, 2);
	if(c.kind == 'caboose')
	{
		fill(70,56,66);
		rect(x - 40, 936, 50, 8);
		rect(x - 38, 880, 5, 58);
		rect(x - 38, 878, 40, 5);
		fill(255,70,60);
		ellipse(x - 10, ROOF + 28, 15, 15);
		drawGlow(x - 10, ROOF + 28, 40, 255, 90, 70, 0.6);
	}
	pop();
	if(c.kind == 'bank') // the gate and the arm with the ring
	{
		fill(98,60,52);
		rect(x + 8, 540, 12, 262);
		rect(13540, 530, x - 13540 + 30, 11, 3);
		var up = west.gate.open*300;
		for(var i=0; i<4; i++)
		{
			fill(84,78,98);
			rect(west.gate.x + i*9, west.gate.y, 5, west.gate.h - up);
		}
		fill(226,186,80);
		rect(west.gate.x - 6, west.gate.y - 8, 44, 12, 3);
		if(west.gate.open < 0.1)
		{
			rect(west.gate.x - 3, ROOF - 90, 38, 32, 5);
			fill(60,40,40);
			ellipse(west.gate.x + 16, ROOF - 76, 9, 9);
			rect(west.gate.x + 14, ROOF - 76, 4, 12);
		}
	}
}

function drawSkullSign(x, y)
{
	fill(40,24,32);
	ellipse(x, y, 74, 74);
	fill(240,226,200);
	ellipse(x, y - 5, 40, 38);
	rect(x - 11, y + 7, 22, 15, 3);
	fill(40,24,32);
	ellipse(x - 9, y - 4, 11, 12);
	ellipse(x + 9, y - 4, 11, 12);
	rect(x - 4, y + 14, 2, 8);
	rect(x + 3, y + 14, 2, 8);
}

function drawWestEngine()
{
	if(!isInView(15740, 900))
	{
		return;
	}
	noStroke();
	fill(52,42,56);
	rect(15440, 930, 600, 28, 4);
	fill(44,46,64); // the boiler
	rect(15590, 810, 420, 124, 30);
	fill(76,80,104);
	rect(15610, 824, 370, 20, 10);
	fill(226,186,80);
	for(var i=0; i<4; i++)
	{
		rect(15660 + i*90, 810, 9, 124);
	}
	rect(15690, 782, 44, 30, 12); // the bell
	fill(44,46,64); // the chimney
	quad(15900, 812, 15950, 812, 15962, 700, 15888, 700);
	fill(226,186,80);
	rect(15878, 690, 94, 16, 5);
	fill(178,52,48); // the cab
	rect(15440, 772, 170, 166, 4);
	fill(255,226,150);
	rect(15474, 804, 96, 62, 6);
	fill(110,36,40);
	rect(15430, 760, 190, 15, 5);
	fill(255,240,170); // the lamp
	ellipse(16014, 846, 34, 34);
	if(!westProgress.braked || west.rest > 0)
	{
		drawGlow(16020, 846, 130, 255, 236, 160, 0.6);
	}
	fill(178,52,48); // the cow catcher
	quad(16000, 930, 16034, 930, 16080, 988, 16000, 988);
	for(var i=0; i<4; i++)
	{
		drawWestWheel(15520 + i*122, i < 1 ? 58 : 76);
	}
	stroke(170,170,186);
	strokeWeight(8);
	var turn = west.ride*0.026;
	line(15642 + 20*cos(turn), 950 + 20*sin(turn), 15886 + 20*cos(turn), 950 + 20*sin(turn));
	strokeWeight(1);
	noStroke();
	for(var i=0; i<12; i++) // smoke blows back over the train
	{
		var t = (frameCount*1.1 + i*17) % 204;
		var speed = west.speed > 1 ? 4.4 : 0.6;
		fill(236,226,226, 170 - t*0.83);
		ellipse(15925 - t*speed, 684 - t*0.7, 34 + t*0.55, 30 + t*0.45);
	}
	if(westProgress.kingBeaten) // the brake
	{
		push();
		translate(15390, ROOF);
		fill(80,66,78);
		rect(-20, -14, 40, 15, 4);
		stroke(196,188,206);
		strokeWeight(7);
		var angle = westProgress.braked ? 0.8 : -0.7;
		line(0, -12, 46*sin(angle), -12 - 46*cos(angle));
		strokeWeight(1);
		noStroke();
		fill(230,60,60);
		ellipse(46*sin(angle), -12 - 46*cos(angle), 20, 20);
		pop();
		if(!westProgress.braked)
		{
			drawGlow(15390, ROOF - 40, 80, 255, 220, 130, 0.5);
		}
	}
}

function drawStation()
{
	if(!westProgress.braked)
	{
		return;
	}
	var x = STATION_X + west.rest;
	if(x + scrollPos > width + 100)
	{
		return;
	}
	noStroke();
	fill(150,96,64);
	rect(x, STATION_Y, 1500, 102);
	fill(196,136,88);
	rect(x - 6, STATION_Y, 1512, 15, 3);
	fill(120,74,54);
	for(var i=30; i<1500; i+=60)
	{
		rect(x + i, STATION_Y + 15, 6, 87);
	}
	fill(206,120,82); // the station house
	rect(x + 560, STATION_Y - 200, 380, 200);
	fill(120,56,52);
	quad(x + 520, STATION_Y - 194, x + 980, STATION_Y - 194, x + 930, STATION_Y - 264, x + 570, STATION_Y - 264);
	fill(255,226,150);
	rect(x + 596, STATION_Y - 130, 70, 70, 4);
	rect(x + 830, STATION_Y - 130, 70, 70, 4);
	fill(98,56,48);
	rect(x + 715, STATION_Y - 124, 68, 124, 4);
	fill(255,246,220);
	rect(x + 606, STATION_Y - 184, 286, 40, 5);
	fill(98,40,44);
	push();
	textAlign(CENTER);
	textFont("Georgia");
	textStyle(BOLD);
	textSize(23);
	text("SUNSET STATION", x + 749, STATION_Y - 156);
	pop();
	for(var i=0; i<9; i++) // little flags to celebrate
	{
		var fx = x + 60 + i*56;
		fill([255,214,90,120][i%4], [96,190,200,220][i%4], [96,90,240,140][i%4]);
		triangle(fx, STATION_Y - 268 + 13*sin(i*0.7), fx + 28, STATION_Y - 268 + 13*sin(i*0.7), fx + 14, STATION_Y - 236 + 13*sin(i*0.7) + 3*sin(frameCount*0.1 + i));
	}
	drawTownPerson(x + 510, STATION_Y, [90,120,200], true);
	drawTownPerson(x + 1000, STATION_Y, [200,110,160], true);
}

function drawTownPerson(x, y, c, isHappy)
{
	var hop = isHappy ? abs(sin(frameCount*0.12 + x))*12 : 0;
	push();
	translate(x, y - hop);
	noStroke();
	fill(70,54,60);
	rect(-9, -22, 7, 22);
	rect(2, -22, 7, 22);
	fill(c[0], c[1], c[2]);
	rect(-12, -52, 24, 32, 4);
	fill(240,196,156);
	ellipse(0, -63, 25, 25);
	if(isHappy)
	{
		rect(-19, -76, 7, 28, 4);
		rect(12, -76, 7, 28, 4);
	}
	else
	{
		rect(-18, -50, 7, 25, 4);
		rect(11, -50, 7, 25, 4);
		fill(255,214,80); // the star of the sheriff
		ellipse(5, -42, 9, 9);
		fill(150,140,140);
		rect(-9, -60, 18, 5, 3);
	}
	fill(60,40,46);
	ellipse(-4, -65, 3, 4);
	ellipse(5, -65, 3, 4);
	drawHat(0, -72, 1, [120,78,54]);
	pop();
}

function drawHat(x, y, size, c)
{
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(x, y, 42*size, 10*size);
	rect(x - 11*size, y - 17*size, 22*size, 17*size, 6*size);
	fill(c[0] - 40, c[1] - 34, c[2] - 28);
	rect(x - 11*size, y - 6*size, 22*size, 4*size);
}

function drawBridges(inFront)
{
	for(var i=0; i<west.bridges.length; i++)
	{
		var b = west.bridges[i];
		if(!isInView(b.x, 200))
		{
			continue;
		}
		noStroke();
		if(!inFront) // the wall behind the train
		{
			fill(112,58,52);
			rect(b.x - 64, 400, 128, 602);
		}
		else // the low arch in front of it
		{
			fill(156,88,70);
			rect(b.x - 74, 380, 148, ROOF - 52 - 380, 4);
			fill(184,112,86);
			for(var y=390; y<ROOF - 70; y+=34)
			{
				rect(b.x - 68 + (floor(y/34) % 2)*30, y, 52, 27, 3);
				rect(b.x + (floor(y/34) % 2)*12, y, 52, 27, 3);
			}
			for(var j=0; j<6; j++)
			{
				fill(j % 2 ? color(40,34,44) : color(255,206,70));
				rect(b.x - 74 + j*24.6, ROOF - 66, 25, 15);
			}
		}
	}
}

// ------------------------------
// People, animals and other things
// ------------------------------
function drawWestThings()
{
	if(isInView(420, 200))
	{
		drawTownPerson(410, WEST_FLOOR, [70,90,150], false);
		if(!westProgress.hasLasso)
		{
			noStroke();
			fill(150,96,64);
			rect(480, WEST_FLOOR - 40, 40, 42, 6);
			fill(110,68,50);
			rect(478, WEST_FLOOR - 32, 44, 5);
			rect(478, WEST_FLOOR - 13, 44, 5);
			drawGlow(500, WEST_FLOOR - 56, 60, 255, 236, 150, 0.7);
			drawRopeRoll(500, WEST_FLOOR - 58 + 3*sin(frameCount*0.06), 1.4);
			drawHat(500, WEST_FLOOR - 92 + 3*sin(frameCount*0.06), 0.9, [168,104,60]);
		}
	}
	for(var i=0; i<west.checkpoints.length; i++) // a lantern on a post
	{
		var c = west.checkpoints[i];
		var y = c > TRAIN_LEFT ? ROOF : WEST_FLOOR;
		var x = c + 44;
		if(!isInView(x, 100))
		{
			continue;
		}
		var isOn = checkpoint.isReached && checkpoint.x_pos >= c;
		noStroke();
		fill(110,70,52);
		rect(x - 4, y - 74, 8, 76, 2);
		rect(x - 4, y - 74, 24, 6, 2);
		if(isOn)
		{
			drawGlow(x + 16, y - 52, 80, 255, 220, 120, 0.8);
		}
		fill(isOn ? color(255,232,130) : color(110,96,104));
		rect(x + 8, y - 66, 17, 25, 5);
		fill(60,46,54);
		rect(x + 6, y - 69, 21, 5, 2);
		rect(x + 6, y - 42, 21, 5, 2);
	}
	if(!west.hasClock && west.rest <= 0 && isInView(16425, 60)) // the strange watch
	{
		noStroke();
		drawGlow(16425, STATION_Y - 42, 60, 160, 230, 255, 0.8);
		fill(226,186,90);
		ellipse(16425, STATION_Y - 42, 36, 36);
		fill(250,250,255);
		ellipse(16425, STATION_Y - 42, 27, 27);
		stroke(60,50,90);
		strokeWeight(3);
		line(16425, STATION_Y - 42, 16425 + 10*cos(-frameCount*0.1), STATION_Y - 42 + 10*sin(-frameCount*0.1));
		strokeWeight(1);
		noStroke();
	}
	for(var i=0; i<west.beans.length; i++) // a hot pan of beans gives energy
	{
		var b = west.beans[i];
		if(b.isEaten || !isInView(b.x, 60))
		{
			continue;
		}
		noStroke();
		fill(60,56,70);
		rect(b.x - 19, b.y - 20, 38, 20, 6);
		rect(b.x + 16, b.y - 17, 22, 5, 2);
		fill(190,90,50);
		ellipse(b.x, b.y - 20, 36, 11);
		fill(230,130,70);
		ellipse(b.x - 7, b.y - 21, 9, 5);
		ellipse(b.x + 7, b.y - 20, 9, 5);
		fill(255,255,255,120);
		ellipse(b.x + 4*sin(frameCount*0.08), b.y - 34 - (frameCount % 40)*0.4, 7, 10);
	}
	if(!west.horse.isRiding && west.horse.x == HORSE_START && isInView(HORSE_START, 160))
	{
		drawHorse(HORSE_START, WEST_FLOOR, [150,92,60], 0);
		noStroke();
		fill(110,70,52); // tied to a fence
		rect(HORSE_START + 74, WEST_FLOOR - 52, 8, 54);
		rect(HORSE_START + 134, WEST_FLOOR - 52, 8, 54);
		rect(HORSE_START + 66, WEST_FLOOR - 48, 84, 7);
	}
}

function drawRopeRoll(x, y, size)
{
	noFill();
	stroke(214,168,96);
	strokeWeight(4*size);
	ellipse(x, y, 24*size, 26*size);
	stroke(178,130,70);
	strokeWeight(2*size);
	ellipse(x + 1, y + 1, 17*size, 19*size);
	strokeWeight(1);
	noStroke();
}

function drawHorse(x, y, c, run) // run is 0 when it stands still
{
	push();
	translate(x, y);
	noStroke();
	var gallop = run*0.42;
	fill(c[0] - 34, c[1] - 26, c[2] - 20);
	for(var i=0; i<4; i++) // legs
	{
		var swing = run ? 0.75*sin(gallop + [0, 0.9, 3.1, 4][i]) : 0;
		push();
		translate([-34, -24, 26, 36][i], -42);
		rotate(swing);
		rect(-5, -4, 10, 27, 4);
		translate(0, 21);
		rotate(run ? -swing*0.6 + 0.2 : 0);
		rect(-4, -2, 8, 22, 3);
		fill(50,38,42);
		rect(-5, 16, 11, 7, 2);
		fill(c[0] - 34, c[1] - 26, c[2] - 20);
		pop();
	}
	var bob = run ? 3*sin(gallop*2) : sin(frameCount*0.05);
	translate(0, bob);
	stroke(70,44,40); // the tail
	strokeWeight(9);
	noFill();
	bezier(-48, -66, -70, -72, -76, -46, -84 - (run ? 12 : -8), run ? -54 : -24);
	strokeWeight(1);
	noStroke();
	fill(c[0], c[1], c[2]);
	ellipse(0, -58, 106, 44);
	quad(28, -72, 50, -46, 74, -92, 54, -104); // neck
	push();
	translate(68, -98);
	rotate(0.35);
	ellipse(8, 0, 44, 23); // head
	fill(c[0] - 34, c[1] - 26, c[2] - 20);
	ellipse(25, 2, 17, 18);
	triangle(-10, -8, 0, -10, -8, -24);
	fill(30,20,26);
	ellipse(6, -4, 5, 6);
	ellipse(29, 0, 3, 4);
	pop();
	fill(70,44,40); // mane
	for(var i=0; i<5; i++)
	{
		ellipse(60 - i*7, -104 + i*8, 14, 17);
	}
	fill(178,52,48); // blanket and saddle
	rect(-24, -82, 40, 26, 6);
	fill(98,58,44);
	arc(-4, -78, 46, 22, PI, TWO_PI);
	pop();
}

function drawBandit(b)
{
	if(b.kind == 'hatch')
	{
		noStroke();
		fill(50,40,50);
		rect(b.x - 30, b.y - 7, 60, 9, 3);
		if(b.tied == 0 && !isHatchOpen(b))
		{
			fill(90,74,84);
			rect(b.x - 27, b.y - 12, 54, 7, 3);
			return;
		}
	}
	push();
	translate(b.x, b.y);
	noStroke();
	var hide = b.kind == 'hatch' && b.tied == 0 ? 24 : 0;
	var sits = b.tied > 0 && !b.follows;
	if(sits) // sits on the roof, wrapped in rope
	{
		translate(0, 14);
	}
	scale(b.facing, 1);
	var coat = b.kind == 'bag' ? [54,48,66] : (b.kind == 'hatch' ? [150,60,50] : [86,104,72]);
	var step = b.aim > 0 || sits || hide || b.stands ? 0 : 5*sin(b.time*0.2);
	fill(60,46,56);
	if(sits)
	{
		rect(-2, -22, 26, 8, 3);
		rect(18, -22, 8, 12, 3);
	}
	else if(!hide)
	{
		quad(-9, -24, -2, -24, -3 + step, 0, -10 + step, 0);
		quad(2, -24, 9, -24, 10 - step, 0, 3 - step, 0);
	}
	translate(0, hide);
	fill(coat[0], coat[1], coat[2]); // poncho
	quad(-12, -54, 12, -54, 19, -20, -19, -20);
	fill(coat[0] + 60, coat[1] + 50, coat[2] + 30);
	quad(-16, -34, 16, -34, 17, -28, -17, -28);
	fill(232,184,144);
	ellipse(0, -63, 25, 25);
	fill(196,40,48); // bandana over the nose
	quad(-12, -63, 13, -63, 9, -50, -8, -50);
	triangle(-12, -62, -22, -58, -20, -50);
	fill(30,20,26);
	if(sits)
	{
		textSize(13);
		text("x x", -4, -65);
	}
	else
	{
		ellipse(2, -67, 4, 5);
		ellipse(9, -67, 4, 5);
		stroke(30,20,26);
		strokeWeight(2);
		line(-2, -73, 4, -70);
		line(13, -73, 7, -70);
		strokeWeight(1);
		noStroke();
	}
	drawHat(0, -73, 1, b.kind == 'bag' ? [34,30,42] : [92,62,50]);
	if(b.tied > 0)
	{
		fill(224,180,104);
		for(var i=0; i<4; i++)
		{
			rect(-17, -49 + i*7, 34, 4, 2);
		}
	}
	else if(b.isPrisoner) // holds the bars
	{
		fill(232,184,144);
		rect(4, -50, 20, 7, 3);
		rect(4, -40, 20, 7, 3);
	}
	else if(b.kind != 'hatch')
	{
		var isUp = b.aim > 0;
		fill(232,184,144);
		rect(6, isUp ? -52 : -46, isUp ? 20 : 9, 7, 3);
		fill(70,70,84);
		rect(isUp ? 22 : 12, isUp ? -56 : -42, 17, 6, 2);
		rect(isUp ? 22 : 12, isUp ? -54 : -40, 6, 11, 2);
	}
	else
	{
		fill(232,184,144);
		rect(-21, -78, 7, 28, 4);
		rect(14, -78, 7, 28, 4);
	}
	if(b.kind == 'bag' && b.tied == 0 && !b.isPrisoner)
	{
		drawGoldBag(-22, -34, 0.8);
	}
	pop();
	if(b.aim > 0 && b.aim < 48) // a warning before the shot
	{
		drawWarning(b.x, b.y - 108);
	}
}

function drawWarning(x, y)
{
	push();
	textAlign(CENTER);
	textFont("Tahoma");
	textStyle(BOLD);
	textSize(30 + 3*sin(frameCount*0.5));
	stroke(80,10,10);
	strokeWeight(4);
	fill(255,220,70);
	text("!", x, y);
	pop();
}

function drawGoldBag(x, y, size)
{
	noStroke();
	fill(206,160,90);
	ellipse(x, y, 30*size, 30*size);
	quad(x - 8*size, y - 12*size, x + 8*size, y - 12*size, x + 11*size, y - 23*size, x - 11*size, y - 23*size);
	fill(140,90,50);
	rect(x - 8*size, y - 15*size, 16*size, 4*size);
	fill(255,226,90);
	ellipse(x, y + 1*size, 13*size, 13*size);
}

function drawRiders()
{
	for(var i=0; i<west.riders.length; i++)
	{
		var d = west.riders[i];
		if(d.life == 1)
		{
			var x = west.horse.x + d.off;
			drawHorse(x, WEST_FLOOR, [84,66,78], d.time + 9);
			drawBandit({x:x - 4, y:WEST_FLOOR - 50, kind:'walk', facing:-1, tied:0, aim:d.time > 60 && d.time % 62 > 26 && d.time < 230 ? 20 : 0, time:0});
			drawHorseFront(x, [84,66,78]);
		}
		else if(d.life == 2 && d.time < 160)
		{
			drawHorse(west.horse.x + d.off + d.time*9, WEST_FLOOR, [84,66,78], d.time + 9);
			drawBandit({x:d.fall_x, y:WEST_FLOOR - max(0, 50 - d.time*4), kind:'walk', facing:-1, tied:9, aim:0, time:0});
		}
	}
}

function drawHorseFront(x, c) // the side of the horse in front of the leg of the rider
{
	noStroke();
	fill(c[0], c[1], c[2]);
	arc(x, WEST_FLOOR - 58 - (x == west.horse.x ? west.horse.up : 0), 90, 42, 0, PI);
}

function drawVultures()
{
	for(var i=0; i<west.vultures.length; i++)
	{
		var v = west.vultures[i];
		if(v.gone > 0 || !isInView(v.x, 90))
		{
			continue;
		}
		var flap = v.swoop > 40 ? -0.6 : sin(v.time*0.16);
		push();
		translate(v.x, v.y);
		scale(west.x < v.x ? -1 : 1, 1);
		noStroke();
		fill(58,42,54);
		quad(-4, -4, 8, -2, -24, -30*flap - 6, -52, -24*flap);
		quad(-2, -4, 10, 0, 40, -28*flap - 6, 14, -36*flap - 8);
		ellipse(0, 2, 38, 22);
		triangle(-16, 0, -36, 8, -16, 9);
		fill(246,236,226);
		ellipse(16, -4, 14, 14);
		fill(230,130,120);
		ellipse(24, -9, 15, 14);
		fill(255,206,90);
		triangle(29, -11, 29, -5, 41, -4);
		fill(20,14,22);
		ellipse(25, -11, 4, 4);
		pop();
	}
}

// ------------------------------
// The bandit king
// ------------------------------
function drawKing()
{
	var k = west.king;
	if(k.gone > 300 || !isInView(k.x, 400))
	{
		return;
	}
	if(k.gone > 0) // flies away with a parachute
	{
		push();
		translate(k.x - k.gone*1.4, ROOF - 190 - 90*sin(min(PI/2, k.gone*0.03)) + max(0, k.gone - 120)*0.5);
		noStroke();
		fill(255,246,220);
		arc(0, -90, 130, 100, PI, TWO_PI);
		fill(214,70,60);
		arc(0, -90, 44, 100, PI, TWO_PI);
		stroke(80,60,60);
		line(-62, -90, 0, -30);
		line(62, -90, 0, -30);
		noStroke();
		drawKingBody(0, 0);
		pop();
	}
	if(k.gone > 130)
	{
		return;
	}
	push();
	translate(k.x + (k.hurt > 0 || k.gone > 0 ? random(-3, 3) : 0), ROOF);
	if(k.gone > 0) // the robot falls off the train
	{
		translate(0, k.gone*k.gone*0.018);
		rotate(k.gone*0.006);
	}
	var stomp = k.state == 'stomp' && k.time < 42 ? min(1, k.time/22) : 0;
	var walk = k.state == 'walk' ? 4*sin(frameCount*0.15) : 0;
	var metal = k.hurt > 0 && k.hurt % 8 < 4 ? color(255,240,220) : color(146,96,76);
	noStroke();
	fill(70,60,74); // legs
	rect(-52, -66 - stomp*44, 30, 60, 6);
	rect(22, -66, 30, 60, 6);
	fill(48,40,54);
	rect(-66, -18 - stomp*48 + min(0, walk), 54, 20, 7);
	rect(10, -18 + min(0, -walk), 54, 20, 7);
	fill(metal); // the body is a big boiler
	rect(-74, -178, 148, 124, 26);
	fill(188,132,96);
	rect(-62, -168, 124, 15, 7);
	fill(226,186,80);
	for(var i=0; i<6; i++)
	{
		ellipse(-60 + i*24, -66, 7, 7);
		ellipse(-60 + i*24, -144, 7, 7);
	}
	fill(48,30,36); // the oven is its mouth
	rect(-60, -132, 78, 50, 10);
	var hot = k.state == 'steam' ? min(1, k.time/60) : 0.35 + 0.15*sin(frameCount*0.1);
	fill(255, 120 + 110*hot, 50);
	rect(-54, -126, 66, 38, 7);
	fill(48,30,36);
	for(var i=0; i<4; i++)
	{
		rect(-44 + i*17, -128, 6, 42);
	}
	fill(230,240,246); // a gauge
	ellipse(44, -106, 34, 34);
	stroke(200,40,40);
	strokeWeight(3);
	var needle = -2.4 + (5 - k.lives)*0.6 + 0.1*sin(frameCount*0.5);
	line(44, -106, 44 + 12*cos(needle), -106 + 12*sin(needle));
	strokeWeight(1);
	noStroke();
	fill(70,60,74); // the chimney
	rect(44, -214, 18, 40, 3);
	rect(38, -220, 30, 9, 3);
	for(var i=0; i<4; i++)
	{
		var t = (frameCount + i*14) % 56;
		fill(70,60,66, 170 - t*3);
		ellipse(53 + t*0.7, -226 - t*1.3, 14 + t*0.5, 14 + t*0.5);
	}
	var lift = k.state == 'dynamite' && k.time < 28 ? 1 : 0; // the arm
	stroke(110,96,112);
	strokeWeight(16);
	line(-70, -146, -100, lift ? -196 : -104);
	strokeWeight(1);
	noStroke();
	fill(226,186,80);
	ellipse(-70, -146, 27, 27);
	fill(70,60,74);
	arc(-102, lift ? -204 : -92, 42, 42, lift ? -0.6 : 0.6, (lift ? -0.6 : 0.6) + PI*1.4);
	if(lift)
	{
		drawDynamiteStick(-104, -218, 0.4, 100);
	}
	if(k.gone == 0)
	{
		drawKingBody(-6, -174);
	}
	pop();
	if(k.state == 'steam' && gameState == 'playing' && k.gone == 0)
	{
		if(k.time < 60)
		{
			drawWarning(k.x - 110, ROOF - 96);
			fill(255,255,255,140);
			for(var i=0; i<4; i++)
			{
				ellipse(k.x - 80 - ((frameCount*2 + i*13) % 40), ROOF - 78 + 10*sin(i*2), 14, 14);
			}
		}
		else if(k.time < 116)
		{
			for(var i=0; i<26; i++)
			{
				var far = (i*41 + frameCount*17) % 500;
				fill(255,255,255, 210 - far*0.32);
				ellipse(k.x - 72 - far, ROOF - 76 + 13*sin(i*3 + frameCount*0.3), 24 + far*0.055, 22 + far*0.04);
			}
		}
	}
	if(k.state == 'stomp' && k.time < 42 && k.gone == 0)
	{
		drawWarning(k.x - 50, ROOF - 232);
	}
	for(var i=0; i<west.waves.length; i++)
	{
		var w = west.waves[i];
		fill(255,214,120);
		triangle(w.x - 22, ROOF, w.x + 24, ROOF, w.x - 12, ROOF - 42);
		fill(255,250,214);
		triangle(w.x - 13, ROOF, w.x + 12, ROOF, w.x - 8, ROOF - 26);
	}
}

function drawKingBody(x, y) // the king himself, with a crown on his hat
{
	noStroke();
	fill(122,40,86);
	rect(x - 21, y - 36, 42, 40, 9);
	fill(255,214,90);
	rect(x - 3, y - 36, 6, 38);
	fill(236,184,146);
	ellipse(x, y - 50, 37, 35);
	fill(40,26,34); // a big moustache
	ellipse(x - 10, y - 42, 23, 9);
	ellipse(x + 10, y - 42, 23, 9);
	triangle(x - 19, y - 45, x - 28, y - 53, x - 17, y - 39);
	triangle(x + 19, y - 45, x + 28, y - 53, x + 17, y - 39);
	ellipse(x - 7, y - 54, 5, 6);
	ellipse(x + 6, y - 54, 5, 6);
	stroke(40,26,34);
	strokeWeight(3);
	line(x - 14, y - 63, x - 4, y - 59);
	line(x + 13, y - 63, x + 3, y - 59);
	strokeWeight(1);
	drawHat(x, y - 65, 1.5, [44,34,48]);
	fill(255,214,70);
	for(var i=-1; i<=1; i++)
	{
		triangle(x + i*11 - 6, y - 74, x + i*11 + 6, y - 74, x + i*11, y - 88);
	}
}

function drawDynamiteStick(x, y, angle, fuse)
{
	push();
	translate(x, y);
	rotate(angle);
	noStroke();
	fill(fuse < 45 && fuse % 10 < 5 ? color(255,236,190) : color(214,48,44));
	rect(-15, -10, 30, 7, 3);
	rect(-15, -2, 30, 7, 3);
	fill(120,30,34);
	rect(-3, -11, 6, 17);
	stroke(90,70,60);
	strokeWeight(2);
	noFill();
	bezier(15, -4, 21, -4, 20, -13, 26, -13);
	strokeWeight(1);
	noStroke();
	fill(255,230,110);
	ellipse(27, -13, 9 + 3*sin(frameCount*0.9), 9 + 3*cos(frameCount*0.9));
	pop();
}

function drawWestFlyers() // bullets, dynamite, tumbleweeds and explosions
{
	noStroke();
	for(var i=0; i<west.bullets.length; i++)
	{
		var b = west.bullets[i];
		fill(255,240,190,110);
		rect(b.x + (b.vx < 0 ? 0 : -30), b.y - 2, 30, 4, 2);
		fill(255,214,90);
		ellipse(b.x, b.y, 13, 9);
	}
	for(var i=0; i<west.dynamite.length; i++)
	{
		var d = west.dynamite[i];
		drawDynamiteStick(d.x, d.y, d.isThrown || abs(d.vy) > 1 ? frameCount*0.2 : 0, d.fuse);
	}
	for(var i=0; i<west.weeds.length; i++)
	{
		var t = west.weeds[i];
		push();
		translate(t.x, t.y);
		rotate(-t.time*0.13);
		noFill();
		stroke(168,120,66);
		strokeWeight(3);
		for(var j=0; j<5; j++)
		{
			rotate(1.3);
			ellipse(0, 0, 44 - j*3, 16 + j*6);
		}
		strokeWeight(1);
		noStroke();
		pop();
	}
	for(var i=0; i<west.booms.length; i++)
	{
		var b = west.booms[i];
		var t = b.time/32;
		drawGlow(b.x, b.y, 60 + 130*t, 255, 200, 90, 0.9*(1 - t));
		fill(255,120,50, 255*(1 - t));
		for(var j=0; j<9; j++)
		{
			ellipse(b.x + 90*t*cos(j*0.7), b.y + 90*t*sin(j*0.7), 52*(1 - t*0.6), 52*(1 - t*0.6));
		}
		fill(255,240,160, 255*(1 - t));
		ellipse(b.x, b.y, 110*(1 - t), 110*(1 - t));
	}
}

// ------------------------------
// The player and the rope
// ------------------------------
function drawCowboy()
{
	var h = west.horse;
	if(h.isRiding)
	{
		drawHorse(h.x, WEST_FLOOR - h.up, [150,92,60], h.up > 0 ? 4 : h.time + 1);
	}
	else if(h.x > HORSE_END && west.x < HORSE_END + 900 && west.dead == 0) // the horse stays behind
	{
		h.x -= west.speed*0.5;
		h.time += 1;
		drawHorse(h.x, WEST_FLOOR, [150,92,60], h.time);
	}
	push();
	translate(-scrollPos, west.camera_y); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = west.y - west.camera_y;
	var y = gameChar_y;
	if(west.dead > 0)
	{
		push();
		translate(gameChar_x, y);
		rotate(-min(PI/2, west.dead*0.07));
		translate(-gameChar_x, -y);
		drawGameChar();
		pop();
		if(westProgress.hasLasso)
		{
			push(); // the hat rolls away
			translate(gameChar_x - 60 - west.dead*1.2, y - 14 - abs(sin(west.dead*0.12))*26);
			rotate(-west.dead*0.12);
			drawHat(0, 0, 0.9, [168,104,60]);
			pop();
		}
		fill(255,226,110);
		for(var i=0; i<4; i++) // stars
		{
			ellipse(gameChar_x - 60 + 26*cos(west.dead*0.12 + i*1.57), y - 34 + 7*sin(west.dead*0.12 + i*1.57), 8, 8);
		}
	}
	else if(west.safe == 0 || west.safe % 10 >= 4) // blinks after a hit.
	{
		push();
		if(west.isDucking)
		{
			translate(0, y);
			scale(1, 0.58);
			translate(0, -y);
		}
		drawGameChar();
		if(westProgress.hasLasso)
		{
			drawHat(gameChar_x + 2, y - 73, 0.9, [168,104,60]);
			if(west.rope.state == 'idle')
			{
				drawRopeRoll(gameChar_x - west.facing*9, y - 24, 0.6);
			}
		}
		pop();
	}
	gameChar_y = real_y;
	pop();
	if(h.isRiding)
	{
		drawHorseFront(h.x, [150,92,60]);
	}
}

function drawRope()
{
	var r = west.rope;
	if(r.state == 'idle' || west.dead > 0)
	{
		return;
	}
	var hand = getHand();
	var end_x = r.x;
	var end_y = r.y;
	if(r.state == 'swing')
	{
		hand = {x:west.x + 2, y:west.y - 78};
		end_x = r.hook.x;
		end_y = r.hook.y;
	}
	if(r.state == 'hold' && r.held)
	{
		end_x = r.held.x;
		end_y = r.held.y;
	}
	noFill();
	stroke(120,78,44);
	strokeWeight(6);
	line(hand.x, hand.y, end_x, end_y);
	stroke(232,190,116);
	strokeWeight(3);
	line(hand.x, hand.y, end_x, end_y);
	if(r.state == 'out' || r.state == 'back')
	{
		strokeWeight(4);
		ellipse(end_x, end_y, 34, 24);
	}
	strokeWeight(1);
	noStroke();
}

function drawWestPuffs()
{
	noStroke();
	if(west.horse.isRiding && west.horse.up == 0) // dust behind the horse
	{
		for(var i=0; i<6; i++)
		{
			var t = (frameCount*2 + i*13) % 78;
			fill(240,200,140, 150 - t*1.9);
			ellipse(west.horse.x - 50 - t*1.4, WEST_FLOOR - 6 - t*0.25, 14 + t*0.4, 11 + t*0.3);
		}
	}
	for(var i=0; i<west.pops.length; i++)
	{
		var p = west.pops[i];
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 16 - p.time*0.25, 16 - p.time*0.25);
	}
	for(var i=west.hits.length-1; i>=0; i--)
	{
		var h = west.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(h.isGood ? color(10,60,20) : color(60,0,10));
		strokeWeight(3);
		fill(h.isGood ? color(150,255,150) : color(255,120,120));
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			west.hits.splice(i, 1);
		}
	}
}

function drawWestHint(x, y, words) // stays below the coins and the objective.
{
	drawHint(x, max(y, west.camera_y + (west.message > 0 ? 235 : 125)), words);
}

function drawWestHints()
{
	if(gameState != 'playing')
	{
		return;
	}
	var x = west.x;
	var top = west.y - 118;
	var bridge = getNextBridge();
	if(west.dead > 0)
	{
		drawWestHint(x, top, west.why);
		return;
	}
	if(isFlying)
	{
		return;
	}
	if(!westProgress.hasLasso)
	{
		if(x < 560)
		{
			drawWestHint(410, WEST_FLOOR - 118, "Bandits stole our gold! Take my lasso");
		}
	}
	else if(west.rope.state == 'swing')
	{
		if(x < 3700)
		{
			drawWestHint(x, west.rope.hook.y - 40, "Swing, then tap right to leap off");
		}
	}
	else if(west.rope.state == 'hold')
	{
		drawWestHint(x, top - 40, "Throw it back! Use the lasso again");
	}
	else if(bridge < 1000)
	{
		drawWestHint(x, top, bridge < 330 ? "DUCK! Hold Down" : "Low bridge ahead!");
	}
	else if(getOfficeDoor() > 0 && getPrisoners().length > 0)
	{
		drawWestHint(x, top, "Press Up to take " + (getPrisoners().length > 1 ? "them" : "him") + " to the sheriff");
	}
	else if(x < 1590 && x > 420 && getPrisoners().length > 0)
	{
		drawWestHint(x, top, "< The sheriff is this way");
	}
	else if(x > 560 && x < 1100 && west.bandits[0].tied == 0)
	{
		drawWestHint(x, top, "Catch him with your lasso! Duck under his shots");
	}
	else if((x > 1590 && x < 1760) || (x > 2560 && x < 2660))
	{
		drawWestHint(x, top, "Throw your lasso at the ring");
	}
	else if(!westProgress.bags[0] && x > 3730 && x < 4300)
	{
		drawWestHint(x, top, "He has a bag of gold! Catch him");
	}
	else if(west.horse.isRiding && x < 4500)
	{
		drawWestHint(x + 170, WEST_FLOOR - 200, "Catch the train! Jump over everything");
	}
	else if(west.horse.isRiding && (west.riders[0].life == 1 || west.riders[1].life == 1))
	{
		drawWestHint(x + 200, WEST_FLOOR - 230, "Lasso him! Hold Down to duck");
	}
	else if(countBags() < 3 && x > 14270 && x < 14400)
	{
		drawWestHint(x, top, "Locked. Find all 3 bags of gold first");
	}
	else if(isFightingKing() && west.king.lives > 3)
	{
		drawWestHint(x + 60, top, west.dynamite.length > 0 ? "Lasso the dynamite!" : (west.king.state == 'steam' ? "Duck under the steam!" : (west.king.state == 'stomp' ? "Jump over the wave!" : "Watch out for his dynamite")));
	}
	else if(westProgress.kingBeaten && !westProgress.braked && x > BOSS_LEFT)
	{
		drawWestHint(15390, ROOF - 118, "Press Up to pull the brake");
	}
}

function drawWestItems() // coins, energy and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, west.energy, false);
	fill(60,26,34,210);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	text(westProgress.braked ? "Objective complete!" : (countBags() == 3 ? "Objective: stop the train" : "Objective: get the stolen gold back"), 200, 32);
	text(westProgress.braked ? "Go to the flag" : (westProgress.kingBeaten ? "Pull the brake" : (countBags() == 3 ? "Beat the bandit king" : "Bags of gold")), 200, 57);
	for(var i=0; i<3; i++)
	{
		if(westProgress.bags[i])
		{
			drawGoldBag(404 + i*28, 55, 0.7);
		}
		else
		{
			fill(130,96,92);
			ellipse(404 + i*28, 55, 19, 19);
		}
	}
	if(west.x < HORSE_START + 200 && westProgress.hasLasso && !west.horse.isRiding)
	{
		fill(60,26,34,210);
		rect(186, 78, 150, 28, 10);
		fill(255);
		textSize(15);
		text("Arrested: " + countJailed() + " of 4", 200, 97);
	}
	if(isFightingKing())
	{
		fill(60,26,34,220);
		rect(382, 524, 260, 38, 14);
		for(var i=0; i<5; i++)
		{
			drawDynamiteStick(420 + i*46, 546, 0, i < west.king.lives ? 100 : 0);
			if(i >= west.king.lives)
			{
				fill(60,26,34,200);
				rect(398 + i*46, 528, 50, 30);
			}
		}
	}
	if(west.message > 0)
	{
		textAlign(CENTER);
		fill(60,26,34,235);
		rect(width/2 - 300, 150, 600, 54, 14);
		fill(255,230,170);
		textSize(23);
		text(west.words, width/2, 185);
	}
	pop();
}
