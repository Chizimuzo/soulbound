// ------------------------------------------------------------
// LEVEL 8: Robot city
// Street -> rooftops -> flying traffic -> the sky train -> the robot king
// The boots run up walls and kick off them. The hook swings from the pink lights.
// ------------------------------------------------------------
var city;         // everything that moves or changes in level 8.
var cityProgress; // the boots, the towers and the king, kept after losing a life.

var CITY_STREET = 1000;
var HOOK_LENGTH = 420;
var WALL_TIME = 70;       // how many frames the boots can run up a wall
var TRACK_Y = 420;        // the roof of the train, and the floor after it
var TRAIN_FROM = 9320;
var TRAIN_TO = 14910;
var KING_LEFT = 16700;
var KING_RIGHT = 17700;
var KING_HIGH = 250;
var TOWERS = [{x:6230, y:60}, {x:9020, y:-10}, {x:15555, y:100}];
var TOWER_COLOURS = [[255,80,190], [80,230,255], [255,210,80]];

function resetCityProgress()
{
	cityProgress = {hasBoots:false, towers:[false, false, false], kingBeaten:false};
}

function countTowers()
{
	return cityProgress.towers.filter(Boolean).length;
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
	flagpole = {isReached:false, x_pos:18330};
	outOfReach = {isReached:false, x_pos:-300};
	
	city = {
		x:90, y:CITY_STREET, vx:0, vy:0, facing:1,
		isGrounded:true, isDucking:false, slide:0, flung:0, lock:0, ledge:-1,
		wall:0, wallWait:0, wallDir:0, boots:WALL_TIME, isClimbing:false,
		camera_y:568, energy:100, safe:60,
		dead:0, why:"",
		wasUp:true, wasSpace:true, wasDown:true,
		message:0, words:"",
		clock:0, pops:[], hits:[], bolts:[], waves:[],
		hook:{state:'idle', x:0, y:0, vx:0, vy:0, wait:0, goal:null, thing:null, angle:0, turn:0, len:0},
		checkpoints:[{x:700, y:CITY_STREET}, {x:2100, y:330}, {x:3760, y:360}, {x:4520, y:300}, {x:5820, y:330}, {x:7370, y:400}, {x:8480, y:380}, {x:9130, y:380}, {x:15060, y:TRACK_Y}, {x:16500, y:TRACK_Y}],
		// neon says which side of the wall has the lights for the boots: -1 is left, 1 is right
		solids:[{x:-500, y:CITY_STREET, w:2700, h:900, isStreet:true},
				{x:1080, y:760, w:360, h:240, neon:[-1]},
				{x:1760, y:420, w:60, h:430, neon:[1], isPole:true},
				{x:1960, y:330, w:600, h:1600, neon:[-1]},
				{x:2760, y:380, w:460, h:1600},
				{x:3700, y:360, w:420, h:1600},
				{x:4120, y:60, w:240, h:1900, neon:[-1], sign:"ROBO"},
				{x:4460, y:300, w:520, h:1600},
				{x:5760, y:330, w:700, h:1600},
				{x:6180, y:60, w:100, h:270, neon:[-1], isPole:true},
				{x:7320, y:400, w:240, h:1600},
				{x:8340, y:380, w:900, h:1600},
				{x:8760, y:20, w:50, h:270, neon:[1], isPole:true},
				{x:8960, y:-10, w:120, h:390, neon:[-1], isPole:true},
				{x:14980, y:TRACK_Y, w:4400, h:1600},
				{x:15500, y:100, w:110, h:320, neon:[-1], isPole:true}],
		cars:[], // the cars of the sky train
		boxes:[{x:11600, y:220, w:120, h:200, neon:[-1], isPole:true},
			   {x:10960, y:60, w:46, h:305, isSign:true}, {x:12660, y:60, w:46, h:305, isSign:true}],
		lanes:[{x:6480, w:800, y:420, speed:2, n:3}, {x:7540, w:810, y:410, speed:-1.6, n:4}],
		hooks:[{x:3460, y:90, len:170}, {x:5210, y:20, len:170}, {x:5530, y:20, len:170}, 
			   // the rings along the sky train, to swing away from the hunter
			   {x:10080, y:140, len:170}, {x:10370, y:140, len:170}, {x:11220, y:140, len:170},
			   {x:11850, y:140, len:170}, {x:12130, y:140, len:170}, {x:12880, y:140, len:170}, {x:13170, y:140, len:170},
			   {x:13460, y:140, len:170}, {x:13750, y:140, len:170}, {x:14040, y:140, len:170}, {x:14330, y:140, len:170}, {x:14620, y:140, len:170},
			   {x:17000, y:-20, len:110}, {x:17400, y:-20, len:110}],
		walkers:[{x:2960, y:380, from:2850, to:3170}, {x:2400, y:330, from:2280, to:2500}, {x:4800, y:300, from:4640, to:4930}, {x:6000, y:330, from:5930, to:6130},
				 {x:10300, y:TRACK_Y, from:10180, to:10560}, {x:13720, y:TRACK_Y, from:13600, to:13880}, {x:16000, y:TRACK_Y, from:15760, to:16120}],
		drones:[{x:4000, y:120, off:0}, {x:4700, y:60, off:2}, {x:7440, y:150, off:1}, {x:8560, y:130, off:3}, {x:15280, y:170, off:2}, {x:15840, y:160, off:0}],
		sparks:[{x:8960, y:110, h:80, off:0}],
		hunter:{x:0, isOn:false, isDone:false, time:0},
		speed:0, track:0, gate:0,
		king:{x:17250, lives:4, time:-90, hurt:0, gone:0, isAwake:false, minis:[]}
	};
	for(var i=0; i<8; i++) // car number 5 is missing, there the hook is needed
	{
		if(i != 5)
		{
			city.cars.push({x:TRAIN_FROM + i*710, y:TRACK_Y, w:620, h:170, isCar:true, fall:0});
		}
	}
	for(var i=0; i<city.walkers.length; i++)
	{
		city.walkers[i].dir = 1;
		city.walkers[i].out = 0;
	}
	for(var i=0; i<city.drones.length; i++)
	{
		city.drones[i].seen = 0;
		city.drones[i].wait = 0;
		city.drones[i].out = 0;
		city.drones[i].turn = 0;
	}
	if(checkpoint.isReached)
	{
		city.x = checkpoint.x_pos;
		for(var i=0; i<city.checkpoints.length; i++)
		{
			if(city.checkpoints[i].x == checkpoint.x_pos)
			{
				city.y = city.checkpoints[i].y;
			}
		}
		city.hunter.isDone = checkpoint.x_pos > TRAIN_TO;
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createCityCoins();
		game_score = startScore;
	}
	city.gate = countTowers() == 3 ? 1 : 0;
	city.king.gone = cityProgress.kingBeaten ? 999 : 0;
	city.camera_y = city.y - 400;
	followRunner(1);
}

function createCityCoins()
{
	var spots = [[240,970], [330,970], [800,970], [900,970], [1050,900], [1050,820], [1180,730], [1330,730], [1600,970], [1890,820], [1890,700], [1890,580], [1890,460],
				 [2200,300], [2660,230], [2860,350], [3120,350], [3330,250], [3460,300], [3600,240], [3880,330], [4090,270], [4090,180], [4240,30], [4600,270], [4900,270],
				 [5100,200], [5210,230], [5370,130], [5530,230], [5670,200], [6150,260], [6150,160], [6350,300], [6700,330], [6900,330], [7100,330], [7440,370],
				 [7750,320], [7950,320], [8150,320], [8640,350], [8885,250], [8885,150], [8885,50], [9190,350],
				 [9600,390], [9900,390], [10240,390], [10420,320], [10600,390], [10830,390], [11180,390], [11570,300], [11660,190], [12000,390], [12200,390], [12530,390], [13000,300], [13170,350], [13340,290],
				 [13800,390], [14150,390], [14500,390], [14700,390], [15200,390], [15470,300], [15470,200], [15700,390], [16100,390],
				 [17900,390], [17980,350], [18060,320], [18140,350], [18220,390]];
	var coins = [];
	var gaps = [10225, 12000, 13025, 13315, 13605, 13895, 14185, 14475]; // in the air between the rings
	for(var i=0; i<gaps.length; i++)
	{
		spots.push([gaps[i], 250]);
	}
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:spots[i][1], size:27, size2:38, isFound:false});
	}
	return coins;
}

// ------------------------------
// One frame of the whole level, called from draw()
// ------------------------------
function playCity()
{
	if(gameState == 'playing')
	{
		city.clock += 1;
		if(city.dead > 0)
		{
			updateCityDeath();
		}
		else
		{
			updateHook();
			moveRunner();
			updateCityWorld();
		}
		followRunner(0);
	}
	drawCityWorld();
	drawCityItems();
	checkPlayerDie(); // draws the lives.
	drawMessages();
}

function isFightingRobotKing()
{
	return level == 8 && city.king.isAwake && !cityProgress.kingBeaten;
}

function isOnSkyTrain()
{
	return city.x > TRAIN_FROM - 20 && city.x < TRAIN_TO + 60;
}

function followRunner(speed)
{
	var c = city;
	var wanted = 512 - c.facing*(isOnSkyTrain() ? -40 : 70);
	var wanted_y = min(c.y - 400, 568);
	if(isOnSkyTrain())
	{
		wanted_y = max(TRACK_Y - 410 + min(0, c.y - 250)*0.6, c.y - 540);
	}
	if(isFightingRobotKing())
	{
		wanted = 512 + c.x - 17200;
		wanted_y = -110;
	}
	gameChar_x += (wanted - gameChar_x)*(speed == 1 ? 1 : 0.07);
	scrollPos = gameChar_x - c.x;
	c.camera_y += (wanted_y - c.camera_y)*(speed == 1 ? 1 : 0.1);
	gameChar_y = min(c.y - c.camera_y, height - 1);
	gameChar_world_x = c.x;
}

// ------------------------------
// The things to stand on and to run up
// ------------------------------
function getCityWalls() // everything solid right now
{
	var walls = city.solids.concat(city.boxes);
	for(var i=0; i<city.cars.length; i++)
	{
		if(city.cars[i].fall == 0)
		{
			walls.push(city.cars[i]);
		}
	}
	if(city.gate < 1) // the light wall in front of the king
	{
		walls.push({x:16360, y:-600, w:30, h:1020 - city.gate*1000, isSign:true});
	}
	for(var i=0; i<2; i++) // the first two towers have a light wall too, because the train never comes back
	{
		if(!cityProgress.towers[i])
		{
			walls.push({x:[6430, 9205][i], y:-600, w:30, h:[930, 980][i], isSign:true});
		}
	}
	if(isFightingRobotKing())
	{
		walls.push({x:KING_LEFT - 60, y:-700, w:60, h:1120, neon:[1], isArena:true});
		walls.push({x:KING_RIGHT, y:-700, w:60, h:1120, neon:[-1], isArena:true});
	}
	return walls;
}

function getSkyCars(clock) // the flying cars, always in the same order
{
	var cars = [];
	for(var i=0; i<city.lanes.length; i++)
	{
		var l = city.lanes[i];
		for(var j=0; j<l.n; j++)
		{
			var part = ((clock*l.speed/l.w + j/l.n) % 1 + 1) % 1;
			var end = max(0, 0.13 - min(part, 1 - part))/0.13; // comes up at the start and dives at the end
			cars.push({x:l.x + part*l.w - 65, y:l.y + end*end*260, w:130, lane:i, number:j});
		}
	}
	return cars;
}

function moveRunner()
{
	var c = city;
	var up = keyIsDown(UP_ARROW);
	var space = keyIsDown(32);
	var down = keyIsDown(DOWN_ARROW);
	var newJump = (up && !c.wasUp) || (space && !c.wasSpace);
	var newUp = up && !c.wasUp;
	var newDown = down && !c.wasDown;
	c.wasUp = up;
	c.wasSpace = space;
	c.wasDown = down;
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var isNewGo = go != 0 && go != c.wasGo;
	c.wasGo = go;
	c.lock = max(0, c.lock - 1);
	c.wallWait = max(0, c.wallWait - 1);
	
	if(isFlying)
	{
		dropHook();
		c.x = constrain(c.x + go*10, -280, 18900);
		c.y = constrain(c.y + ((down ? 1 : 0) - (up ? 1 : 0))*7, -300, c.x > 1960 ? 330 : CITY_STREET);
		c.facing = go != 0 ? go : c.facing;
		c.vx = 0;
		c.vy = 0;
		c.ledge = -1;
		c.isGrounded = false;
		c.isDucking = false;
		c.isClimbing = false;
		isFalling = true;
		return;
	}
	if(c.hook.state == 'swing')
	{
		swingRunner(newJump, go, isNewGo);
		return;
	}
	if(newUp && c.isGrounded && useCitySwitch())
	{
		return;
	}
	var before = getSkyCars(c.clock - 1);
	var cars = getSkyCars(c.clock);
	if(c.ledge >= 0) // moves along with the flying car
	{
		var step = cars[c.ledge].x - before[c.ledge].x;
		if(abs(step) < 30)
		{
			c.x += step;
			c.y = cars[c.ledge].y;
		}
	}
	var walls = getCityWalls();
	var isLow = !hasSpaceAbove(walls);
	if(newDown && c.isGrounded && abs(c.vx) > 3) // running and Down: a slide
	{
		c.slide = 36;
		playSound('swoosh', 0.2);
	}
	c.slide = c.isGrounded ? max(0, c.slide - 1) : 0;
	c.isDucking = c.isGrounded && (down || c.slide > 0 || isLow);
	if(c.lock > 0) // just kicked off a wall
	{
		go = 0;
	}
	if(go != 0)
	{
		c.facing = go;
	}
	if(c.slide > 0)
	{
		c.vx = c.facing*(4 + c.slide*0.06);
	}
	else if(c.flung > 0 && !c.isGrounded)
	{
		c.vx = constrain(c.vx*0.99 + go*(go*c.vx < 0 ? 0.45 : 0.12), -8, 8);
	}
	else
	{
		c.vx += (go*(c.isDucking ? 2.4 : 4.7) - c.vx)*0.3;
	}
	if(newJump && c.isGrounded && !isLow)
	{
		c.vy = -JUMP_SPEED;
		c.isGrounded = false;
		c.ledge = -1;
		c.slide = 0;
		jumpSound.play();
	}
	else if(newJump && !c.isGrounded && c.wallWait > 0 && cityProgress.hasBoots) // kicks off the wall
	{
		c.vx = -c.wall*7;
		c.vy = -10.5;
		c.facing = -c.wall;
		c.lock = 14;
		c.flung = 1;
		c.wallWait = 0;
		addCityDust(c.x + c.wall*12, c.y - 20, [120,240,255]);
		playSound('kick', 0.35);
	}
	if(!up && !space && c.vy < -4 && c.flung == 0 && !c.isClimbing)
	{
		c.vy = -4;
	}
	c.vy = min(c.vy + GRAVITY, 13);
	c.isClimbing = false;
	
	var tall = c.isDucking ? 42 : 72;
	c.x = constrain(c.x + c.vx, -280, 18900);
	if(c.hunter.isDone && checkpoint.x_pos > TRAIN_TO && c.x > TRAIN_FROM)
	{
		c.x = max(c.x, 15000); // no way back, the train is gone
	}
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(c.x + 14 > w.x && c.x - 14 < w.x + w.w && c.y > w.y + 1 && c.y - tall < w.y + w.h)
		{
			if(c.y - w.y < 18 && c.vy >= 0) // helps the player up when the jump was almost far enough
			{
				c.y = w.y;
				continue;
			}
			var side = c.x < w.x + w.w/2 ? 1 : -1; // 1 is a wall on the right
			c.x = side > 0 ? w.x - 14 : w.x + w.w + 14;
			c.vx = 0;
			if(!w.isSign && cityProgress.hasBoots && c.lock == 0)
			{
				touchWall(side, go);
			}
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
				landRunner(w.y);
			}
			else if(c.vy < 0)
			{
				c.y = max(c.y, w.y + w.h + tall);
				c.vy = 0;
			}
		}
	}
	for(var i=0; i<cars.length && !c.isGrounded; i++)
	{
		var g = cars[i];
		if(c.x + 13 > g.x && c.x - 13 < g.x + g.w && c.vy >= 0 && c.y >= g.y && old_y <= g.y + 16)
		{
			landRunner(g.y);
			c.ledge = i;
		}
	}
	isFalling = !c.isGrounded && !c.isClimbing;
	if(c.y > (c.x > 1950 ? CITY_STREET - 60 : CITY_STREET + 200))
	{
		loseInCity("Fell down!");
	}
}

function hasSpaceAbove(walls) // under a low sign the player can not stand up
{
	for(var i=0; i<walls.length; i++)
	{
		var w = walls[i];
		if(city.x + 13 > w.x && city.x - 13 < w.x + w.w && city.y - 2 > w.y && city.y - 72 < w.y + w.h && city.y - 42 >= w.y + w.h)
		{
			return false;
		}
	}
	return true;
}

function touchWall(side, go)
{
	var c = city;
	if(c.wallDir != side) // the other wall: the boots are full again
	{
		c.boots = WALL_TIME;
		c.wallDir = side;
	}
	c.wall = side;
	c.wallWait = 9;
	if(go != side)
	{
		return;
	}
	c.flung = 0;
	if(c.boots > 0) // runs up
	{
		c.boots -= 1;
		c.vy = min(c.vy, -5.2 - GRAVITY);
		c.isClimbing = true;
		if(c.clock % 7 == 0)
		{
			city.pops.push({x:c.x + side*12, y:c.y, vx:-side*0.8, vy:1.2, time:12, colour:[120,240,255]});
		}
	}
	else // slides down slowly
	{
		c.vy = min(c.vy, 1.5);
	}
}

function landRunner(y)
{
	var c = city;
	c.y = y;
	c.vy = 0;
	c.isGrounded = true;
	c.flung = 0;
	c.lock = 0;
	c.boots = WALL_TIME;
	c.wallDir = 0;
	c.wallWait = 0;
}

function useCitySwitch() // the Up key next to a power switch
{
	for(var i=0; i<3; i++)
	{
		if(!cityProgress.towers[i] && abs(city.x - TOWERS[i].x) < 46 && abs(city.y - TOWERS[i].y) < 8)
		{
			cityProgress.towers[i] = true;
			playSound('powerdown', 0.5);
			addCityDust(TOWERS[i].x, TOWERS[i].y - 40, TOWER_COLOURS[i]);
			showCityMessage(countTowers() == 3 ? "All the towers are off! The way to the king is open" : "Tower off! " + (3 - countTowers()) + " more to go");
			return true;
		}
	}
	return false;
}

// ------------------------------
// The hook
// ------------------------------
function getRunnerHand()
{
	return {x:city.x + city.facing*8, y:city.y - (city.isDucking ? 30 : 48)};
}

function getHookGoals() // everything the hook can catch
{
	var goals = [];
	for(var i=0; i<city.hooks.length; i++)
	{
		if(city.hooks[i].x < KING_LEFT || isFightingRobotKing())
		{
			goals.push({kind:'hook', thing:city.hooks[i], x:city.hooks[i].x, y:city.hooks[i].y});
		}
	}
	for(var i=0; i<city.drones.length; i++)
	{
		if(city.drones[i].out == 0)
		{
			goals.push({kind:'drone', thing:city.drones[i], x:city.drones[i].x, y:getDroneY(city.drones[i])});
		}
	}
	for(var i=0; i<city.king.minis.length; i++)
	{
		if(city.king.minis[i].out == 0)
		{
			goals.push({kind:'drone', thing:city.king.minis[i], x:city.king.minis[i].x, y:city.king.minis[i].y - 20});
		}
	}
	return goals;
}

function findHookGoal(angle) // the best thing to catch. Without an angle it looks to the front first.
{
	var hand = getRunnerHand();
	var goals = getHookGoals();
	var best = null;
	var bestScore = 99999;
	for(var i=0; i<goals.length; i++)
	{
		var g = goals[i];
		var away = dist(g.x, g.y, hand.x, hand.y);
		if(away > HOOK_LENGTH)
		{
			continue;
		}
		var score = away;
		if(angle === undefined)
		{
			score += (g.x - city.x)*city.facing < -20 ? 300 : 0;
			score -= g.kind == 'hook' && !city.isGrounded ? 200 : 0;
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

function throwHook(angle) // the S key, the mouse or the Hook stick
{
	var h = city.hook;
	if(!cityProgress.hasBoots || city.dead > 0 || isFlying || h.wait > 0 || h.state != 'idle' || gameState != 'playing')
	{
		return;
	}
	var hand = getRunnerHand();
	var goal = findHookGoal(angle);
	h.goal = goal ? goal.thing : null;
	if(goal)
	{
		angle = atan2(goal.y - hand.y, goal.x - hand.x);
	}
	else if(angle === undefined)
	{
		angle = city.facing > 0 ? -0.7 : PI + 0.7;
	}
	h.state = 'out';
	h.x = hand.x;
	h.y = hand.y;
	h.vx = 38*cos(angle);
	h.vy = 38*sin(angle);
	playSound('hookshot', 0.3);
}

function updateHook()
{
	var c = city;
	var h = c.hook;
	pointAtMouse(gameChar_x, gameChar_y - 45);
	h.wait = max(0, h.wait - 1);
	if(aim.isOn && h.state == 'idle')
	{
		throwHook(atan2(aim.y, aim.x));
	}
	var hand = getRunnerHand();
	if(h.state == 'out')
	{
		var goals = getHookGoals();
		for(var i=0; i<goals.length; i++)
		{
			var g = goals[i];
			if(g.thing == h.goal) // flies after the thing it was thrown at
			{
				var angle = atan2(g.y - h.y, g.x - h.x);
				h.vx = 38*cos(angle);
				h.vy = 38*sin(angle);
			}
		}
		h.x += h.vx;
		h.y += h.vy;
		for(var i=0; i<goals.length && h.state == 'out'; i++)
		{
			if(dist(h.x, h.y, goals[i].x, goals[i].y) < 36)
			{
				catchWithHook(goals[i]);
			}
		}
		if(h.state == 'out' && dist(h.x, h.y, hand.x, hand.y) > HOOK_LENGTH + 40)
		{
			h.state = 'back';
		}
	}
	else if(h.state == 'back')
	{
		var away = dist(h.x, h.y, hand.x, hand.y);
		if(away < 50)
		{
			h.state = 'idle';
			h.wait = 5;
		}
		else
		{
			h.x += (hand.x - h.x)/away*44;
			h.y += (hand.y - h.y)/away*44;
		}
	}
}

function catchWithHook(goal)
{
	var c = city;
	var h = c.hook;
	if(goal.kind == 'drone') // pulls it out of the air
	{
		goal.thing.out = 1;
		h.state = 'back';
		addCityDust(goal.x, goal.y, [255,190,90]);
		playSound('clang', 0.3);
		return;
	}
	h.state = 'swing';
	h.thing = goal.thing;
	h.x = goal.x;
	h.y = goal.y;
	h.len = dist(c.x, c.y - 70, goal.x, goal.y);
	h.angle = atan2(c.x - goal.x, c.y - 70 - goal.y);
	h.turn = constrain((c.vx*cos(h.angle) - c.vy*sin(h.angle))/max(h.len, 60), -0.05, 0.05);
	c.isClimbing = false;
	c.ledge = -1;
	c.lock = 0;
	playSound('twang', 0.25);
}

function swingRunner(newJump, go, isNewGo)
{
	var c = city;
	var h = c.hook;
	c.facing = go != 0 ? go : c.facing;
	if(h.len > h.thing.len) // pulls the player in
	{
		var shorter = max(h.thing.len, h.len - 9);
		h.turn *= h.len/shorter;
		h.len = shorter;
	}
	h.turn += -GRAVITY/h.len*sin(h.angle) + go*0.0009;
	h.turn = constrain(h.turn*0.999, -0.066, 0.066);
	h.angle += h.turn;
	if(abs(h.angle) > 1.4)
	{
		h.angle = constrain(h.angle, -1.4, 1.4);
		h.turn *= -0.3;
	}
	c.x = h.x + h.len*sin(h.angle);
	c.y = h.y + h.len*cos(h.angle) + 70; // the hand is 70 above the feet
	c.vx = h.turn*h.len*cos(h.angle);
	c.vy = -h.turn*h.len*sin(h.angle);
	c.isGrounded = false;
	c.isDucking = false;
	isFalling = true;
	var wantsLeap = !newJump && leapsOff(go, isNewGo, h.angle, h.turn, !isFightingRobotKing());
	if(newJump || wantsLeap || keyIsDown(DOWN_ARROW))
	{
		if(newJump || wantsLeap)
		{
			c.vx = constrain(c.vx*1.15, -8, 8);
			if(wantsLeap)
			{
				c.vx = go*max(abs(c.vx), 5.5);
			}
			if(c.hunter.isOn && c.vx > 3) // a boost to get away from the hunter
			{
				c.vx = 9.5;
				addCityDust(c.x, c.y - 20, [80,240,255]);
			}
			c.vy = min(c.vy, 0) - 6.5;
			jumpSound.play();
		}
		c.flung = 1;
		c.boots = WALL_TIME;
		c.wallDir = 0;
		dropHook();
	}
}

function dropHook()
{
	city.hook.state = 'idle';
	city.hook.wait = 6;
	city.hook.goal = null;
	city.hook.thing = null;
}

// ------------------------------
// The world around the player
// ------------------------------
function updateCityWorld()
{
	var c = city;
	c.safe = max(0, c.safe - 1);
	c.message = max(0, c.message - 1);
	for(var i=0; i<c.checkpoints.length; i++)
	{
		var k = c.checkpoints[i];
		if(c.x >= k.x && c.x < k.x + 500 && (!checkpoint.isReached || checkpoint.x_pos < k.x) && c.isGrounded && c.ledge < 0 && abs(c.y - k.y) < 5)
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
		if(!k.isFound && abs(c.x - k.x_pos) < 34 && k.y_pos > c.y - 96 && k.y_pos < c.y + 30)
		{
			k.isFound = true;
			game_score += 1;
			coinSound.play();
		}
	}
	if(!cityProgress.hasBoots && abs(c.x - 500) < 36 && c.y > 900)
	{
		cityProgress.hasBoots = true;
		showCityMessage("Rocket boots and a hook! Run straight at a wall to run up it");
		levelcompleteSound.play();
	}
	if(countTowers() == 3 && c.gate < 1)
	{
		c.gate = min(1, c.gate + 0.012);
	}
	updateWalkers();
	updateDrones();
	updateBolts();
	updateHunter();
	updateKingRobot();
	for(var i=0; i<c.sparks.length; i++)
	{
		var s = c.sparks[i];
		if(isSparkOn(s) == 2 && c.x > s.x - 24 && c.x < s.x && c.y > s.y && c.y - 72 < s.y + s.h && hurtRunner(15))
		{
			c.vx = -6;
			c.vy = -3;
			c.lock = 14;
			c.flung = 1;
			playSound('laser', 0.3);
		}
	}
	if(c.energy <= 0)
	{
		loseInCity("Out of energy!");
	}
	if(!c.hasSignal && cityProgress.kingBeaten && c.x > 18255) // a small radio, level 9 is next
	{
		c.hasSignal = true;
		showCityMessage("A radio call from the Moon: HELP, ALIENS!");
		playSound('portal', 0.35);
	}
	if(c.x > flagpole.x_pos - 15 && c.dead == 0)
	{
		flagpole.isReached = true;
		c.message = 0;
		dropHook();
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function isSparkOn(s) // 0 is off, 1 is the warning, 2 is on
{
	var u = (city.clock + s.off) % 170;
	return u < 85 ? 0 : (u < 110 ? 1 : 2);
}

function canStomp(x, y, wide) // lands on the head of an enemy
{
	return city.vy > 0 && city.hook.state != 'swing' && abs(city.x - x) < wide && city.y > y - 14 && city.y < y + 20;
}

function updateWalkers()
{
	var c = city;
	for(var i=0; i<c.walkers.length; i++)
	{
		var w = c.walkers[i];
		if(cityProgress.kingBeaten)
		{
			continue;
		}
		if(w.out > 0)
		{
			w.out += 1;
			continue;
		}
		w.x += w.dir*1.3;
		w.dir = w.x > w.to ? -1 : (w.x < w.from ? 1 : w.dir);
		if(canStomp(w.x, w.y - 46, 36) && !isFlying)
		{
			w.out = 1;
			c.vy = -8;
			c.flung = 1;
			addCityDust(w.x, w.y - 20, [255,170,60]);
			playSound('clang', 0.3);
		}
		else if(abs(c.x - w.x) < 32 && c.y > w.y - 38 && c.y - 70 < w.y && hurtRunner(15))
		{
			pushRunner(w.x);
		}
	}
}

function pushRunner(from_x)
{
	city.vx = city.x < from_x ? -6 : 6;
	city.vy = -5;
	city.flung = 1;
	city.lock = 10;
	city.isGrounded = false;
}

function getDroneY(d)
{
	return d.y + 8*sin(city.clock*0.05 + d.off);
}

function updateDrones() // look around with a light, and shoot when they see the player
{
	var c = city;
	for(var i=0; i<c.drones.length; i++)
	{
		var d = c.drones[i];
		var y = getDroneY(d);
		if(d.out > 0)
		{
			d.out += 1;
			continue;
		}
		if(cityProgress.kingBeaten || !isInView(d.x, 100))
		{
			d.seen = 0;
			continue;
		}
		d.wait = max(0, d.wait - 1);
		d.turn = PI/2 + 0.62*sin(c.clock*0.02 + d.off);
		var angle = atan2(c.y - 36 - y, c.x - d.x);
		var isSeen = !isFlying && c.safe == 0 && abs(angle - d.turn) < 0.24 && dist(c.x, c.y - 36, d.x, y) < 370;
		if(isSeen && d.seen == 0)
		{
			playNear('alarm', d.x, 0.25);
		}
		d.seen = isSeen ? d.seen + 1 : max(0, d.seen - 2);
		if(d.seen > 32 && d.wait == 0)
		{
			c.bolts.push({x:d.x, y:y + 12, vx:6.4*cos(angle), vy:6.4*sin(angle), time:0});
			d.wait = 80;
			d.seen = 0;
			playNear('laser', d.x, 0.3);
		}
		if(canStomp(d.x, y - 18, 34) && !isFlying)
		{
			d.out = 1;
			c.vy = -9;
			c.flung = 1;
			playSound('clang', 0.3);
		}
	}
}

function updateBolts()
{
	var c = city;
	for(var i=c.bolts.length-1; i>=0; i--)
	{
		var b = c.bolts[i];
		b.x += b.vx;
		b.y += b.vy;
		b.time += 1;
		if(abs(b.x - c.x) < 20 && b.y > c.y - (c.isDucking ? 44 : 76) && b.y < c.y + 4 && hurtRunner(15))
		{
			b.time = 999;
		}
		if(b.time > 110)
		{
			c.bolts.splice(i, 1);
		}
	}
}

function updateHunter() // the machine that eats the train
{
	var c = city;
	var h = c.hunter;
	var wanted = isOnSkyTrain() && !h.isDone ? 15 : 0;
	c.speed += (wanted - c.speed)*0.02;
	c.track += c.speed;
	for(var i=0; i<c.cars.length; i++)
	{
		if(c.cars[i].fall > 0)
		{
			c.cars[i].fall += 1;
		}
		else if(h.isOn && c.cars[i].x + c.cars[i].w < h.x + 40)
		{
			c.cars[i].fall = 1;
			playSound('boom', 0.35);
		}
	}
	if(isFlying)
	{
		h.isOn = false;
		return;
	}
	if(!h.isOn && !h.isDone && c.x > 9760 && c.x < TRAIN_TO)
	{
		h.isOn = true;
		h.x = c.x - 640;
		h.time = 0;
		showCityMessage("A hunter machine! Swing away on the rings!");
		playSound('roar', 0.5);
	}
	if(h.isOn)
	{
		h.time += 1;
		var away = c.x - h.x;
		h.x += away > 600 ? 6 : (away > 380 ? 4.3 : 3.3);
		if(h.time % 150 == 0)
		{
			playSound('roar', 0.3);
		}
		if(away < 105 && c.dead == 0)
		{
			loseInCity("The hunter got you!");
		}
		if(c.x > 15000 && c.isGrounded)
		{
			h.isOn = false;
			h.isDone = true;
			h.time = 1;
			showCityMessage("The hunter crashed! You made it");
			playSound('boom', 0.6);
			for(var i=0; i<c.cars.length; i++)
			{
				c.cars[i].fall = max(1, c.cars[i].fall);
			}
		}
	}
	else if(h.isDone && h.time > 0)
	{
		h.time += 1;
	}
}

// ------------------------------
// The robot king: he looks just like the robots of level 1, but much bigger
// ------------------------------
function getKingPhase() // what the king does now
{
	var t = city.king.time;
	if(t < 0)
	{
		return 'hurt';
	}
	return t < 70 ? 'walk' : (t < 120 ? 'lift' : (t < 210 ? 'slam' : (t < 300 ? 'warn' : (t < 370 ? 'shock' : 'tired'))));
}

function updateKingRobot()
{
	var c = city;
	var k = c.king;
	if(cityProgress.kingBeaten)
	{
		k.gone += 1;
		return;
	}
	if(isFlying)
	{
		k.isAwake = false;
		return;
	}
	if(!k.isAwake)
	{
		if(c.x > KING_LEFT + 60 && c.x < KING_RIGHT)
		{
			k.isAwake = true;
			k.time = -60;
			showCityMessage("The robot king! Jump on his head when it opens");
			playSound('roar', 0.6);
		}
		return;
	}
	k.time += 1;
	k.hurt = max(0, k.hurt - 1);
	var phase = getKingPhase();
	if(phase == 'walk')
	{
		k.x += constrain(c.x - k.x, -1.4, 1.4);
		k.x = constrain(k.x, 17080, 17320);
	}
	if(k.time == 120 || (k.time == 165 && k.lives <= 2)) // the fists make two waves
	{
		c.waves.push({x:k.x - 70, dir:-1});
		c.waves.push({x:k.x + 70, dir:1});
		playSound('boom', 0.5);
	}
	if(k.time == 215)
	{
		showCityMessage("Get off the floor! Run up a wall");
		playSound('alarm', 0.4);
	}
	if(k.time == 300)
	{
		playSound('laser', 0.5);
	}
	if(phase == 'shock' && c.y > TRACK_Y - 12 && hurtRunner(15))
	{
		c.vy = -9;
		c.flung = 1;
	}
	if(k.time == 370)
	{
		showCityMessage("He is too hot! Jump on his head from a wall or the hook");
		playSound('sizzle', 0.4);
	}
	if(k.time > (k.lives <= 2 ? 620 : 670))
	{
		k.time = 0;
	}
	for(var i=c.waves.length-1; i>=0; i--)
	{
		var w = c.waves[i];
		w.x += w.dir*5;
		if(abs(w.x - c.x) < 22 && c.y > TRACK_Y - 34)
		{
			hurtRunner(15);
		}
		if(w.x < KING_LEFT + 10 || w.x > KING_RIGHT - 10)
		{
			c.waves.splice(i, 1);
		}
	}
	var top = TRACK_Y - KING_HIGH;
	if(canStomp(k.x, top, 84) && phase != 'hurt')
	{
		c.y = top - 4;
		c.vy = -10;
		c.vx = c.x < k.x ? -5 : 5;
		c.flung = 1;
		if(phase == 'tired')
		{
			hitRobotKing();
		}
		else
		{
			playSound('clang', 0.4);
		}
	}
	else if(abs(c.x - k.x) < 92 && c.y > top + 24 && phase != 'hurt' && hurtRunner(15))
	{
		dropHook();
		pushRunner(k.x);
		c.vx *= 1.3;
	}
	else if(abs(c.x - k.x) < 76 && c.y > top + 24 && c.hook.state != 'swing')
	{
		c.x = c.x < k.x ? k.x - 76 : k.x + 76;
	}
	updateMinis();
}

function hitRobotKing()
{
	var c = city;
	var k = c.king;
	k.lives -= 1;
	k.hurt = 60;
	k.time = -80;
	c.safe = max(c.safe, 50);
	c.energy = min(100, c.energy + 20); // the hot chip gives some power back
	playSound('boom', 0.5);
	playSound('bell', 0.4);
	addCityDust(k.x, TRACK_Y - KING_HIGH, [255,230,90]);
	if(k.lives <= 0)
	{
		cityProgress.kingBeaten = true;
		k.gone = 1;
		k.minis = [];
		c.waves = [];
		c.bolts = [];
		showCityMessage("The bad chip is broken. The robots are friends now!");
		levelcompleteSound.play();
		return;
	}
	showCityMessage("Direct hit! " + k.lives + " more");
	for(var i=0; i<(k.lives <= 2 ? 2 : 1); i++) // little helpers fly out
	{
		k.minis.push({x:k.x + (i*2 - 1)*90, y:TRACK_Y - KING_HIGH - 60, out:0, time:0});
	}
}

function updateMinis() // the robots with wings from level 1
{
	var c = city;
	var minis = c.king.minis;
	for(var i=minis.length-1; i>=0; i--)
	{
		var m = minis[i];
		m.time += 1;
		if(m.out > 0)
		{
			m.out += 1;
			if(m.out > 50)
			{
				minis.splice(i, 1);
			}
			continue;
		}
		m.x += constrain((c.x - m.x)*0.02, -1.5, 1.5);
		m.y += constrain((c.y - 20 + 70*sin(m.time*0.05) - m.y)*0.03, -1.7, 1.7);
		m.y = min(m.y, TRACK_Y - 4);
		if(canStomp(m.x, m.y - 44, 34))
		{
			m.out = 1;
			c.vy = -9;
			c.flung = 1;
			playSound('clang', 0.3);
		}
		else if(abs(c.x - m.x) < 28 && abs(c.y - 36 - (m.y - 20)) < 44 && hurtRunner(10))
		{
			pushRunner(m.x);
		}
	}
}

// ------------------------------
// Energy and lives
// ------------------------------
function hurtRunner(amount)
{
	var c = city;
	if(c.safe > 0 || isFlying || c.dead > 0)
	{
		return false;
	}
	c.energy = max(0, c.energy - amount);
	c.safe = 80;
	c.hits.push({x:c.x, y:c.y - 90, time:0, words:"-" + amount});
	playSound('hurt', 0.4);
	return true;
}

function loseInCity(why)
{
	if(city.dead > 0 || isFlying)
	{
		return;
	}
	city.dead = 1;
	city.why = why;
	dropHook();
	fallSound.play();
}

function updateCityDeath()
{
	var c = city;
	c.dead += 1;
	if(c.y > CITY_STREET - 100 && c.x > 1950)
	{
		c.y += 5;
	}
	if(c.dead > 75)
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

function addCityDust(x, y, colour)
{
	for(var i=0; i<9; i++)
	{
		city.pops.push({x:x, y:y, vx:2.6*cos(i*0.7), vy:2.6*sin(i*0.7) - 0.6, time:0, colour:colour});
	}
}

function showCityMessage(words)
{
	city.words = words;
	city.message = 200;
}

// ------------------------------
// Drawing the city
// ------------------------------
function drawCityWorld()
{
	drawCityBack();
	push();
	translate(scrollPos, -city.camera_y);
	drawSkyTrain();
	drawBuildings();
	drawCityThings();
	drawSkyCars();
	drawCityLamps();
	if(!city.hasSignal && cityProgress.kingBeaten && isInView(18270, 60)) // the radio
	{
		var y = TRACK_Y - 40 + 3*sin(frameCount*0.07);
		drawGlow(18270, y, 60, 130, 170, 255, 0.8);
		fill(220,226,244);
		rect(18248, y - 14, 44, 30, 6);
		fill(255,140,40);
		ellipse(18260, y + 1, 16, 16);
		fill(60,66,108);
		rect(18273, y - 6, 14, 5, 2);
		rect(18273, y + 4, 14, 5, 2);
		rect(18286, y - 34, 3, 22);
	}
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound && isInView(collectables[i].x_pos, 40))
		{
			drawCollectable(collectables[i]);
		}
	}
	drawCityRobots();
	drawRobotKing();
	drawHunter();
	drawRunner();
	drawCityPuffs();
	drawCityHints();
	pop();
	drawCityRain();
}

function drawCityBack()
{
	var calm = cityProgress.kingBeaten ? min(1, city.king.gone/120) : 0;
	drawSkyColours('#0b0a2a', calm > 0.5 ? '#6a4aa8' : '#35186b', calm > 0.5 ? '#ff9ab0' : '#a02c8c');
	var lift = (300 - city.camera_y)*0.12;
	drawGlow(760, 170 + lift*0.4, 190, 255, 140, 220, 0.45);
	fill(255,214,240);
	ellipse(760, 170 + lift*0.4, 120, 120); // a big moon
	fill(243,186,226);
	ellipse(735, 150 + lift*0.4, 26, 26);
	ellipse(785, 190 + lift*0.4, 36, 36);
	for(var layer=0; layer<2; layer++)
	{
		var slow = layer == 0 ? 0.05 : 0.16;
		var space = layer == 0 ? 150 : 190;
		for(var i=0; i<8; i++)
		{
			var x = cityFar(i, space, slow, layer == 0 ? 0.1 : 0.35);
			var h = (layer == 0 ? 250 : 170) + (i*83 + layer*40) % 170;
			var y = 470 + layer*50 + lift*(1 + layer) - h;
			fill(layer == 0 ? color(44,28,92) : color(30,20,68));
			rect(x, y, space*0.72, 900);
			fill(layer == 0 ? color(120,80,190) : color(255,120,200));
			rect(x + space*0.3, y - 30, 4, 30);
			fill(255, layer == 0 ? 130 : 190, layer == 0 ? 220 : 140, layer == 0 ? 60 : 75);
			for(var j=0; j<7; j++) // some windows have light
			{
				for(var n=0; n<3; n++)
				{
					if((i*7 + j*5 + n*3) % 4 != 0)
					{
						rect(x + 16 + n*space*0.21, y + 20 + j*36, space*0.12, 12);
					}
				}
			}
			if(layer == 1 && i % 3 == 0) // big moving pictures on the walls
			{
				fill([80,255,190][i % 2], [230,90,90][i % 2], [255,190,90][i % 2], 70 + 25*sin(frameCount*0.05 + i));
				rect(x + 10, y + 60, space*0.72 - 20, 90, 6);
				fill(20,14,50);
				ellipse(x + space*0.36, y + 104, 50, 50);
				fill(255);
				ellipse(x + space*0.36 - 9, y + 100, 10, 10);
				ellipse(x + space*0.36 + 9, y + 100, 10, 10);
				ellipse(x + space*0.36, y + 88, 10, 10);
			}
		}
	}
	for(var i=0; i<9; i++) // lights of cars far away
	{
		var way = i % 2 ? 1 : -1;
		var x = ((i*140 + city.clock*(1.4 + i*0.2)*way - scrollPos*-0.1) % 1200 + 1200) % 1200 - 80;
		fill(way > 0 ? color(255,90,110,220) : color(255,240,190,220));
		rect(x, 210 + (i*37) % 180 + lift, 22, 4, 2);
	}
}

function cityFar(i, space, slow, onTrain) // the city flies past when the train is fast
{
	var all = space*8;
	return (((i*space + scrollPos*slow - city.track*onTrain) % all) + all) % all - space*1.3;
}

function drawBuildings()
{
	var walls = getCityWalls();
	noStroke();
	for(var i=0; i<walls.length; i++)
	{
		var s = walls[i];
		if(s.x > -scrollPos + width + 40 || s.x + s.w < -scrollPos - 40 || s.isCar)
		{
			continue;
		}
		if(s.isSign)
		{
			drawLowSign(s);
			continue;
		}
		drawOneBuilding(s, i);
	}
}

function drawOneBuilding(s, number)
{
	var left = max(s.x, -scrollPos - 30);
	var right = min(s.x + s.w, -scrollPos + width + 30);
	var top = max(s.y, city.camera_y - 20);
	var bottom = min(s.y + s.h, city.camera_y + height + 20);
	var c = s.isStreet ? [40,38,66] : (s.isPole ? [58,52,104] : [[34,28,74],[42,30,82],[28,34,78]][number % 3]);
	fill(c[0], c[1], c[2]);
	rect(left, top, right - left, bottom - top);
	if(!s.isPole && !s.isArena)
	{
		for(var y=max(s.y + 50, s.y + 50 + floor((top - s.y - 50)/46)*46); y<bottom; y+=46)
		{
			for(var x=s.x + 18 + max(0, floor((left - s.x - 18)/48))*48; x<right - 30; x+=48)
			{
				var pick = abs(floor(x*7 + y*3)) % 11;
				if(s.isStreet)
				{
					fill(52,50,84);
					rect(x, y, 34, 9, 3);
				}
				else
				{
					fill(pick < 3 ? color(255,214,120,200) : (pick == 4 ? color(120,240,255,190) : (pick == 7 ? color(255,110,200,180) : color(c[0] + 16, c[1] + 16, c[2] + 26))));
					rect(x, y, 26, 20, 2);
				}
			}
		}
	}
	if(s.y > city.camera_y - 30) // the edge of the roof is a neon light
	{
		fill(80,74,130);
		rect(left, s.y, right - left, 14);
		fill(s.isStreet ? color(120,110,170) : [color(255,90,200), color(90,230,255), color(255,200,90)][number % 3]);
		rect(left, s.y, right - left, 4);
	}
	if(s.neon) // arrows that go up: here the boots work well
	{
		for(var j=0; j<s.neon.length; j++)
		{
			var x = s.neon[j] < 0 ? s.x + 9 : s.x + s.w - 9;
			noFill();
			strokeWeight(4);
			for(var y=s.y + 30 - (frameCount % 40) + ceil((top - s.y)/40)*40; y<bottom; y+=40)
			{
				if(y < s.y + 12)
				{
					continue;
				}
				stroke(90, 240, 255, 130 + 110*sin(y*0.05 + frameCount*0.1));
				line(x - 6, y + 6, x, y);
				line(x, y, x + 6, y + 6);
			}
			strokeWeight(1);
			noStroke();
		}
	}
	if(s.sign)
	{
		push();
		textAlign(CENTER);
		textStyle(BOLD);
		textFont("Tahoma");
		textSize(48);
		drawGlow(s.x + s.w/2, s.y + 130, 130, 255, 80, 190, 0.4);
		for(var j=0; j<s.sign.length; j++)
		{
			fill(255, 110 + 60*sin(frameCount*0.07 + j), 210);
			text(s.sign[j], s.x + s.w/2, s.y + 86 + j*54);
		}
		pop();
	}
}

function drawLowSign(s)
{
	if(s.y < -300) // the light wall
	{
		drawGlow(s.x + 15, 300, 150, 255, 60, 90, 0.4);
		fill(255,70,110, 150 + 60*sin(frameCount*0.3));
		rect(s.x, s.y, s.w, s.h);
		fill(255,220,230);
		rect(s.x + 11, s.y, 8, s.h);
		return;
	}
	fill(70,64,112);
	rect(s.x + 17, s.y - 400, 12, 420);
	fill(28,24,62);
	rect(s.x - 14, s.y, s.w + 28, s.h, 6);
	for(var y=s.y + s.h - 24; y>s.y + s.h - 50; y-=24)
	{
		fill(255,220,60);
		rect(s.x - 14, y, s.w + 28, 24);
		fill(30,24,40);
		for(var j=0; j<3; j++)
		{
			quad(s.x - 10 + j*25, y + 24, s.x + 2 + j*25, y + 24, s.x + 12 + j*25, y, s.x + j*25, y);
		}
	}
	push();
	textAlign(CENTER);
	textStyle(BOLD);
	textFont("Tahoma");
	textSize(26);
	fill(255,90,200);
	text("LOW", s.x + s.w/2, s.y + s.h - 60);
	fill(255,220,70);
	triangle(s.x + 8, s.y + s.h - 110, s.x + 38, s.y + s.h - 110, s.x + 23, s.y + s.h - 88);
	pop();
}

function drawSkyTrain()
{
	if(city.x < 8300 || city.x > 16000)
	{
		return;
	}
	noStroke();
	fill(70,60,120);
	rect(max(9240, -scrollPos - 20), 640, 5760, 16); // the rail
	fill(255,90,200);
	rect(max(9240, -scrollPos - 20), 640, 5760, 4);
	for(var i=0; i<5; i++) // poles below the rail
	{
		var x = (((i*300 - city.track) % 1500) + 1500) % 1500 - 200 - scrollPos;
		if(x > 9260 && x < 14960)
		{
			fill(50,42,96);
			rect(x, 656, 26, 700);
		}
	}
	for(var i=0; i<city.cars.length; i++)
	{
		var c = city.cars[i];
		if(!isInView(c.x + 310, 380) || c.fall > 90)
		{
			continue;
		}
		push();
		translate(c.x, c.y + (city.speed > 5 ? sin(frameCount*0.5 + i) : 0));
		if(c.fall > 0)
		{
			translate(-c.fall*7, c.fall*c.fall*0.18);
			rotate(-c.fall*0.012);
		}
		fill(214,222,244);
		rect(0, 0, 620, 170, 16);
		fill([255,80,255][i % 3], [90,220,200][i % 3], [200,255,90][i % 3]);
		rect(0, 104, 620, 16);
		fill(36,34,78);
		rect(20, 26, 580, 60, 12);
		for(var j=0; j<7; j++) // people look out of the windows
		{
			fill(255,224,150);
			rect(30 + j*82, 34, 66, 44, 8);
			if((i*3 + j) % 3 == 0)
			{
				drawRobotHead(62 + j*82, 62, 0.55, true, [110,190,255]);
			}
		}
		fill(120,130,170);
		rect(0, 0, 620, 9, 5);
		fill(80,240,255);
		ellipse(120, 176, 130, 16);
		ellipse(500, 176, 130, 16);
		fill(90,84,140);
		rect(612, 120, 100, 12);
		pop();
	}
}

function drawSkyCars()
{
	if(city.x < 5600 || city.x > 9300)
	{
		return;
	}
	var cars = getSkyCars(city.clock);
	for(var i=0; i<cars.length; i++)
	{
		var g = cars[i];
		var way = city.lanes[g.lane].speed > 0 ? 1 : -1;
		var c = [[255,90,130], [90,200,255], [255,200,80]][g.number % 3];
		drawGlow(g.x + 65, g.y + 40, 80, 90, 230, 255, 0.45);
		push();
		translate(g.x + 65, g.y);
		scale(way, 1);
		noStroke();
		fill(c[0], c[1], c[2]);
		rect(-65, 6, 130, 26, 13);
		fill(c[0]*0.8, c[1]*0.8, c[2]*0.8);
		rect(-46, 0, 84, 10, 4); // the flat roof to stand on
		fill(190,240,255);
		rect(-36, 9, 28, 11, 3);
		rect(-2, 9, 30, 11, 3);
		fill(255,250,200);
		ellipse(61, 20, 9, 12);
		fill(255,250,200,60);
		triangle(64, 18, 190, 2, 190, 48);
		fill(255,60,80);
		rect(-66, 15, 7, 10, 2);
		fill(90,230,255);
		ellipse(-36, 35, 34, 8);
		ellipse(36, 35, 34, 8);
		pop();
	}
}

function drawCityThings()
{
	noStroke();
	if(isInView(500, 500)) // the friend with the boots
	{
		fill(56,48,104);
		rect(180, 780, 220, 220);
		fill(255,200,110);
		rect(200, 870, 60, 130, 5);
		rect(290, 860, 90, 60, 5);
		push();
		textAlign(CENTER);
		textStyle(BOLD);
		textFont("Tahoma");
		textSize(26);
		fill(90,240,255);
		text("BOLT'S BOTS", 290, 826);
		pop();
		drawRobotHead(420, 962, 1.2, true, [110,190,255]);
		fill(70,90,150);
		rect(404, 984, 9, 16, 3);
		rect(427, 984, 9, 16, 3);
		if(!cityProgress.hasBoots)
		{
			drawGlow(500, 950, 80, 90, 240, 255, 0.7);
			fill(80,74,130);
			rect(474, 972, 52, 28, 5);
			drawBoot(490, 964 + 3*sin(frameCount*0.07), 1.3);
			drawBoot(512, 964 + 3*sin(frameCount*0.07), 1.3);
		}
	}
	for(var i=0; i<3; i++) // the power towers
	{
		var t = TOWERS[i];
		if(!isInView(t.x, 200))
		{
			continue;
		}
		var isOff = cityProgress.towers[i];
		var c = TOWER_COLOURS[i];
		fill(90,84,140);
		rect(t.x - 5, t.y - 150, 10, 150);
		if(!isOff)
		{
			drawGlow(t.x, t.y - 160, 110, c[0], c[1], c[2], 0.6);
			stroke(c[0], c[1], c[2]);
			strokeWeight(3);
			noFill();
			for(var j=0; j<3; j++) // lightning
			{
				var a = frameCount*0.17 + j*2.1;
				line(t.x, t.y - 160, t.x + 40*cos(a), t.y - 160 + 40*sin(a) + random(-6, 6));
			}
			strokeWeight(1);
			noStroke();
		}
		fill(isOff ? color(80,78,110) : color(c[0], c[1], c[2]));
		ellipse(t.x, t.y - 160, 44, 44);
		fill(60,54,100);
		rect(t.x - 17, t.y - 46, 34, 46, 5);
		stroke(200,204,230);
		strokeWeight(6);
		line(t.x, t.y - 26, t.x + (isOff ? 15 : -15), t.y - 50);
		strokeWeight(1);
		noStroke();
		fill(isOff ? color(110,230,140) : color(255,80,90));
		ellipse(t.x + (isOff ? 15 : -15), t.y - 52, 14, 14);
	}
	for(var i=0; i<city.hooks.length; i++)
	{
		var h = city.hooks[i];
		if(!isInView(h.x, 90) || (h.x > KING_LEFT && !isFightingRobotKing()))
		{
			continue;
		}
		drawGlow(h.x, h.y, 60, 255, 110, 220, 0.6);
		fill(70,64,120); // a little machine that holds the ring in the air
		rect(h.x - 26, h.y - 38, 52, 18, 9);
		fill(190,220,255,150);
		ellipse(h.x - 28, h.y - 40, 36 + 8*sin(frameCount*0.9), 6);
		ellipse(h.x + 28, h.y - 40, 36 - 8*sin(frameCount*0.9), 6);
		noFill();
		stroke(255,120,220);
		strokeWeight(6);
		ellipse(h.x, h.y, 34, 34);
		strokeWeight(1);
		noStroke();
	}
	for(var i=0; i<city.sparks.length; i++)
	{
		var s = city.sparks[i];
		var on = isSparkOn(s);
		fill(on == 0 ? color(90,90,130) : color(255,220,80));
		rect(s.x - 5, s.y, 10, s.h, 4);
		if(on == 2)
		{
			drawGlow(s.x, s.y + s.h/2, 70, 255, 240, 120, 0.6);
			stroke(255,255,190);
			strokeWeight(3);
			for(var y=s.y; y<s.y + s.h; y+=16)
			{
				line(s.x, y, s.x - 22 + random(-5, 5), y + 8);
				line(s.x - 22, y + 8, s.x, y + 16);
			}
			strokeWeight(1);
			noStroke();
		}
	}
	if(isInView(flagpole.x_pos, 300)) // the end: a platform with happy robots
	{
		strokeWeight(5);
		stroke(240,230,140);
		line(flagpole.x_pos, TRACK_Y, flagpole.x_pos, TRACK_Y - 250);
		noStroke();
		fill(250,100,100);
		rect(flagpole.x_pos, TRACK_Y - (flagpole.isReached ? 250 : 50), 70, 50);
		for(var i=0; i<4; i++)
		{
			var hop = cityProgress.kingBeaten ? abs(sin(frameCount*0.1 + i))*16 : 0;
			drawRobotHead(flagpole.x_pos + 130 + i*62, TRACK_Y - 24 - hop, 1, cityProgress.kingBeaten, [[255,140,0], [110,190,255], [255,120,190], [130,220,120]][i]);
		}
	}
}

function drawBoot(x, y, size)
{
	noStroke();
	fill(90,240,255);
	rect(x - 5*size, y - 9*size, 8*size, 13*size, 2);
	rect(x - 5*size, y, 14*size, 6*size, 3);
	fill(255,120,60);
	triangle(x - 4*size, y + 6*size, x + 3*size, y + 6*size, x, y + (9 + 2*sin(frameCount*0.6))*size);
}

function drawRobotHead(x, y, size, isHappy, c) // the robot of level 1
{
	push();
	translate(x, y);
	scale(size);
	stroke(20,16,40);
	strokeWeight(1);
	fill(c[0], c[1], c[2]);
	ellipse(0, 0, 45, 45);
	fill(154,205,50);
	rect(-16, -10, 32, 23, 5);
	fill(isHappy ? color(255) : color(255,70,70));
	ellipse(-7, -2, 8, 8);
	ellipse(7, -2, 8, 8);
	ellipse(0, -10, 8, 8);
	if(isHappy)
	{
		noFill();
		strokeWeight(2);
		arc(0, 5, 16, 9, 0, PI);
	}
	else
	{
		for(var i=-8; i<=8; i+=4)
		{
			line(i, 6, i, 9);
		}
	}
	noStroke();
	pop();
}

function drawCityRobots()
{
	noStroke();
	for(var i=0; i<city.walkers.length; i++)
	{
		var w = city.walkers[i];
		if(!isInView(w.x, 60) || w.out > 60)
		{
			continue;
		}
		var isFriend = cityProgress.kingBeaten;
		var y = w.y + (w.out > 0 ? w.out*w.out*0.2 - w.out*5 : 0);
		var step = sin(city.clock*0.3)*5;
		fill(90,90,130);
		rect(w.x - 13 + step, y - 9, 11, 9, 3);
		rect(w.x + 3 - step, y - 9, 11, 9, 3);
		drawRobotHead(w.x, y - 27, 1, isFriend, [255,140,0]);
		fill(255,60,80);
		rect(w.x - 3, y - 58, 6, 9, 2);
	}
	for(var i=0; i<city.drones.length; i++)
	{
		var d = city.drones[i];
		var y = getDroneY(d) + d.out*d.out*0.22;
		if(!isInView(d.x, 420) || d.out > 60)
		{
			continue;
		}
		if(d.out == 0 && !cityProgress.kingBeaten) // the light
		{
			var g = drawingContext.createRadialGradient(d.x, y, 10, d.x, y, 370);
			var red = d.seen > 0;
			g.addColorStop(0, red ? 'rgba(255,70,70,0.65)' : 'rgba(255,250,180,0.5)');
			g.addColorStop(1, red ? 'rgba(255,70,70,0.05)' : 'rgba(255,250,180,0.03)');
			drawingContext.save();
			drawingContext.fillStyle = g;
			drawingContext.beginPath();
			drawingContext.moveTo(d.x, y);
			drawingContext.arc(d.x, y, 370, d.turn - 0.24, d.turn + 0.24);
			drawingContext.fill();
			drawingContext.restore();
			if(red)
			{
				drawWarning(d.x, y - 40);
			}
		}
		push();
		translate(d.x, y);
		rotate(d.out*0.12);
		noStroke();
		fill(200,220,255,140);
		ellipse(-24, -16, 38 + 8*sin(frameCount*0.9), 6);
		ellipse(24, -16, 38 - 8*sin(frameCount*0.9), 6);
		fill(74,70,120);
		rect(-28, -12, 56, 22, 11);
		fill(cityProgress.kingBeaten ? color(110,230,140) : color(255,80,90));
		ellipse(0, 4, 20, 20);
		fill(255);
		ellipse(3*cos(d.turn), 4 + 3*sin(d.turn), 8, 8);
		pop();
	}
	for(var i=0; i<city.king.minis.length; i++)
	{
		var m = city.king.minis[i];
		var y = m.y - 20 + m.out*m.out*0.22;
		var flap = sin(frameCount*0.4)*8;
		fill(245);
		triangle(m.x - 18, y - 4, m.x - 44, y - 18 + flap, m.x - 34, y + 4);
		triangle(m.x + 18, y - 4, m.x + 44, y - 18 + flap, m.x + 34, y + 4);
		drawRobotHead(m.x, y, 0.9, false, [255,140,0]);
	}
	for(var i=0; i<city.bolts.length; i++)
	{
		var b = city.bolts[i];
		drawGlow(b.x, b.y, 30, 255, 80, 110, 0.8);
		fill(255,220,230);
		ellipse(b.x, b.y, 13, 13);
	}
}

function drawRobotKing()
{
	var k = city.king;
	if(!isInView(k.x, 500))
	{
		return;
	}
	var phase = getKingPhase();
	var isFriend = cityProgress.kingBeaten;
	var top = TRACK_Y - KING_HIGH;
	noStroke();
	if(isFightingRobotKing() && (phase == 'warn' || phase == 'shock')) // the floor
	{
		var on = phase == 'shock';
		fill(on ? color(255,240,120,220) : color(255,80,90, 90 + 80*sin(frameCount*0.4)));
		rect(KING_LEFT, TRACK_Y - (on ? 12 : 4), KING_RIGHT - KING_LEFT, on ? 14 : 6);
		if(on)
		{
			stroke(255,255,210);
			strokeWeight(3);
			for(var x=KING_LEFT; x<KING_RIGHT; x+=40)
			{
				line(x, TRACK_Y, x + 20, TRACK_Y - 16 - random(18));
				line(x + 20, TRACK_Y - 20, x + 40, TRACK_Y);
			}
			strokeWeight(1);
			noStroke();
		}
	}
	for(var i=0; i<city.waves.length; i++)
	{
		var w = city.waves[i];
		drawGlow(w.x, TRACK_Y - 16, 50, 255, 160, 60, 0.7);
		fill(255,190,80);
		triangle(w.x - 22, TRACK_Y, w.x + 22, TRACK_Y, w.x + w.dir*10, TRACK_Y - 40);
		fill(255,245,190);
		triangle(w.x - 11, TRACK_Y, w.x + 11, TRACK_Y, w.x + w.dir*6, TRACK_Y - 24);
	}
	var shake = phase == 'hurt' && k.isAwake && !isFriend ? sin(frameCount*1.4)*5 : 0;
	var bend = isFriend ? 0 : (phase == 'tired' ? 10 + 3*sin(frameCount*0.15) : 0);
	push();
	translate(k.x + shake, TRACK_Y);
	fill(74,68,122); // legs
	rect(-62, -58, 40, 58, 8);
	rect(22, -58, 40, 58, 8);
	fill(110,104,164);
	rect(-74, -18, 60, 18, 8);
	rect(14, -18, 60, 18, 8);
	var arm = phase == 'lift' && k.isAwake ? -min(1, (k.time - 70)/30)*130 : 0;
	if(isFriend)
	{
		arm = -90 - 20*sin(frameCount*0.15);
	}
	for(var side=-1; side<=1; side+=2) // arms with big fists
	{
		stroke(74,68,122);
		strokeWeight(18);
		line(side*70, -130 + bend, side*112, -70 + arm);
		strokeWeight(1);
		noStroke();
		fill(255,140,0);
		ellipse(side*114, -52 + arm, 58, 58);
		fill(214,112,0);
		rect(side*114 - 20, -58 + arm, 40, 12, 5);
	}
	translate(0, bend);
	stroke(20,16,40);
	strokeWeight(3);
	fill(k.hurt > 0 && frameCount % 8 < 4 ? color(255,230,200) : color(255,140,0));
	ellipse(0, -138, 196, 196);
	fill(154,205,50);
	rect(-70, -180, 140, 100, 22);
	noStroke();
	fill(phase == 'tired' && !isFriend ? color(255,200,90) : (isFriend ? color(255) : color(255,70,80)));
	ellipse(-32, -148, 34, 34);
	ellipse(32, -148, 34, 34);
	ellipse(0, -184, 34, 34);
	fill(20,16,40);
	var look = constrain((city.x - k.x)*0.03, -7, 7);
	ellipse(-32 + look, -147, 13, 13);
	ellipse(32 + look, -147, 13, 13);
	ellipse(look, -183, 13, 13);
	stroke(20,16,40);
	strokeWeight(5);
	if(isFriend)
	{
		noFill();
		arc(0, -114, 66, 34, 0, PI);
	}
	else
	{
		for(var x=-36; x<=36; x+=18)
		{
			line(x, -114, x, -98);
		}
	}
	strokeWeight(1);
	noStroke();
	if(phase == 'tired' && !isFriend && k.isAwake) // the head is open: the bad chip
	{
		fill(60,20,40);
		rect(-46, -246, 92, 22, 6);
		fill(255, 60 + 60*sin(frameCount*0.3), 100);
		rect(-26, -254, 52, 18, 4);
		fill(255,240,150);
		triangle(-14, -300 + 6*sin(frameCount*0.2), 14, -300 + 6*sin(frameCount*0.2), 0, -276 + 6*sin(frameCount*0.2));
		fill(235,235,255,90);
		for(var i=0; i<4; i++) // steam
		{
			var t = (frameCount + i*15) % 60;
			ellipse((i % 2 ? 60 : -60) + 8*sin(t*0.2), -220 - t*1.6, 14 + t*0.4, 14 + t*0.4);
		}
	}
	else // his crown
	{
		fill(255,215,60);
		beginShape();
		vertex(-48, -226);
		vertex(-54, -268);
		vertex(-26, -246);
		vertex(0, -276);
		vertex(26, -246);
		vertex(54, -268);
		vertex(48, -226);
		endShape(CLOSE);
		fill(255,80,160);
		ellipse(0, -240, 13, 13);
	}
	pop();
}

function drawHunter()
{
	var h = city.hunter;
	if(!h.isOn && !(h.isDone && h.time > 0 && h.time < 140))
	{
		return;
	}
	var x = h.x - (h.isDone ? h.time*3 : 0);
	var y = TRACK_Y + (h.isDone ? h.time*h.time*0.06 : 6*sin(h.time*0.3));
	push();
	translate(x, y);
	rotate(h.isDone ? -h.time*0.008 : 0.03*sin(h.time*0.2));
	drawGlow(0, -90, 260, 255, 40, 70, 0.35);
	noStroke();
	fill(44,38,82);
	rect(-420, -230, 440, 330, 40);
	fill(66,58,112);
	rect(-400, -210, 400, 60, 20);
	fill(255,70,90); // three eyes in a row
	ellipse(-90, -180, 34, 24);
	ellipse(-44, -180, 34, 24);
	ellipse(-2, -180, 34, 24);
	var bite = 26 + 24*sin(h.time*0.28);
	fill(110,104,160);
	quad(-60, -130, 70, -120 - bite, 96, -90 - bite, -60, -60);
	quad(-60, 80, 70, 40 + bite, 96, 20 + bite, -60, 0);
	fill(236,240,255);
	for(var i=0; i<4; i++) // teeth
	{
		triangle(-20 + i*28, -96 - bite*(0.3 + i*0.2), i*28, -96 - bite*(0.3 + i*0.2), -8 + i*28, -58 - bite*(0.3 + i*0.2));
		triangle(-20 + i*28, 28 + bite*(0.3 + i*0.2), i*28, 28 + bite*(0.3 + i*0.2), -8 + i*28, -8 + bite*(0.3 + i*0.2));
	}
	for(var i=0; i<2; i++) // round saws
	{
		drawGearWheel(-280 + i*130, 90, 46, h.time*0.3, [190,196,220]);
	}
	pop();
}

function drawRunner()
{
	var c = city;
	var h = c.hook;
	if(h.state != 'idle' && c.dead == 0) // the rope is a line of light
	{
		var hand = h.state == 'swing' ? {x:c.x + 2, y:c.y - 78} : getRunnerHand();
		stroke(255,80,200,120);
		strokeWeight(8);
		line(hand.x, hand.y, h.x, h.y);
		stroke(255,220,250);
		strokeWeight(3);
		line(hand.x, hand.y, h.x, h.y);
		strokeWeight(1);
		noStroke();
		fill(200,210,240);
		ellipse(h.x, h.y, 15, 15);
	}
	push();
	translate(-scrollPos, c.camera_y); // drawGameChar() uses the position on the screen
	var real_y = gameChar_y;
	gameChar_y = c.y - c.camera_y;
	var y = gameChar_y;
	if(c.dead > 0 || c.safe == 0 || c.safe % 10 >= 4) // blinks after a hit.
	{
		push();
		if(c.dead > 0)
		{
			translate(gameChar_x, y - 30);
			rotate(c.y > CITY_STREET - 100 ? c.dead*0.12 : -min(PI/2, c.dead*0.07));
			translate(-gameChar_x, -y + 30);
		}
		else if(c.isClimbing) // the feet are on the wall
		{
			translate(gameChar_x + c.wall*14, y - 34);
			rotate(-c.wall*PI/2);
			translate(-gameChar_x, -y);
		}
		else if(c.isDucking)
		{
			translate(0, y);
			scale(1, 0.58);
			translate(0, -y);
		}
		drawGameChar();
		if(cityProgress.hasBoots)
		{
			noStroke();
			fill(90,240,255);
			rect(soulFeet[0].x - 7, soulFeet[0].y - 3, 14, 7, 3);
			rect(soulFeet[1].x - 7, soulFeet[1].y - 3, 14, 7, 3);
			fill(20,24,60);
			rect(gameChar_x - 14, y - 66, 28, 8, 4); // cool glasses
			fill(255,90,200);
			rect(gameChar_x - 12, y - 64, 24, 3, 2);
		}
		pop();
	}
	gameChar_y = real_y;
	pop();
}

function drawCityLamps() // batteries that save the place
{
	for(var i=0; i<city.checkpoints.length; i++)
	{
		var k = city.checkpoints[i];
		var x = k.x + 40;
		if(!isInView(x, 80))
		{
			continue;
		}
		var isOn = checkpoint.isReached && checkpoint.x_pos >= k.x;
		if(isOn)
		{
			drawGlow(x, k.y - 34, 70, 110, 255, 160, 0.7);
		}
		noStroke();
		fill(96,90,150);
		rect(x - 7, k.y - 64, 14, 8, 3);
		rect(x - 17, k.y - 58, 34, 58, 6);
		for(var j=0; j<3; j++)
		{
			fill(isOn ? color(110,255,160) : color(56,50,96));
			rect(x - 11, k.y - 18 - j*16, 22, 11, 3);
		}
	}
}

function drawCityPuffs()
{
	noStroke();
	for(var i=city.pops.length-1; i>=0; i--)
	{
		var p = city.pops[i];
		p.time += 1;
		fill(p.colour[0], p.colour[1], p.colour[2], 230 - p.time*5.6);
		ellipse(p.x + p.vx*p.time, p.y + p.vy*p.time, 16 - p.time*0.25, 16 - p.time*0.25);
		if(p.time > 40)
		{
			city.pops.splice(i, 1);
		}
	}
	for(var i=city.hits.length-1; i>=0; i--)
	{
		var h = city.hits[i];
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
			city.hits.splice(i, 1);
		}
	}
}

function drawCityRain()
{
	if(cityProgress.kingBeaten) // the rain stops when the robots are free
	{
		return;
	}
	stroke(170,200,255,70);
	strokeWeight(2);
	for(var i=0; i<34; i++)
	{
		var x = ((i*97 + scrollPos*0.6 - frameCount*(2 + city.speed*0.6)) % 1080 + 1080) % 1080;
		var y = (i*151 + frameCount*15) % 620 - 20;
		line(x, y, x - 3 - city.speed, y + 19);
	}
	strokeWeight(1);
	noStroke();
}

function drawCityHint(x, y, words)
{
	var half = 230; // stays on the screen and below the objective
	drawHint(constrain(x, half - scrollPos, width - half - scrollPos), max(y, city.camera_y + (city.message > 0 ? 235 : 135)), words);
}

function drawCityHints()
{
	var c = city;
	if(gameState != 'playing' || c.dead > 0 || isFlying)
	{
		return;
	}
	if(!cityProgress.hasBoots)
	{
		if(c.x > 150)
		{
			drawCityHint(440, 890, "Our king has a bad chip! Take my boots and hook");
		}
		return;
	}
	if(c.x > 700 && c.x < 1080)
	{
		drawCityHint(1000, 720, "Hold Right and run up the wall!");
	}
	else if(c.x > 1560 && c.x < 1960 && c.y > 340)
	{
		drawCityHint(1890, c.y - 200, "On the wall, press Jump to kick over to the other wall");
	}
	else if(c.x > 3060 && c.x < 3700)
	{
		drawCityHint(3300, 250, c.hook.state == 'swing' ? "Swing, then tap Right to leap off" : "Jump, then throw the hook at the pink ring");
	}
	else if(c.x > 5760 && c.x < 6340 && !cityProgress.towers[0])
	{
		drawCityHint(6100, 40, c.y < 80 ? "Press Up to switch the tower off" : "The switch is up there!");
	}
	else if((c.x > 6340 && c.x < 6440 && !cityProgress.towers[0]) || (c.x > 9090 && c.x < 9210 && !cityProgress.towers[1]))
	{
		drawCityHint(c.x, c.y - 200, "Switch off the tower to open the light wall");
	}
	else if(c.x > 6340 && c.x < 6480)
	{
		drawCityHint(6600, 260, "Jump on the flying cars");
	}
	else if(c.x > 8700 && c.x < 9100 && !cityProgress.towers[1])
	{
		drawCityHint(8900, c.y - 190, c.y < 10 ? "Press Up to switch the tower off" : "Watch out for the sparks!");
	}
	else if(c.x > 10560 && c.x < 11020)
	{
		drawCityHint(10900, 260, "Run and press Down: slide!");
	}
	else if(c.x > 15300 && c.x < 15620 && !cityProgress.towers[2])
	{
		drawCityHint(15450, c.y - 190, c.y < 120 ? "Press Up to switch the tower off" : "The last switch is on the top");
	}
	else if(c.x > 16200 && c.x < 16400 && countTowers() < 3)
	{
		drawCityHint(16250, 260, "The last tower is still on. Go back and climb it");
	}
	else if(isFightingRobotKing() && c.message == 0)
	{
		var phase = getKingPhase();
		if(phase == 'tired')
		{
			drawCityHint(c.king.x, 60, "Now! Jump on his head");
		}
		else if(phase == 'warn')
		{
			drawCityHint(c.king.x, 60, "Up a wall, quick!");
		}
		else if(phase == 'lift')
		{
			drawCityHint(c.king.x, 60, "Jump over the waves");
		}
	}
}

function drawCityItems() // coins, energy, the boots and the objective.
{
	push();
	noStroke();
	fill(255);
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	drawSeaBar(68, city.energy, false);
	if(cityProgress.hasBoots)
	{
		fill(10,26,60,200);
		rect(752, 98, 232, 26, 13);
		drawBoot(769, 110, 0.9);
		fill(60,76,120);
		rect(788, 105, 186, 12, 6);
		fill(city.boots < 20 ? color(255,120,90) : color(90,240,255));
		if(city.boots > 0)
		{
			rect(788, 105, max(12, 186*city.boots/WALL_TIME), 12, 6);
		}
	}
	fill(24,18,62,215);
	rect(186, 10, 296, 62, 10);
	fill(255);
	textSize(15);
	text(cityProgress.kingBeaten ? "Objective complete!" : (countTowers() == 3 ? "Objective: free the robots" : "Objective: switch off the towers"), 200, 32);
	text(cityProgress.kingBeaten ? "Go to the flag" : (countTowers() == 3 ? "Stop the robot king" : "Power towers"), 200, 57);
	for(var i=0; i<3; i++)
	{
		var c = TOWER_COLOURS[i];
		fill(cityProgress.towers[i] ? color(90,220,130) : color(c[0], c[1], c[2]));
		ellipse(404 + i*29, 55, 19, 19);
		if(cityProgress.towers[i])
		{
			stroke(255);
			strokeWeight(3);
			line(399 + i*29, 55, 403 + i*29, 59);
			line(403 + i*29, 59, 410 + i*29, 50);
			strokeWeight(1);
			noStroke();
		}
	}
	if(isFightingRobotKing())
	{
		fill(24,18,62,225);
		rect(412, 534, 200, 34, 14);
		for(var i=0; i<4; i++)
		{
			fill(i < city.king.lives ? color(255,140,0) : color(70,62,110));
			ellipse(442 + i*47, 551, 24, 24);
			fill(i < city.king.lives ? color(154,205,50) : color(50,44,84));
			rect(434 + i*47, 546, 16, 11, 3);
		}
	}
	if(city.message > 0)
	{
		textAlign(CENTER);
		fill(24,18,62,235);
		rect(width/2 - 310, 150, 620, 54, 14);
		fill(190,245,255);
		textSize(22);
		text(city.words, width/2, 185);
	}
	pop();
}
