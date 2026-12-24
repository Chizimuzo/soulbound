// ------------------------------------------------------------
// LEVEL 2: Snowy night
// Village -> frozen lake -> ice cave -> sled ride -> the yeti
// sketch.js runs the game, this file has everything that is only in level 2.
// ------------------------------------------------------------
var level = 1;
var startScore = 0;  // coins brought along from the level before.
var START_LIVES = 5;
var snow;            // everything that moves or changes in level 2.
var nightSky;        // the sky picture, drawn once.
var snowflakes = [];

var houseKey = false; // the key from the chest in level 1, it opens the cabin.
var hasSword = false;

var CAVE_LEFT = 3100;
var CAVE_RIGHT = 4660;
var DOOR_X = 120;
var IGLOO_X = 10050; // its doorway, behind the yeti
var ROOM_FLOOR = 480;
var LAKE_LEFT = 1250;
var LAKE_RIGHT = 2860;

function goToLevel(number)
{
	var isNext = gameState == 'complete' && number == level + 1; // reached by playing, not with a number key.
	if(number == 1)
	{
		treasure = createTreasure();
		startScore = 0;
	}
	else
	{
		startScore = isNext ? game_score : 0;
	}
	if(number == 2)
	{
		// jumping here while testing gives the key too.
		houseKey = treasure.hasKey || treasure.isOpen || !isNext;
	}
	lives = isNext ? max(lives, START_LIVES) : START_LIVES; // an extra life is kept.
	hasSword = false;
	resetFireProgress();
	resetSeaProgress();
	resetCastleProgress();
	resetWestProgress();
	resetTimeProgress();
	resetCityProgress();
	resetSpaceProgress();
	resetArcadeProgress();
	level = number;
	gameState = 'playing';
	checkpoint = {x_pos: number == 1 ? 3860 : 0, isReached:false};
	startGame();
}

function startLevel2(oldCollectables, oldScore)
{
	trees_x = [];
	canyons = [];
	enemies = [];
	fish = [];
	swimmers = [];
	bushes_x = [];
	pit = {x_pos:-99999, width:0};
	boat = {x:-99999, y:0, length:0, hasPlayer:false, isSafe:false, update:function(){ return 0; }};
	flagpole = {isReached:false, x_pos:10260};
	outOfReach = {isReached:false, x_pos:-260};
	
	var oldSnowmen = snow && checkpoint.isReached ? snow.snowmen : null; // beaten ones stay beaten.
	snow = {
		speed:0, // sideways speed of the player, ice keeps you sliding.
		sinkY:0, // the water line, when falling through the thin ice.
		isHurt:false,
		cold:0, // counts up while the player is freezing in the lake.
		energy:100, // the snowmen take some of it, the first aid kit gives it back.
		safe:0,     // no new hits while this counts down.
		push:0,
		hits:[],
		healTime:0,
		healTo:0,
		usedKit:false,
		usedCocoa:false,
		isInside:false, // in the house or in the igloo
		isInIgloo:false,
		outside_x:0,
		roomSpeed:0,
		doorWait:true,  // the up arrow has to be let go before using the door again.
		facing:1,
		swing:0,
		message:0,
		holes:[{x:3100, width:1560}, // the ice cave
			   {x:6000, width:250},  // two ravines on the sled ride
			   {x:7450, width:250}],
		thinIce:[], penguins:[], icicles:[], snowballs:[],
		campfires:[2960, 4740, 8560],
		sled:{x:4930, isRiding:false, isDone:false},
		yeti:{x:9450, depth:0, lives:3, dizzy:0, throwTime:0, inc:-1},
		gate:{x:9780, melt:0},
		hasIglooKey:false, // opens the chest in level 3
		keyTime:0
	};
	
	var ice = [[1560,0], [1690,72], [1930,34], [2040,112], [2270,0], [2360,82], [2590,46], [2630,122]];
	for(var i=0; i<ice.length; i++)
	{
		snow.thinIce.push({x:ice[i][0], depth:ice[i][1], time:0, isBroken:false});
	}
	
	// penguins sliding on the lake. depth = how far below the path.
	snow.penguins = [{x:1420, from:1400, to:1800, depth:0, inc:3},
					 {x:2100, from:1720, to:2140, depth:50, inc:-3.5},
					 {x:2380, from:2360, to:2780, depth:0, inc:3.5},
					 {x:2300, from:1500, to:2700, depth:100, inc:4.5}];
	
	var icicles_x = [3310, 3880, 4450]; // above the three solid ledges
	for(var i=0; i<icicles_x.length; i++)
	{
		snow.icicles.push({x:icicles_x[i], y:135, speed:0, shake:0, wait:0});
	}
	
	// five ledges, all the same size and the same distance apart: up, up, down, down.
	platforms = [createIcePillar(3235, floorPos_y-50, 150),
				 createCrumbling(3520, floorPos_y-100, 150),
				 createIcePillar(3805, floorPos_y-150, 150),
				 createCrumbling(4090, floorPos_y-100, 150),
				 createIcePillar(4375, floorPos_y-50, 150)];
	
	// frozen robots: {position, lowest, highest, speed}. Always after a solid ledge, so there is time to wait.
	snow.robots = [createIceRobot(3452, 50, 300, 2.5),
				   createIceRobot(4022, 50, 330, 2.5),
				   // sled ride: slide under the high ones, jump over the low one
				   createIceRobot(5700, 125, 185, 1.5),
				   createIceRobot(6540, 22, 48, 0.8),
				   createIceRobot(7130, 125, 185, 1.5),
				   createIceRobot(7990, 125, 185, 1.5)];
	
	snow.snowmen = oldSnowmen || [createSnowman(-130, 100), createSnowman(290, 112), createSnowman(765, 100),
								  createSnowman(945, 45), createSnowman(1090, 115)];
	
	decorations = [
		// the village
		{draw:drawCabin, x_pos:DOOR_X, y_pos:0, size:1.1, isHouse:true},
		{draw:drawCabin, x_pos:760, y_pos:0, size:0.9},
		{draw:drawLightTree, x_pos:445, y_pos:0, size:1.2},
		{draw:drawLampPost, x_pos:590, y_pos:8, size:1},
		{draw:drawLampPost, x_pos:980, y_pos:8, size:1},
		{draw:drawLogPile, x_pos:-200, y_pos:60, size:1, solid:[48,10,36]},
		{draw:drawIceSign, x_pos:1165, y_pos:44, size:1, words:"Thin ice! Keep moving"},
		// after the lake
		{draw:drawIgloo, x_pos:2975, y_pos:116, size:0.85},
		// the sled ride
		{draw:drawIceSign, x_pos:4850, y_pos:50, size:1, words:"Sled ride: jump!"},
		{draw:drawSnowRock, x_pos:5400, y_pos:4, size:1, solid:[30,12,32], isCrash:true},
		{draw:drawSnowRock, x_pos:6820, y_pos:4, size:1, solid:[30,12,32], isCrash:true},
		{draw:drawSnowRock, x_pos:8200, y_pos:4, size:1, solid:[30,12,32], isCrash:true},
		// the yeti
		{draw:drawIgloo, x_pos:9980, y_pos:0, size:1.4},
		{draw:drawLampPost, x_pos:9860, y_pos:8, size:1},
		{draw:drawLampPost, x_pos:10170, y_pos:8, size:1}];
	
	// pine trees along the path, {position, size}
	snow.pines = [[-190,1.1], [270,0.8], [930,1], [1130,0.75], [2900,0.9], [4820,0.8], [5080,1.1], [5230,0.75],
				  [5600,1], [5820,0.8], [6420,1.1], [6610,0.8], [7040,1], [7260,1.15], [7860,0.85], [8040,1.1],
				  [8420,0.9], [8800,1.1], [9080,0.8], [9330,1], [9650,0.85], [10400,1.1], [10600,0.9]];
	
	if(checkpoint.isReached) // keep the coins already collected.
	{
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		collectables = createLevel2Coins();
		game_score = startScore;
	}
	
	if(!nightSky)
	{
		createNightSky();
	}
}

function createLevel2Coins()
{
	// {position, height above the path}, below 0 is down on the snow or the ice.
	var spots = [// around the two houses
				 [-25,-45], [50,-85], [190,-85], [265,-45], [120,-118],
				 [635,-35], [690,-80], [830,-80], [885,-35], [760,-118],
				 // the lake
				 [1480,-40], [1700,20], [1820,-100], [2150,-60], [2200,-120], [2480,-10], [2740,-90],
				 // the cave, one above every ledge and every jump
				 [3310,95], [3452,190], [3595,145], [3737,240], [3880,195], [4022,240], [4165,145], [4307,190], [4450,95],
				 [5320,120], [5400,155], [5480,120], [6040,130], [6125,165], [6210,130],
				 [6740,120], [6820,155], [6900,120], [7490,130], [7575,165], [7660,130], [8200,155],
				 [8750,-60], [8950,-110], [9150,30]];
	var coins = [];
	for(var i=0; i<spots.length; i++)
	{
		coins.push({x_pos:spots[i][0], y_pos:floorPos_y-spots[i][1], size:27, size2:38, isFound:false});
	}
	for(var i=0; i<5; i++) // dropped by the snowmen when they are beaten.
	{
		coins.push({x_pos:0, y_pos:-999, size:27, size2:38, snowman:i, isFound:false});
	}
	// inside the cabin
	coins.push({x_pos:430, y_pos:ROOM_FLOOR-20, size:27, inRoom:true, isFound:false});
	coins.push({x_pos:530, y_pos:ROOM_FLOOR-150, size:27, inRoom:true, isFound:false});
	coins.push({x_pos:930, y_pos:ROOM_FLOOR-20, size:27, inRoom:true, isFound:false});
	// inside the igloo
	coins.push({x_pos:430, y_pos:ROOM_FLOOR-160, size:27, inRoom:true, inIgloo:true, isFound:false});
	coins.push({x_pos:640, y_pos:ROOM_FLOOR-20, size:27, inRoom:true, inIgloo:true, isFound:false});
	coins.push({x_pos:925, y_pos:ROOM_FLOOR-70, size:27, inRoom:true, inIgloo:true, isFound:false});
	return coins;
}

// ------------------------------
// Moving
// ------------------------------
function moveWorld(x) // moves the character, or the background near the edge of the screen.
{
	if((x > 0 && gameChar_x < width * 0.8) || (x < 0 && gameChar_x > width * 0.2))
	{
		gameChar_x += x;
	}
	else
	{
		scrollPos -= x;
	}
}

function isOnLake()
{
	return gameChar_world_x > LAKE_LEFT && gameChar_world_x < LAKE_RIGHT;
}

function moveLevel2()
{
	if(isFlying || isPlummeting)
	{
		snow.speed = 0;
		return;
	}
	var world_x = gameChar_x - scrollPos;
	
	if(snow.sled.isRiding) // the sled drives by itself.
	{
		world_x += 7;
		gameChar_x += (300 - gameChar_x) * 0.05; // look further ahead.
		scrollPos = gameChar_x - world_x;
		return;
	}
	
	var isOnIce = isGrounded && (isOnLake() || gameChar_y < floorPos_y);
	var push = isOnIce ? 0.2 : 0.7;
	var slow = 0.75;
	if(isOnIce)
	{
		slow = isOnLake() ? 0.98 : 0.94;
	}
	else if(!isGrounded)
	{
		slow = 0.96;
	}
	
	if(isRight && !isLeft)
	{
		snow.speed = min(snow.speed + push, 4.6);
	}
	else if(isLeft && !isRight)
	{
		snow.speed = max(snow.speed - push, -4.6);
	}
	else
	{
		snow.speed *= slow;
		if(abs(snow.speed) < 0.1)
		{
			snow.speed = 0;
		}
	}
	
	if(world_x + snow.speed < outOfReach.x_pos + 20
	   || (snow.gate.melt < 1 && world_x + snow.speed > snow.gate.x - 25 && world_x < snow.gate.x + 40)
	   || (!snow.hasIglooKey && world_x + snow.speed > flagpole.x_pos - 45)
	   || !canWalk(snow.speed, 0))
	{
		snow.speed = 0;
	}
	moveWorld(snow.speed);
}

function isOverHole(x, depth) // the ravines and the broken ice.
{
	for(var i=0; i<snow.holes.length; i++)
	{
		if(x > snow.holes[i].x && x < snow.holes[i].x + snow.holes[i].width)
		{
			return true;
		}
	}
	for(var i=0; i<snow.thinIce.length; i++)
	{
		if(snow.thinIce[i].isBroken && isOnThinIce(snow.thinIce[i], x, depth))
		{
			return true;
		}
	}
	return false;
}

function isOnThinIce(t_ice, x, depth)
{
	return sq((x - t_ice.x)/72) + sq((depth - t_ice.depth)/22) < 1;
}

// ------------------------------
// Everything that happens in level 2, once every frame
// ------------------------------
function updateLevel2()
{
	var x = gameChar_x - scrollPos;
	var ground_y = floorPos_y + gameChar_depth;
	var feet = ground_y - gameChar_y; // how high the player is above the ground.
	
	// campfires save your place.
	for(var i=0; i<snow.campfires.length; i++)
	{
		if(!isPlummeting && x >= snow.campfires[i] && (!checkpoint.isReached || checkpoint.x_pos < snow.campfires[i]))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = snow.campfires[i];
			playSound('ignite', 0.4);
		}
	}
	
	updateThinIce(x, feet);
	updateSled(x, feet);
	
	for(var i=0; i<snow.penguins.length; i++)
	{
		var p = snow.penguins[i];
		movePenguin(p);
		if(abs(x - p.x) < 32 && abs(gameChar_depth - p.depth) < 15 && feet < 24)
		{
			snow.isHurt = true;
		}
	}
	
	updateIcicles(x);
	updateYeti(x, feet);
	updateEnergy();
	updateSnowmen(x, feet);
	updateRobots(x, feet);
	updateSword(x, feet);
	updateDoor(x);
	snow.keyTime = max(0, snow.keyTime - 1);
	
	if(isPlummeting && !isFlying && x > LAKE_LEFT && x < LAKE_RIGHT) // through the thin ice
	{
		startFreezing();
	}
	
	if(snow.isHurt)
	{
		snow.isHurt = false;
		if(!isFlying && !isPlummeting)
		{
			playSound('hurt', 0.45);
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
}

// ------------------------------
// Freezing in the lake
// ------------------------------
function startFreezing()
{
	if(snow.cold == 0)
	{
		snow.cold = 1;
		snow.sinkY = floorPos_y + gameChar_depth + 4;
		gameChar_y = snow.sinkY;
		isPlummeting = false;
		playSound('freeze', 0.5);
	}
}

function movePenguin(p)
{
	p.x += p.inc;
	if((p.x > p.to && p.inc > 0) || (p.x < p.from && p.inc < 0))
	{
		p.inc *= -1;
	}
}

function updateFreezing() // only the penguins keep moving while this plays, then a life is lost.
{
	snow.cold += 1;
	for(var i=0; i<snow.penguins.length; i++)
	{
		movePenguin(snow.penguins[i]);
	}
	var t = snow.cold;
	// drops into the water up to the chest, then bobs up and down
	gameChar_y = snow.sinkY + 30*min(1, t/10) + (t > 10 ? 2*sin(t*0.12) : 0);
	
	if(t > 110)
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

function drawFreezingPlayer()
{
	var t = min(snow.cold, 110);
	var blue = constrain((t - 12)/40, 0, 1);  // the skin turns blue
	var ice = constrain((t - 48)/26, 0, 1);   // the ice block grows
	var shake = ice < 1 ? 2.2*sin(t*2.1)*min(1, t/14) : 0; // shivering
	var x = gameChar_x;
	var y = gameChar_y;
	function chilled(red, green, blue2)
	{
		return color(red + (120-red)*blue*0.8, green + (180-green)*blue*0.8, blue2 + (240-blue2)*blue*0.8);
	}
	
	push();
	noStroke(); // ripples in the hole
	fill(190,226,248, 90);
	var ripple = (t % 36)/36;
	ellipse(x, snow.sinkY, 50 + ripple*22, 12 + ripple*5);
	
	drawingContext.save(); // only the part above the water is drawn.
	drawingContext.beginPath();
	drawingContext.rect(0, 0, width, snow.sinkY);
	drawingContext.clip();
	
	push();
	translate(x + shake, y);
	stroke(40,50,80);
	fill(chilled(255,127,80));//body
	rect(-10, -48, 20, 32, 2);
	fill(chilled(255,222,173));//arms, hugging the body
	push();
	translate(-12, -45);
	rotate(-0.75);
	rect(-3, 0, 7, 20, 3);
	pop();
	push();
	translate(12, -45);
	rotate(0.75);
	rect(-3, 0, 7, 20, 3);
	pop();
	fill(chilled(255,222,173));//head
	ellipse(0, -60, 25, 25);
	noStroke();
	fill(255);//eyes
	ellipse(-5, -62, 8, 9);
	ellipse(5, -62, 8, 9);
	fill(0);
	ellipse(-5, -62, 3, 3);
	ellipse(5, -62, 3, 3);
	fill(255);//chattering teeth
	stroke(40,50,80);
	rect(-5, -55 + (ice < 1 ? sin(t*2.4) : 0), 10, 5, 1);
	line(-2, -55, -2, -50);
	line(2, -55, 2, -50);
	if(blue > 0.4) // frost on the head
	{
		noStroke();
		fill(255,255,255, 255*(blue - 0.4)/0.6);
		arc(0, -64, 25, 20, PI, TWO_PI);
		triangle(-11, -65, -5, -65, -8, -58);
		triangle(4, -65, 10, -65, 8, -59);
	}
	pop();
	
	if(ice > 0) // the block grows up out of the water
	{
		var top = snow.sinkY - 62*ice;
		noStroke();
		fill(160,218,250, 150);
		quad(x - 27, snow.sinkY, x + 27, snow.sinkY, x + 23, top, x - 21, top - 4);
		fill(214,242,255, 170);
		quad(x - 21, top - 4, x + 23, top, x + 15, top - 9, x - 12, top - 11);
		fill(255,255,255, 150);
		quad(x - 20, top + 4, x - 13, top + 4, x - 17, snow.sinkY, x - 23, snow.sinkY);
		stroke(255,255,255, 220*ice);
		line(x + 8, top + 8, x + 15, top + 20);
		line(x + 15, top + 20, x + 10, top + 30);
		noStroke();
		if(t > 74) // it shines once
		{
			var shine = (t - 74)/16;
			if(shine < 1)
			{
				fill(255,255,255, 230*sin(PI*shine));
				quad(x + 12, top - 8, x + 15, top + 4, x + 12, top + 16, x + 9, top + 4);
				quad(x, top + 4, x + 12, top + 1, x + 24, top + 4, x + 12, top + 7);
			}
		}
	}
	drawingContext.restore();
	
	noStroke();
	if(t < 32) // the splash
	{
		var k = t/32;
		fill(200,232,252, 255*(1 - k*k));
		for(var i=-4; i<=4; i++)
		{
			ellipse(x + i*(7 + k*12), snow.sinkY - (70 - abs(i)*10)*4*k*(1-k), 8 - k*2, 10 - k*3);
		}
	}
	for(var i=0; i<3 && ice < 1; i++) // cold breath
	{
		var b = t - 16 - i*13;
		if(b > 0 && b < 30)
		{
			fill(235,246,255, 150 - b*5);
			ellipse(x + 14 + b*0.9, y - 56 - b*0.5, 8 + b*0.6, 6 + b*0.4);
		}
	}
	
	// frost creeps in from the edges of the screen
	if(ice > 0)
	{
		var g = drawingContext.createRadialGradient(width/2, height/2, 300, width/2, height/2, 620);
		g.addColorStop(0, 'rgba(226,243,255,0)');
		g.addColorStop(1, 'rgba(226,243,255,' + 0.75*ice + ')');
		drawingContext.save();
		drawingContext.fillStyle = g;
		drawingContext.fillRect(0, 0, width, height);
		drawingContext.restore();
	}
	pop();
}

function updateThinIce(x, feet) // cracks while the player is on it, breaks after a short time.
{
	for(var i=0; i<snow.thinIce.length; i++)
	{
		var t = snow.thinIce[i];
		if(t.isBroken)
		{
			t.time -= 1;
			if(t.time <= 0 && !isPlummeting) // frozen again.
			{
				t.isBroken = false;
				t.time = 0;
			}
		}
		else if(!isFlying && feet < 2 && isOnThinIce(t, x, gameChar_depth))
		{
			if(floor(t.time) % 14 == 0 && t.time < 50)
			{
				playSound('icecrack', 0.2 + t.time*0.005); // louder and louder
			}
			t.time += 1;
			if(t.time > 55)
			{
				playSound('icebreak', 0.45);
				t.isBroken = true;
				t.time = 300;
				snow.sinkY = gameChar_y + 4;
			}
		}
		else
		{
			t.time = max(0, t.time - 0.5);
		}
	}
}

function updateSled(x, feet)
{
	var sled = snow.sled;
	if(isFlying)
	{
		sled.isRiding = false;
		return;
	}
	if(!sled.isRiding && !sled.isDone && !isPlummeting && abs(x - sled.x) < 34 && gameChar_depth < 30) // catches the player in a jump too
	{
		sled.isRiding = true;
		gameChar_y -= gameChar_depth;
		gameChar_depth = 0;
		playSound('thud', 0.35);
	}
	if(sled.isRiding)
	{
		sled.x = x;
		for(var i=0; i<decorations.length; i++) // crash into a rock.
		{
			if(decorations[i].isCrash && abs(x - decorations[i].x_pos) < 24 && floorPos_y - gameChar_y < 22)
			{
				snow.isHurt = true;
				playSound('thud', 0.5);
			}
		}
		if(x > 8440) // the end of the ride.
		{
			sled.isRiding = false;
			sled.isDone = true;
			snow.speed = 4;
		}
	}
}

function updateIcicles(x) // shake when the player comes close, then fall.
{
	for(var i=0; i<snow.icicles.length; i++)
	{
		var c = snow.icicles[i];
		if(c.wait > 0) // a new one is growing.
		{
			c.wait -= 1;
		}
		else if(c.speed > 0)
		{
			c.speed += 0.5;
			c.y += c.speed;
			if(c.y > floorPos_y && c.y - c.speed <= floorPos_y)
			{
				playNear('shatter', c.x, 0.4);
			}
			if(abs(x - c.x) < 18 && c.y > gameChar_y - 66 && c.y - 60 < gameChar_y)
			{
				snow.isHurt = true;
			}
			if(c.y > height + 60)
			{
				c.y = 135;
				c.speed = 0;
				c.shake = 0;
				c.wait = 160;
			}
		}
		else if(c.shake > 0)
		{
			c.shake += 1;
			if(c.shake > 32)
			{
				c.speed = 1;
			}
		}
		else if(abs(x - c.x) < 75 && !isFlying)
		{
			c.shake = 1;
			playSound('icecrack', 0.3);
		}
	}
}

function updateYeti(x, feet)
{
	var y = snow.yeti;
	if(y.lives <= 0) // beaten, he takes a nap and the ice wall melts.
	{
		snow.gate.melt = min(1, snow.gate.melt + 0.015);
	}
	else if(y.dizzy > 0)
	{
		y.dizzy -= 1;
	}
	else if(abs(x - y.x) < 850 && !isFlying)
	{
		y.x += y.inc;
		if(y.x < 9330 || y.x > 9600)
		{
			y.inc = y.x < 9330 ? 1 : -1;
		}
		y.depth += constrain(gameChar_depth - y.depth, -0.6, 0.6); // follows the player.
		
		y.throwTime += 1;
		if(y.throwTime > 115)
		{
			y.throwTime = 0;
			var side = x < y.x ? -1 : 1;
			snow.snowballs.push({x:y.x + side*45, depth:gameChar_depth, inc:side*4.5, size:30});
		}
	}
	
	// jump on his head.
	if(y.lives > 0 && y.dizzy == 0 && !isFlying && abs(gameChar_depth - y.depth) < 34)
	{
		if(velocityY > 0 && !isGrounded && abs(x - y.x) < 50 && feet > 62 && feet < 112)
		{
			y.lives -= 1;
			y.dizzy = 100;
			y.throwTime = 0;
			velocityY = -11;
			isBouncing = true;
			playSound('thud', 0.55);
			coinSound.play();
			if(y.lives == 0)
			{
				levelcompleteSound.play();
				playSound('sizzle', 0.25); // the ice wall melts
				snow.snowballs = [];
			}
		}
		else if(abs(x - y.x) < 40 && feet < 62)
		{
			snow.isHurt = true;
		}
	}
	
	for(var i=snow.snowballs.length-1; i>=0; i--)
	{
		var b = snow.snowballs[i];
		b.x += b.inc;
		b.size = min(b.size + 0.1, 50); // grows while it rolls.
		if(abs(x - b.x) < b.size/2 + 6 && abs(gameChar_depth - b.depth) < 18 && feet < b.size*0.8)
		{
			snow.isHurt = true;
		}
		if(b.x < 8620 || b.x > snow.gate.x - 20)
		{
			snow.snowballs.splice(i, 1);
		}
	}
}

// ------------------------------
// Evil snowmen and frozen robots
// ------------------------------
function createSnowman(x, depth)
{
	return {x:x, depth:depth, home_x:x, home_depth:depth, inc:1, isAngry:false, beaten:0, rest:0};
}

function updateSnowmen(x, feet)
{
	for(var i=0; i<snow.snowmen.length; i++)
	{
		var m = snow.snowmen[i];
		if(m.beaten > 0)
		{
			m.beaten += 1;
			continue;
		}
		if(m.rest > 0) // stops for a moment after a hit.
		{
			m.rest -= 1;
			continue;
		}
		// they chase the player, but never go far from home.
		m.isAngry = !isFlying && abs(x - m.x) < 165 && abs(x - m.home_x) < 330;
		if(m.isAngry)
		{
			m.inc = x < m.x ? -1 : 1;
			if(abs(x - m.x) > 3)
			{
				m.x += m.inc*1.5;
			}
			m.depth += constrain(gameChar_depth - m.depth, -0.9, 0.9);
		}
		else
		{
			if(m.x > m.home_x + 35)
			{
				m.inc = -1;
			}
			else if(m.x < m.home_x - 35)
			{
				m.inc = 1;
			}
			m.x += m.inc*0.7;
			m.depth += constrain(m.home_depth - m.depth, -0.6, 0.6);
		}
		m.x = constrain(m.x, outOfReach.x_pos + 40, LAKE_LEFT - 40);
		if(abs(x - m.x) < 28 && abs(gameChar_depth - m.depth) < 15 && feet < 66 && snow.safe == 0 && !isFlying)
		{
			loseEnergy(20, m.x);
			m.rest = 55;
		}
	}
}

function drawSnowman(m)
{
	push();
	translate(m.x, floorPos_y + m.depth);
	noStroke();
	fill(110,130,176,160);
	ellipse(0, 0, 66, 12);
	if(m.beaten > 0)
	{
		var t = min(m.beaten, 60);
		fill(214,226,244);
		ellipse(-10, -7, 50, 22);
		ellipse(18, -5, 34, 16);
		if(t < 60) // chopped: the head flies off and the middle slides away.
		{
			var side = m.hitFrom;
			fill(206,220,242, 255 - t*4);
			push();
			translate(side*t*1.4, -48 + t*t*0.02);
			rotate(side*t*0.05);
			arc(0, 0, 38, 36, PI, TWO_PI);
			arc(4, 5, 38, 36, 0, PI);
			pop();
			push();
			translate(side*t*2.6, -76 - t*3.4 + t*t*0.09);
			rotate(side*t*0.2);
			drawSnowmanHead(255 - t*4);
			pop();
		}
		pop();
		return;
	}
	var hop = m.isAngry ? -abs(5*sin(frameCount*0.25)) : 0;
	translate(0, hop);
	scale(m.inc, 1); // looks where it goes.
	stroke(92,112,160);
	fill(206,220,242);
	ellipse(0, -19, 52, 44);
	ellipse(0, -48, 38, 36);
	stroke(48,30,26); // claws
	strokeWeight(4);
	var reach = m.isAngry ? 5*sin(frameCount*0.3) - 8 : 6;
	line(12, -52, 38, -58 + reach);
	line(-14, -52, -36, -58 - reach);
	strokeWeight(2);
	for(var i=-1; i<=1; i++)
	{
		line(38, -58 + reach, 49, -58 + reach + i*8);
		line(-36, -58 - reach, -46, -58 - reach + i*8);
	}
	strokeWeight(1);
	line(-8, -60, 2, -48); // a crack in the ice
	line(2, -48, -4, -38);
	noStroke();
	fill(150,24,34);
	rect(-16, -65, 32, 7, 3);
	triangle(-14, -61, -5, -61, -20, -40);
	translate(0, -76);
	drawSnowmanHead(255);
	pop();
}

function drawSnowmanHead(see)
{
	noStroke();
	fill(66,42,38, see); // horns
	triangle(-15, -8, -5, -14, -22, -31);
	triangle(15, -8, 5, -14, 22, -31);
	fill(206,220,242, see);
	ellipse(0, 0, 34, 32);
	fill(255,50,40, see*0.3); // glowing eyes
	ellipse(-6, -4, 17, 15);
	ellipse(8, -4, 17, 15);
	fill(255,44,30, see);
	triangle(-13, -9, -1, -3, -11, 1);
	triangle(15, -9, 3, -3, 13, 1);
	fill(255,236,120, see);
	ellipse(-8, -3, 3, 4);
	ellipse(10, -3, 3, 4);
	fill(34,12,22, see); // mouth with sharp teeth
	arc(1, 4, 24, 18, 0, PI);
	fill(250,250,255, see);
	triangle(-9, 4, -4, 4, -6.5, 9);
	triangle(-3, 4, 2, 4, -0.5, 10);
	triangle(3, 4, 8, 4, 5.5, 9);
}

function createIceRobot(x, low, high, speed) // low and high = how far above the path it flies.
{
	return {x:x, low:low, high:high, up:low, inc:speed, beaten:0};
}

function updateRobots(x, feet)
{
	for(var i=0; i<snow.robots.length; i++)
	{
		var b = snow.robots[i];
		if(b.beaten > 0)
		{
			b.beaten += 1;
			continue;
		}
		b.up += b.inc;
		if((b.up > b.high && b.inc > 0) || (b.up < b.low && b.inc < 0))
		{
			b.inc *= -1;
		}
		if(abs(x - b.x) < 30 && gameChar_depth < 30 && b.up + 17 > feet && b.up - 17 < feet + 66)
		{
			snow.isHurt = true;
		}
	}
}

function drawIceRobot(b) // the flying robot from level 1, frozen.
{
	if(b.beaten > 40)
	{
		return;
	}
	push();
	translate(b.x, floorPos_y - b.up);
	if(b.beaten > 0) // broken into pieces of ice
	{
		noStroke();
		for(var i=0; i<8; i++)
		{
			fill(170,220,246, 255 - b.beaten*6);
			var a = i*PI/4;
			var far = b.beaten*2.6;
			var x = cos(a)*far;
			var y = sin(a)*far + b.beaten*b.beaten*0.06;
			triangle(x - 8, y + 5, x + 8, y + 4, x + 2, y - 9);
		}
		pop();
		return;
	}
	var flap = 7*sin(frameCount*0.3);
	stroke(110,170,214);
	fill(214,240,255,225); // icy wings
	triangle(-18, -4, -50, -22 + flap, -38, 0);
	triangle(-18, -2, -42, 8 + flap*0.5, -26, 8);
	triangle(18, -4, 50, -22 + flap, 38, 0);
	triangle(18, -2, 42, 8 + flap*0.5, 26, 8);
	stroke(50,96,150);
	fill(120,190,232);
	ellipse(0, 0, 45, 45);
	fill(38,70,122);
	rect(-16, -10, 32, 23, 5);
	fill(120,250,255);
	ellipse(-7, -2, 8, 8);
	ellipse(7, -2, 8, 8);
	ellipse(0, -10, 8, 8);
	for(var i=-2; i<=2; i++)
	{
		line(i*4, 6, i*4, 8);
	}
	noStroke();
	fill(248,252,255); // snow on top, icicles below
	arc(0, -9, 40, 30, PI, TWO_PI);
	fill(206,238,255);
	triangle(-13, 17, -5, 20, -9, 33);
	triangle(-4, 21, 4, 21, 0, 38);
	triangle(5, 20, 13, 17, 9, 31);
	pop();
}

// ------------------------------
// The sword
// ------------------------------
function swingSword() // the S key
{
	if(level == 2 && hasSword && snow.swing == 0 && gameState == 'playing' && !isPlummeting && snow.cold == 0)
	{
		snow.swing = 18;
		playSound('swing', 0.35);
	}
}

function updateSword(x, feet)
{
	if(isLeft != isRight)
	{
		snow.facing = isLeft ? -1 : 1;
	}
	if(snow.sled.isRiding)
	{
		snow.facing = 1;
	}
	if(snow.swing == 0)
	{
		return;
	}
	snow.swing -= 1;
	
	for(var i=0; i<snow.snowmen.length; i++)
	{
		var m = snow.snowmen[i];
		if(m.beaten == 0 && isInSwordReach(x, m.x) && abs(gameChar_depth - m.depth) < 34 && feet < 80)
		{
			m.beaten = 1;
			m.hitFrom = snow.facing;
			playSound('chop', 0.5);
			for(var j=0; j<collectables.length; j++) // it drops a coin.
			{
				if(collectables[j].snowman === i)
				{
					collectables[j].x_pos = min(m.x + snow.facing*20, LAKE_LEFT - 20);
					collectables[j].y_pos = floorPos_y + m.depth - 12;
				}
			}
		}
	}
	for(var i=0; i<snow.robots.length; i++)
	{
		var b = snow.robots[i];
		if(b.beaten == 0 && isInSwordReach(x, b.x) && gameChar_depth < 34 && abs(feet + 40 - b.up) < 60)
		{
			b.beaten = 1;
			playSound('shatter', 0.45);
		}
	}
}

function isInSwordReach(x, enemy_x)
{
	var away = (enemy_x - x)*snow.facing;
	return away > -15 && away < 85;
}

function drawSword(angle) // drawn from the handle at 0,0, pointing up.
{
	push();
	rotate(angle);
	stroke(70,96,140);
	fill(206,232,250);
	quad(-5, -8, 5, -8, 4, -52, -4, -52);
	triangle(-4, -52, 4, -52, 0, -64);
	noStroke();
	fill(255);
	rect(-1, -50, 2, 40);
	fill(255,206,80);
	rect(-12, -10, 24, 5, 2);
	fill(110,60,40);
	rect(-3, -5, 6, 14, 2);
	fill(255,206,80);
	ellipse(0, 10, 8, 8);
	pop();
}

function drawPlayerSword()
{
	if(!hasSword || isPlummeting)
	{
		return;
	}
	push();
	translate(gameChar_x + snow.facing*15, gameChar_y - 30);
	scale(snow.facing, 1);
	if(snow.swing > 0)
	{
		var t = 1 - snow.swing/18;
		noFill(); // the shine behind the blade
		stroke(220,244,255, 200 - t*170);
		strokeWeight(10);
		arc(0, 0, 112, 112, -HALF_PI - 0.6, -HALF_PI - 0.5 + t*2.7);
		strokeWeight(1);
		drawSword(-0.6 + t*2.7);
	}
	else
	{
		drawSword(0.45);
	}
	pop();
}

// ------------------------------
// The cabin
// ------------------------------
function isAtDoor()
{
	return level == 2 && !snow.sled.isRiding && gameChar_depth < 4 && abs(gameChar_x - scrollPos - DOOR_X) < 30;
}

function isAtIgloo()
{
	return level == 2 && gameChar_depth < 4 && abs(gameChar_x - scrollPos - IGLOO_X) < 30;
}

function updateDoor(x)
{
	if(!keyIsDown(UP_ARROW))
	{
		snow.doorWait = false;
	}
	if(((isAtDoor() && houseKey) || isAtIgloo()) && isGrounded && !isFlying && !snow.doorWait && !snow.isHurt && keyIsDown(UP_ARROW))
	{
		snow.isInside = true;
		snow.isInIgloo = isAtIgloo();
		snow.doorWait = true;
		snow.outside_x = gameChar_x;
		snow.usedKit = false; // always a fresh kit and a fresh cup
		snow.usedCocoa = false;
		snow.push = 0;
		gameChar_x = 190;
		gameChar_y = ROOM_FLOOR;
		gameChar_depth = 0;
		velocityY = 0;
		playSound(snow.isInIgloo ? 'chop' : 'door', snow.isInIgloo ? 0.25 : 0.45); // snowy steps in the igloo
	}
}

function leaveCabin()
{
	snow.isInside = false;
	playSound(snow.isInIgloo ? 'chop' : 'door', snow.isInIgloo ? 0.25 : 0.45);
	snow.isInIgloo = false;
	snow.safe = 100; // time to look around outside
	snow.healTime = 0;
	snow.energy = max(snow.energy, snow.healTo);
	snow.doorWait = true;
	snow.speed = 0;
	snow.swing = 0;
	gameChar_x = snow.outside_x;
	gameChar_y = floorPos_y;
	velocityY = 0;
	isGrounded = true;
	isFalling = false;
}

function playInCabin() // the whole game while the player is in the house or the igloo.
{
	// moving
	if(isLeft != isRight)
	{
		snow.facing = isLeft ? -1 : 1;
		gameChar_x = constrain(gameChar_x + snow.facing*4, 105, width - 60);
	}
	var isAtExit = abs(gameChar_x - 130) < 36;
	if(!keyIsDown(UP_ARROW))
	{
		snow.doorWait = false;
	}
	isGrounded = gameChar_y >= ROOM_FLOOR;
	if(isGrounded)
	{
		gameChar_y = ROOM_FLOOR;
		velocityY = 0;
		if(keyIsDown(32) || (keyIsDown(UP_ARROW) && !isAtExit && !snow.doorWait))
		{
			velocityY = -JUMP_SPEED;
			isGrounded = false;
			jumpSound.play();
		}
	}
	else
	{
		velocityY += GRAVITY;
	}
	gameChar_y = min(gameChar_y + velocityY, ROOM_FLOOR);
	isFalling = !isGrounded;
	snow.swing = max(0, snow.swing - 1);
	
	if(!snow.isInIgloo && !hasSword && abs(gameChar_x - 760) < 34)
	{
		hasSword = true;
		snow.message = 200;
		levelcompleteSound.play();
	}
	
	if(snow.isInIgloo)
	{
		takeIglooKey();
		drawIglooRoom();
	}
	else
	{
		updateHealing();
		drawRoom();
	}
	for(var i=0; i<collectables.length; i++)
	{
		var c = collectables[i];
		if(c.inRoom && !c.isFound && (c.inIgloo == true) == snow.isInIgloo)
		{
			drawCollectable(c);
			if(abs(gameChar_x - c.x_pos) < 28 && c.y_pos > gameChar_y - 82 && c.y_pos < gameChar_y + 12)
			{
				c.isFound = true;
				game_score += 1;
				coinSound.play();
			}
		}
	}
	stroke(50);
	drawGameChar();
	drawWounds();
	drawPlayerSword();
	drawHealing();
	
	if(snow.isInIgloo)
	{
		if(snow.keyTime > 0)
		{
			drawHint(700, 196, "You got the igloo key! It opens a chest in Level 3");
		}
		else if(!snow.hasIglooKey)
		{
			drawHint(790, 250, "Jump to get the key!");
		}
	}
	else
	{
		drawHouseHints();
	}
	if(isAtExit)
	{
		drawHint(130, 300, "Press Up to go out");
	}
	if(snow.hasIglooKey)
	{
		push();
		translate(36, 78);
		drawKey();
		pop();
	}
	fill(255);
	noStroke();
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	if(!snow.isInIgloo)
	{
		drawEnergyBar();
	}
	checkPlayerDie(); // draws the lives.
	
	if(isAtExit && isGrounded && !snow.doorWait && keyIsDown(UP_ARROW))
	{
		leaveCabin();
	}
}

function drawHouseHints()
{
	if(snow.message > 0)
	{
		snow.message -= 1;
		drawHint(gameChar_x, 250, "You got the sword! Press S to swing it");
	}
	else if(!hasSword)
	{
		drawHint(760, 262, "Take the sword!");
	}
	if(snow.energy < 100 && snow.healTime == 0 && !snow.usedKit)
	{
		drawHint(645, 330, "First aid kit: heals you");
	}
	if(snow.energy < 100 && snow.healTime == 0 && !snow.usedCocoa)
	{
		drawHint(300, 330, "Hot cocoa: some energy");
	}
}

function drawGlow(x, y, size, red, green, blue, strength) // soft light, bright in the middle.
{
	var g = drawingContext.createRadialGradient(x, y, 0, x, y, size);
	g.addColorStop(0, 'rgba(' + red + ',' + green + ',' + blue + ',' + strength + ')');
	g.addColorStop(1, 'rgba(' + red + ',' + green + ',' + blue + ',0)');
	drawingContext.save();
	drawingContext.fillStyle = g;
	drawingContext.fillRect(x - size, y - size, size*2, size*2);
	drawingContext.restore();
}

function drawRoom()
{
	var f = 8*sin(frameCount*0.3); // the fire flickers
	
	noStroke();
	background(134,84,54);
	for(var y=22; y<ROOM_FLOOR; y+=38) // log walls, lighter on top of every log
	{
		fill(150,97,62);
		rect(0, y, width, 12);
		fill(104,63,41);
		rect(0, y + 34, width, 4);
	}
	fill(92,54,36);//wooden panel along the bottom of the wall
	rect(0, ROOM_FLOOR - 62, width, 62);
	fill(118,72,46);
	for(var x=6; x<width; x+=48)
	{
		rect(x, ROOM_FLOOR - 52, 40, 46, 3);
	}
	fill(74,43,30);
	rect(0, ROOM_FLOOR - 66, width, 7);
	
	fill(182,124,76);//floor
	rect(0, ROOM_FLOOR, width, height - ROOM_FLOOR);
	fill(150,98,58);
	for(var i=0; i<4; i++)
	{
		rect(0, ROOM_FLOOR + 4 + i*25, width, 3);
		for(var x=(i%2)*90; x<width; x+=180)
		{
			rect(x, ROOM_FLOOR + 4 + i*25, 3, 25);
		}
	}
	
	drawRoomRug();
	drawRoomWindow();
	drawRoomDoor();
	drawFireplace(f);
	drawRoomShelf();
	drawRoomBed();
	
	fill(70,41,29);//roof beams
	rect(0, 0, width, 24);
	fill(94,57,39);
	rect(0, 18, width, 6);
	drawFairyLights();
	
	drawCocoaTable();
	drawFirstAid();
	drawSwordStone();
	drawCat(420, ROOM_FLOOR + 44);
	
	drawGlow(530, ROOM_FLOOR - 40, 430 + f*3, 255, 160, 70, 0.34); // light from the fire
}

function drawRoomRug()
{
	noStroke();
	fill(140,34,46);
	ellipse(560, ROOM_FLOOR + 50, 470, 56);
	fill(236,190,108);
	ellipse(560, ROOM_FLOOR + 50, 420, 46);
	fill(178,48,58);
	ellipse(560, ROOM_FLOOR + 50, 392, 40);
	fill(248,232,200);
	for(var i=0; i<18; i++) // pattern
	{
		var a = TWO_PI*i/18;
		ellipse(560 + 168*cos(a), ROOM_FLOOR + 50 + 15*sin(a), 11, 5);
	}
	fill(236,190,108);
	ellipse(560, ROOM_FLOOR + 50, 190, 18);
	fill(38,92,92);
	ellipse(560, ROOM_FLOOR + 50, 160, 13);
}

function drawRoomWindow()
{
	fill(70,41,29);
	rect(228, 158, 128, 128, 5);
	fill(24,38,96);
	rect(238, 168, 108, 108);
	fill(52,84,156);
	rect(238, 226, 108, 50);
	fill(252,246,214);//moon
	ellipse(322, 192, 24, 24);
	fill(32,58,76);//pines outside
	triangle(246, 262, 278, 262, 262, 212);
	triangle(268, 264, 296, 264, 282, 228);
	fill(226,238,252);
	ellipse(292, 278, 130, 30);
	fill(255);
	for(var i=0; i<14; i++)
	{
		ellipse(242 + (i*37)%100, 170 + (i*29 + frameCount*0.7)%100, 3, 3);
	}
	fill(134,84,54);//covers the snow under the frame
	rect(228, 286, 128, 10);
	fill(94,57,39);
	rect(289, 168, 6, 108);
	rect(238, 218, 108, 6);
	rect(220, 276, 144, 12, 3);
	
	fill(184,46,58);//curtains
	quad(222, 156, 262, 156, 244, 226, 222, 278);
	quad(362, 156, 322, 156, 340, 226, 362, 278);
	fill(214,72,78);
	quad(230, 156, 240, 156, 234, 236, 228, 254);
	quad(354, 156, 344, 156, 350, 236, 356, 254);
	fill(255,206,96);
	rect(221, 224, 24, 6, 3);
	rect(339, 224, 24, 6, 3);
	rect(210, 148, 164, 8, 4);
	ellipse(210, 152, 13, 13);
	ellipse(374, 152, 13, 13);
}

function drawWreath(x, y, size)
{
	push();
	translate(x, y);
	scale(size);
	noFill();
	stroke(28,96,60);
	strokeWeight(11);
	ellipse(0, 0, 40, 40);
	stroke(52,134,80);
	strokeWeight(4);
	ellipse(0, -1, 42, 42);
	strokeWeight(1);
	noStroke();
	fill(222,48,58);
	for(var i=0; i<6; i++)
	{
		ellipse(20*cos(i*1.05), 20*sin(i*1.05), 6, 6);
	}
	triangle(0, 20, -13, 13, -12, 28);//bow
	triangle(0, 20, 13, 13, 12, 28);
	fill(255,206,96);
	ellipse(0, 20, 7, 7);
	pop();
}

function drawRoomDoor()
{
	fill(70,41,29);
	rect(78, ROOM_FLOOR - 160, 104, 160, 5);
	fill(158,46,48);
	rect(88, ROOM_FLOOR - 150, 84, 150, 3);
	fill(132,34,40);
	rect(98, ROOM_FLOOR - 60, 64, 48, 3);
	rect(98, ROOM_FLOOR - 140, 64, 70, 3);
	fill(255,206,96);
	ellipse(163, ROOM_FLOOR - 68, 10, 10);
	drawWreath(130, ROOM_FLOOR - 106, 1);
	fill(92,118,82);//door mat
	rect(84, ROOM_FLOOR + 3, 92, 9, 4);
	
	fill(94,57,39);//coat hooks
	rect(16, ROOM_FLOOR - 176, 54, 8, 3);
	fill(50,92,150);
	quad(24, ROOM_FLOOR - 168, 50, ROOM_FLOOR - 168, 58, ROOM_FLOOR - 92, 16, ROOM_FLOOR - 92);
	fill(226,72,70);//scarf
	rect(44, ROOM_FLOOR - 170, 11, 62, 3);
	fill(250,240,220);
	rect(44, ROOM_FLOOR - 146, 11, 6);
	rect(44, ROOM_FLOOR - 126, 11, 6);
}

function drawFireplace(f)
{
	fill(118,116,130);
	rect(472, 24, 116, 170);
	rect(438, 190, 184, ROOM_FLOOR - 190, 6);
	for(var i=0; i<24; i++) // stones
	{
		var row = floor(i/4);
		fill([140,132,146][i%3], [136,126,140][i%3], [150,140,152][i%3]);
		if(row < 3)
		{
			rect(444 + (i%4)*45 - (row%2)*4, 200 + row*32, 39, 26, 7);
		}
		else if(i % 4 < 2)
		{
			rect(478 + (i%4)*54, 34 + (row - 3)*48, 48, 40, 7);
		}
	}
	for(var i=0; i<4; i++)
	{
		fill(134,130,146);
		rect(441, 300 + i*44, 26, 36, 6);
		rect(593, 300 + i*44, 26, 36, 6);
	}
	fill(30,18,20);
	arc(530, ROOM_FLOOR - 78, 122, 110, PI, TWO_PI);
	rect(469, ROOM_FLOOR - 79, 122, 79);
	
	fill(94,57,39);//shelf over the fire
	rect(422, 178, 216, 17, 4);
	fill(120,74,48);
	rect(422, 178, 216, 5, 3);
	fill(28,96,60);//pine branches
	for(var i=0; i<14; i++)
	{
		triangle(426 + i*15, 194, 444 + i*15, 194, 435 + i*15, 208 + (i%3)*4);
	}
	fill(222,48,58);
	for(var i=0; i<7; i++)
	{
		ellipse(440 + i*30, 198, 7, 7);
	}
	
	fill(150,102,64);//clock
	rect(508, 128, 44, 50, 10);
	fill(252,244,220);
	ellipse(530, 152, 34, 34);
	stroke(60,36,28);
	strokeWeight(2);
	line(530, 152, 530 + 11*sin(frameCount*0.01), 152 - 11*cos(frameCount*0.01));
	line(530, 152, 530 + 7*sin(frameCount*0.001), 152 - 7*cos(frameCount*0.001));
	strokeWeight(1);
	noStroke();
	for(var i=0; i<4; i++) // candles
	{
		var x = [444, 466, 590, 612][i];
		var tall = [30, 20, 20, 30][i];
		fill(250,242,222);
		rect(x, 178 - tall, 9, tall, 2);
		fill(255,190,70);
		ellipse(x + 4.5, 172 - tall, 6, 11 + sin(frameCount*0.3 + i));
		drawGlow(x + 4.5, 172 - tall, 34, 255, 200, 100, 0.4);
	}
	for(var i=0; i<3; i++) // socks
	{
		var x = [452, 600, 480][i];
		if(i == 2)
		{
			continue;
		}
		fill([200,46,120][i], [52,110,60][i], [62,74,120][i]);
		rect(x - 7, 212, 15, 34, 3);
		ellipse(x + 5, 246, 26, 15);
		fill(255);
		rect(x - 9, 207, 19, 9, 3);
	}
	
	// the fire
	fill(84,52,34);
	push();
	translate(530, ROOM_FLOOR - 10);
	rotate(0.12);
	rect(-44, -6, 88, 12, 6);
	rotate(-0.24);
	rect(-44, -6, 88, 12, 6);
	pop();
	for(var i=-1; i<=1; i++)
	{
		var bend = 7*sin(frameCount*0.23 + i*2);
		fill(255,104,40);
		triangle(512 + i*22, ROOM_FLOOR - 10, 548 + i*22, ROOM_FLOOR - 10, 530 + i*20 + bend, ROOM_FLOOR - 76 - f + abs(i)*24);
		fill(255,182,54);
		triangle(518 + i*20, ROOM_FLOOR - 10, 542 + i*20, ROOM_FLOOR - 10, 530 + i*18 - bend*0.6, ROOM_FLOOR - 54 + abs(i)*16);
	}
	fill(255,242,160);
	triangle(518, ROOM_FLOOR - 10, 542, ROOM_FLOOR - 10, 530 + f*0.4, ROOM_FLOOR - 38);
	for(var i=0; i<5; i++) // sparks
	{
		var t = (frameCount + i*17) % 80;
		fill(255,200,90, 230 - t*3);
		ellipse(502 + i*14 + 5*sin(t*0.12 + i), ROOM_FLOOR - 24 - t*0.9, 3, 3);
	}
	fill(150,146,160);
	rect(452, ROOM_FLOOR - 5, 156, 9, 4);
}

function drawRoomShelf() // books and a plant, above the sword.
{
	fill(94,57,39);
	rect(690, 206, 142, 10, 3);
	rect(704, 216, 7, 12);
	rect(810, 216, 7, 12);
	var tall = [40, 34, 44, 37, 42, 32];
	for(var i=0; i<6; i++)
	{
		fill([188,46,230,70,150,222][i], [58,104,170,130,74,110][i], [62,150,70,92,140,62][i]);
		rect(700 + i*12, 206 - tall[i], 11, tall[i], 2);
		fill(255,255,255,110);
		rect(702 + i*12, 214 - tall[i], 7, 3);
	}
	fill(206,108,72);
	quad(790, 184, 818, 184, 813, 206, 795, 206);
	fill(58,140,78);
	ellipse(804, 174, 14, 28);
	ellipse(793, 178, 24, 13);
	ellipse(815, 178, 24, 13);
	fill(84,172,98);
	ellipse(799, 168, 10, 20);
}

function drawRoomBed()
{
	fill(255,206,96);//picture of the mountains
	rect(880, 196, 112, 82, 4);
	fill(140,196,232);
	rect(888, 204, 96, 66);
	fill(255,226,130);
	ellipse(966, 220, 15, 15);
	fill(98,122,168);
	triangle(890, 270, 950, 270, 920, 220);
	triangle(928, 270, 982, 270, 958, 232);
	fill(245,250,255);
	triangle(911, 235, 929, 235, 920, 220);
	
	fill(94,57,39);
	rect(850, ROOM_FLOOR - 82, 14, 82, 4);
	rect(1002, ROOM_FLOOR - 116, 16, 116, 4);
	ellipse(857, ROOM_FLOOR - 84, 18, 18);
	ellipse(1010, ROOM_FLOOR - 118, 20, 20);
	rect(856, ROOM_FLOOR - 36, 154, 18);
	fill(250,246,238);
	rect(860, ROOM_FLOOR - 50, 146, 18, 4);
	fill(252,252,255);//pillow
	rect(958, ROOM_FLOOR - 78, 46, 30, 10);
	for(var i=0; i<10; i++) // patchwork blanket
	{
		var k = (i%5 + floor(i/5)) % 4;
		fill([200,52,236,60][k], [62,98,184,140][k], [72,160,96,120][k]);
		rect(860 + (i%5)*20, ROOM_FLOOR - 70 + floor(i/5)*22, 20, 22);
		fill(255,255,255,90);
		rect(867 + (i%5)*20, ROOM_FLOOR - 62 + floor(i/5)*22, 6, 6);
	}
	fill(250,246,238);
	rect(956, ROOM_FLOOR - 70, 8, 44, 3);
}

function drawFairyLights()
{
	var from = [0, 588];
	var to = [472, 1024];
	for(var j=0; j<2; j++)
	{
		var pieces = 12;
		var oldX = from[j];
		var oldY = 92;
		for(var i=1; i<=pieces; i++)
		{
			var x = from[j] + (to[j] - from[j])*i/pieces;
			var y = 92 + 26*sin(PI*((i/pieces*2) % 1));
			stroke(40,60,44);
			strokeWeight(2);
			line(oldX, oldY, x, y);
			strokeWeight(1);
			noStroke();
			oldX = x;
			oldY = y;
			var k = i % 4;
			var isOn = sin(frameCount*0.05 + i*1.7) > -0.5;
			if(isOn)
			{
				drawGlow(x, y + 7, 24, [255,255,120,120][k], [110,214,230,190][k], [110,90,140,255][k], 0.6);
			}
			fill([255,255,120,120][k], [110,214,230,190][k], [110,90,140,255][k], isOn ? 255 : 120);
			ellipse(x, y + 7, 9, 13);
		}
	}
}

function drawCocoaTable() // the hot cocoa gives a bit of energy.
{
	noStroke();
	fill(40,22,16,70);
	ellipse(292, ROOM_FLOOR + 2, 108, 10);
	fill(94,57,39);
	rect(252, ROOM_FLOOR - 40, 8, 40);
	rect(324, ROOM_FLOOR - 40, 8, 40);
	fill(150,102,64);
	rect(240, ROOM_FLOOR - 48, 104, 11, 4);
	fill(248,232,200);//cloth
	quad(262, ROOM_FLOOR - 48, 322, ROOM_FLOOR - 48, 314, ROOM_FLOOR - 28, 270, ROOM_FLOOR - 28);
	fill(214,72,78);
	rect(270, ROOM_FLOOR - 33, 44, 3);
	fill(214,164,100);//biscuits
	ellipse(322, ROOM_FLOOR - 52, 22, 7);
	ellipse(322, ROOM_FLOOR - 56, 17, 6);
	if(!snow.usedCocoa)
	{
		if(snow.energy < 100)
		{
			drawGlow(290, ROOM_FLOOR - 62, 64 + 8*sin(frameCount*0.08), 255, 220, 140, 0.6);
		}
		noFill();
		stroke(222,62,66);
		strokeWeight(4);
		ellipse(302, ROOM_FLOOR - 59, 13, 13);
		strokeWeight(1);
		noStroke();
		fill(222,62,66);
		rect(278, ROOM_FLOOR - 70, 24, 22, 4);
		fill(255);
		ellipse(284, ROOM_FLOOR - 71, 10, 8);//marshmallows
		ellipse(294, ROOM_FLOOR - 72, 10, 8);
		for(var i=0; i<3; i++) // steam
		{
			var t = (frameCount*0.5 + i*14) % 42;
			fill(255,255,255, 120 - t*2.8);
			ellipse(290 + 5*sin(t*0.15 + i), ROOM_FLOOR - 78 - t, 7 + t*0.12, 9);
		}
	}
}

function drawFirstAid() // the kit heals everything.
{
	noStroke();
	fill(40,22,16,70);
	ellipse(664, ROOM_FLOOR + 2, 84, 10);
	fill(120,74,48);//small cupboard
	rect(630, ROOM_FLOOR - 54, 68, 54, 4);
	fill(150,102,64);
	rect(626, ROOM_FLOOR - 58, 76, 9, 3);
	rect(637, ROOM_FLOOR - 43, 25, 35, 3);
	rect(666, ROOM_FLOOR - 43, 25, 35, 3);
	fill(255,206,96);
	ellipse(658, ROOM_FLOOR - 26, 5, 5);
	ellipse(670, ROOM_FLOOR - 26, 5, 5);
	if(!snow.usedKit)
	{
		if(snow.energy < 100)
		{
			drawGlow(664, ROOM_FLOOR - 76, 82 + 10*sin(frameCount*0.08), 130, 255, 170, 0.6);
		}
		noFill();
		stroke(120,24,32);
		strokeWeight(4);
		arc(664, ROOM_FLOOR - 92, 22, 16, PI, TWO_PI);
		strokeWeight(1);
		noStroke();
		fill(220,48,56);
		rect(638, ROOM_FLOOR - 92, 52, 34, 6);
		fill(186,34,44);
		rect(638, ROOM_FLOOR - 66, 52, 8, 4);
		fill(255);
		ellipse(664, ROOM_FLOOR - 75, 25, 25);
		fill(220,48,56);
		rect(661, ROOM_FLOOR - 84, 6, 18);
		rect(655, ROOM_FLOOR - 78, 18, 6);
	}
}

function drawSwordStone()
{
	noStroke();
	fill(124,126,140);
	quad(720, ROOM_FLOOR, 734, ROOM_FLOOR - 34, 786, ROOM_FLOOR - 34, 800, ROOM_FLOOR);
	fill(98,100,114);
	quad(772, ROOM_FLOOR - 34, 786, ROOM_FLOOR - 34, 800, ROOM_FLOOR, 776, ROOM_FLOOR);
	fill(76,146,84);//moss
	ellipse(738, ROOM_FLOOR - 4, 30, 9);
	ellipse(782, ROOM_FLOOR - 33, 16, 6);
	if(!hasSword)
	{
		drawGlow(760, ROOM_FLOOR - 74, 100 + 8*sin(frameCount*0.06), 150, 220, 255, 0.55);
		push();
		translate(760, ROOM_FLOOR - 92);
		scale(1.2);
		drawSword(PI);
		pop();
	}
}

function drawCat(x, y) // asleep by the fire
{
	var breath = 1.5*sin(frameCount*0.04);
	push();
	translate(x, y);
	noStroke();
	fill(60,20,24,70);
	ellipse(0, 3, 76, 10);
	fill(236,148,66);
	ellipse(0, -11 - breath/2, 62, 28 + breath);
	noFill();
	stroke(236,148,66);
	strokeWeight(8);
	arc(8, -5, 62, 18, 0, PI*0.75);
	strokeWeight(3);
	stroke(196,108,42);
	line(2, -24 - breath, 0, -14);
	line(12, -23 - breath, 11, -13);
	line(-8, -23 - breath, -10, -14);
	strokeWeight(1);
	noStroke();
	fill(246,164,82);
	ellipse(-25, -13, 27, 23);
	triangle(-36, -19, -26, -23, -35, -31);
	triangle(-24, -23, -14, -19, -16, -31);
	fill(255,214,190);
	ellipse(-27, -9, 11, 8);
	stroke(90,46,24);
	noFill();
	arc(-31, -14, 6, 4, 0, PI);
	arc(-21, -14, 6, 4, 0, PI);
	noStroke();
	fill(255,255,255, 170);
	textSize(13);
	var z = (frameCount*0.3) % 40;
	text("z", -14 + z*0.3, -34 - z*0.6);
	text("z", -4 + z*0.3, -48 - z*0.5);
	pop();
}

// ------------------------------
// Energy: the snowmen hurt the player bit by bit.
// ------------------------------
function loseEnergy(amount, from_x)
{
	if(snow.safe > 0 || isFlying || isPlummeting)
	{
		return;
	}
	snow.energy = max(0, snow.energy - amount);
	snow.safe = 70; // a moment to get away
	snow.push = gameChar_x - scrollPos < from_x ? -8 : 8;
	snow.hits.push({x:gameChar_x - scrollPos, y:gameChar_y - 84, time:0, words:"-" + amount});
	playSound('hurt', 0.45);
	if(snow.energy == 0)
	{
		snow.isHurt = true;
	}
}

function updateEnergy()
{
	snow.safe = max(0, snow.safe - 1);
	if(abs(snow.push) > 0.5) // knocked back
	{
		if(!isFlying && gameChar_x - scrollPos + snow.push > outOfReach.x_pos + 20 && canWalk(snow.push, 0))
		{
			moveWorld(snow.push);
		}
		snow.push *= 0.82;
	}
}

function healPlayer(amount)
{
	snow.healTo = min(100, snow.energy + amount);
	snow.healTime = 70;
	playSound('heal', 0.4);
}

function updateHealing() // in the cabin
{
	if(snow.healTime > 0)
	{
		snow.healTime -= 1;
		snow.energy = min(snow.healTo, snow.energy + 2);
		return;
	}
	if(snow.energy < 100 && !snow.usedKit && abs(gameChar_x - 664) < 26)
	{
		snow.usedKit = true;
		healPlayer(100);
	}
	else if(snow.energy < 100 && !snow.usedCocoa && abs(gameChar_x - 290) < 26)
	{
		snow.usedCocoa = true;
		healPlayer(40);
	}
}

function drawHealing() // green crosses going up around the player.
{
	if(snow.healTime > 0)
	{
		drawGlow(gameChar_x, gameChar_y - 36, 90, 130, 255, 170, 0.5*sin(PI*snow.healTime/70));
		noStroke();
		for(var i=0; i<7; i++)
		{
			var t = (70 - snow.healTime + i*10) % 70;
			fill(90,230,130, 255 - t*3.4);
			var x = gameChar_x - 36 + i*12 + 5*sin(t*0.1 + i);
			var y = gameChar_y - 4 - t*1.3;
			rect(x - 2, y - 7, 5, 15);
			rect(x - 7, y - 2, 15, 5);
		}
	}
}

function drawEnergyBar()
{
	push();
	noStroke();
	fill(20,24,58,200);
	rect(752, 68, 232, 26, 13);
	fill(232,60,74);//heart
	ellipse(766, 78, 10, 10);
	ellipse(774, 78, 10, 10);
	triangle(761.5, 80, 778.5, 80, 770, 90);
	fill(70,76,116);
	rect(788, 75, 186, 12, 6);
	var isLow = snow.energy <= 40;
	if(snow.energy > 60)
	{
		fill(92,214,120);
	}
	else if(!isLow)
	{
		fill(255,196,70);
	}
	else
	{
		fill(240, 70 + 40*sin(frameCount*0.2), 70);
	}
	if(snow.energy > 0)
	{
		rect(788, 75, max(12, 186*snow.energy/100), 12, 6);
	}
	pop();
}

function drawWounds() // scratches and plasters, more of them when the energy is low.
{
	var x = gameChar_x;
	var y = gameChar_y;
	if(snow.energy <= 80)
	{
		stroke(190,24,36);
		strokeWeight(2);
		line(x - 6, y - 42, x - 1, y - 36);
		line(x - 2, y - 43, x + 3, y - 37);
		strokeWeight(1);
	}
	if(snow.energy <= 60)
	{
		push();
		translate(x + 4, y - 66);
		rotate(0.6);
		stroke(190,140,100);
		fill(250,226,196);
		rect(-7, -3, 14, 6, 3);
		pop();
	}
	if(snow.energy <= 40)
	{
		noStroke();
		fill(120,70,150,150);
		ellipse(x - 5, y - 60, 9, 7);
		stroke(190,24,36);
		strokeWeight(2);
		line(x + 1, y - 30, x + 7, y - 25);
		strokeWeight(1);
	}
	noStroke();
}

function drawHits() // "-20" floating up, and red edges when just hurt.
{
	for(var i=snow.hits.length-1; i>=0; i--)
	{
		var h = snow.hits[i];
		h.time += 1;
		push();
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(24);
		stroke(60,0,10);
		strokeWeight(3);
		fill(255,110,110);
		text(h.words, h.x, h.y - h.time*0.7);
		pop();
		if(h.time > 50)
		{
			snow.hits.splice(i, 1);
		}
	}
}

function drawHurtFlash()
{
	if(snow.safe > 45)
	{
		var g = drawingContext.createRadialGradient(width/2, height/2, 260, width/2, height/2, 600);
		g.addColorStop(0, 'rgba(220,20,40,0)');
		g.addColorStop(1, 'rgba(220,20,40,' + 0.6*(snow.safe - 45)/25 + ')');
		drawingContext.save();
		drawingContext.fillStyle = g;
		drawingContext.fillRect(0, 0, width, height);
		drawingContext.restore();
	}
}

// ------------------------------
// Inside the igloo: the key to level 3 is up here.
// ------------------------------
function takeIglooKey()
{
	var key_y = getIglooKeyY();
	if(!snow.hasIglooKey && abs(gameChar_x - 790) < 32 && key_y > gameChar_y - 86 && key_y < gameChar_y + 10)
	{
		snow.hasIglooKey = true;
		snow.keyTime = 220;
		levelcompleteSound.play();
		playSound('shatter', 0.25);
	}
	snow.keyTime = max(0, snow.keyTime - 1);
}

function getIglooKeyY() // high up, the player has to jump.
{
	return ROOM_FLOOR - 172 + 5*sin(frameCount*0.06);
}

function drawIglooRoom()
{
	noStroke();
	background(18,34,78);
	// the round wall, made of rows of ice blocks
	fill(120,172,220);
	ellipse(width/2, ROOM_FLOOR + 40, 1180, 1010);
	for(var row=0; row<9; row++)
	{
		var y = ROOM_FLOOR - row*50;
		var half = 590*sqrt(max(0, 1 - sq((ROOM_FLOOR + 40 - y + 24)/505)));
		var count = floor(half*2/112);
		for(var i=-1; i<=count; i++)
		{
			var x = width/2 - half + i*112 + (row % 2)*56;
			var left = max(x, width/2 - half);
			var right = min(x + 106, width/2 + half);
			if(right - left > 14)
			{
				var light = (i*3 + row*5) % 4;
				fill(158 + light*9, 204 + light*7, 238 + light*3);
				rect(left, y - 48, right - left, 45, 7);
				fill(255,255,255,70);
				rect(left + 7, y - 43, (right - left)*0.5, 5, 3);
			}
		}
	}
	
	// smoke hole with the night sky
	fill(84,130,186);
	ellipse(512, 44, 150, 50);
	fill(14,24,66);
	ellipse(512, 42, 126, 36);
	fill(255);
	for(var i=0; i<7; i++)
	{
		ellipse(464 + i*16, 36 + (i*7)%14, 3, 3);
	}
	for(var i=0; i<9; i++) // icicles
	{
		var x = 250 + i*66;
		fill(212,238,255);
		triangle(x, 84 - abs(i-4)*-9, x + 16, 84 - abs(i-4)*-9, x + 8, 112 + abs(i-4)*9 + (i*13)%22);
	}
	
	fill(214,232,250);//snow floor
	rect(0, ROOM_FLOOR, width, height - ROOM_FLOOR);
	fill(188,212,240);
	for(var i=0; i<7; i++)
	{
		ellipse(70 + i*160, ROOM_FLOOR + 24 + (i*37)%56, 90, 8);
	}
	fill(240,248,255);
	rect(0, ROOM_FLOOR, width, 5);
	
	// tunnel to the outside
	fill(96,142,196);
	arc(130, ROOM_FLOOR, 142, 270, PI, TWO_PI);
	fill(20,34,84);
	arc(130, ROOM_FLOOR, 108, 226, PI, TWO_PI);
	fill(226,238,252);
	arc(130, ROOM_FLOOR, 106, 36, PI, TWO_PI);
	fill(255);
	for(var i=0; i<9; i++)
	{
		ellipse(92 + (i*29)%76, ROOM_FLOOR - 78 + (i*23 + frameCount*0.7)%64, 3, 3);
	}
	
	drawIceLamp(246, 210);
	drawIceLamp(650, 190);
	drawIceLamp(916, 250);
	drawDryingFish();
	drawIglooFire();
	drawFurBed();
	
	// ice pedestal with the key above it
	drawGlow(790, getIglooKeyY(), 150, 255, 226, 140, snow.hasIglooKey ? 0 : 0.6);
	fill(98,160,216);
	quad(736, ROOM_FLOOR + 3, 844, ROOM_FLOOR + 3, 822, ROOM_FLOOR - 64, 758, ROOM_FLOOR - 64);
	fill(186,228,252);
	quad(736, ROOM_FLOOR + 3, 778, ROOM_FLOOR + 3, 782, ROOM_FLOOR - 64, 758, ROOM_FLOOR - 64);
	fill(224,244,255);
	rect(748, ROOM_FLOOR - 74, 84, 13, 4);
	for(var i=0; i<4; i++) // crystals around it
	{
		var x = [728, 746, 836, 854][i];
		var tall = [30, 46, 52, 28][i];
		fill(150,214,250);
		triangle(x - 10, ROOM_FLOOR + 3, x + 10, ROOM_FLOOR + 3, x + 3, ROOM_FLOOR - tall);
		fill(232,248,255);
		triangle(x - 10, ROOM_FLOOR + 3, x - 2, ROOM_FLOOR + 3, x + 3, ROOM_FLOOR - tall);
	}
	if(!snow.hasIglooKey)
	{
		push();
		translate(786, getIglooKeyY());
		scale(1.25);
		drawKey();
		pop();
		for(var i=0; i<5; i++) // sparkles
		{
			var t = (frameCount + i*24) % 120;
			fill(255,255,255, 230*sin(PI*t/120));
			ellipse(790 + 54*cos(i*1.26 + 0.4), getIglooKeyY() + 40*sin(i*1.26 + 0.4), 4, 4);
		}
	}
	
	drawFishingHole();
	drawBabyPenguin(600, ROOM_FLOOR + 52, 1);
	drawBabyPenguin(646, ROOM_FLOOR + 62, -1);
	drawGlow(430, ROOM_FLOOR - 24, 300 + 8*sin(frameCount*0.3), 255, 170, 90, 0.42);
}

function drawIceLamp(x, y) // a candle in a block of ice
{
	fill(96,142,196);
	rect(x - 22, y + 20, 44, 8, 3);
	drawGlow(x, y, 74 + 4*sin(frameCount*0.13 + x), 255, 214, 130, 0.65);
	fill(206,236,255,200);
	rect(x - 15, y - 20, 30, 40, 6);
	fill(255,190,80);
	ellipse(x, y - 1, 9, 19 + 2*sin(frameCount*0.3 + x));
	fill(255,244,190);
	ellipse(x, y + 3, 5, 9);
}

function drawDryingFish()
{
	stroke(112,76,52);
	strokeWeight(6);
	line(262, ROOM_FLOOR, 276, ROOM_FLOOR - 128);
	line(366, ROOM_FLOOR, 352, ROOM_FLOOR - 128);
	strokeWeight(4);
	line(268, ROOM_FLOOR - 118, 360, ROOM_FLOOR - 118);
	strokeWeight(1);
	for(var i=0; i<3; i++)
	{
		var sway = 0.08*sin(frameCount*0.03 + i);
		push();
		translate(288 + i*27, ROOM_FLOOR - 117);
		rotate(sway);
		stroke(240);
		line(0, 0, 0, 14);
		noStroke();
		fill([104,232,120][i], [160,146,190][i], [206,110,150][i]);
		ellipse(0, 34, 15, 40);
		triangle(-9, 62, 9, 62, 0, 48);
		fill(255);
		ellipse(3, 22, 5, 5);
		fill(0);
		ellipse(3, 22, 2, 2);
		pop();
	}
}

function drawIglooFire() // with a pot of soup
{
	fill(104,116,146);
	for(var i=0; i<5; i++)
	{
		ellipse(396 + i*17, ROOM_FLOOR - 2, 21, 13);
	}
	fill(98,62,42);
	rect(400, ROOM_FLOOR - 13, 60, 8, 4);
	for(var i=-1; i<=1; i++)
	{
		var bend = 5*sin(frameCount*0.24 + i*2);
		fill(255,110,40);
		triangle(420 + i*13, ROOM_FLOOR - 10, 440 + i*13, ROOM_FLOOR - 10, 430 + i*12 + bend, ROOM_FLOOR - 46 + abs(i)*12);
		fill(255,214,90);
		triangle(424 + i*12, ROOM_FLOOR - 10, 436 + i*12, ROOM_FLOOR - 10, 430 + i*11 + bend*0.5, ROOM_FLOOR - 30 + abs(i)*8);
	}
	stroke(84,58,44);
	strokeWeight(5);
	line(388, ROOM_FLOOR, 432, ROOM_FLOOR - 118);
	line(474, ROOM_FLOOR, 428, ROOM_FLOOR - 118);
	strokeWeight(2);
	stroke(60,64,84);
	line(430, ROOM_FLOOR - 112, 430, ROOM_FLOOR - 78);
	strokeWeight(1);
	noStroke();
	fill(52,56,76);
	arc(430, ROOM_FLOOR - 76, 50, 52, 0, PI);
	fill(76,82,106);
	rect(403, ROOM_FLOOR - 81, 54, 7, 3);
	for(var i=0; i<3; i++)
	{
		var t = (frameCount*0.5 + i*16) % 48;
		fill(255,255,255, 120 - t*2.5);
		ellipse(430 + 7*sin(t*0.13 + i*2), ROOM_FLOOR - 88 - t, 9 + t*0.2, 10);
	}
}

function drawFurBed()
{
	fill(170,214,242);
	rect(884, ROOM_FLOOR - 26, 124, 28, 6);
	fill(150,108,78);
	rect(880, ROOM_FLOOR - 42, 118, 22, 10);
	fill(182,138,102);
	for(var i=0; i<9; i++)
	{
		triangle(886 + i*12, ROOM_FLOOR - 24, 898 + i*12, ROOM_FLOOR - 24, 892 + i*12, ROOM_FLOOR - 13);
	}
	fill(246,250,255);
	rect(962, ROOM_FLOOR - 56, 42, 22, 9);
}

function drawFishingHole() // a fish looks out now and then
{
	fill(160,196,230);
	ellipse(300, ROOM_FLOOR + 54, 138, 40);
	fill(22,58,112);
	ellipse(300, ROOM_FLOOR + 56, 118, 31);
	fill(70,130,190,150);
	ellipse(286, ROOM_FLOOR + 52, 54 + 6*sin(frameCount*0.05), 9);
	var t = frameCount % 260;
	if(t < 70)
	{
		var up = 58*sin(PI*t/70);
		push();
		drawingContext.save();
		drawingContext.beginPath();
		drawingContext.rect(0, 0, width, ROOM_FLOOR + 60);
		drawingContext.clip();
		translate(276 + t*0.7, ROOM_FLOOR + 72 - up);
		rotate((t - 35)*0.03);
		fill(110,206,220);
		ellipse(0, 0, 32, 16);
		triangle(-13, 0, -25, -8, -25, 8);
		fill(255);
		ellipse(9, -2, 6, 6);
		fill(0);
		ellipse(10, -2, 3, 3);
		drawingContext.restore();
		pop();
	}
}

function drawBabyPenguin(x, y, side) // hops when the player jumps
{
	var hop = isGrounded ? 0 : 7*abs(sin(frameCount*0.25 + x));
	var look = gameChar_x < x ? -1 : 1;
	push();
	translate(x, y);
	fill(120,150,190,120);
	ellipse(0, 2, 34, 8);
	translate(0, -hop);
	scale(look, 1);
	rotate(0.05*sin(frameCount*0.07 + x));
	fill(255,160,60);
	ellipse(-6, 0, 11, 5);
	ellipse(7, 0, 11, 5);
	fill(108,120,146);
	ellipse(0, -16, 29, 34);
	fill(250);
	ellipse(3, -13, 19, 26);
	fill(38,44,64);
	ellipse(0, -36, 26, 23);
	fill(250);
	ellipse(5, -35, 15, 15);
	fill(20);
	ellipse(7, -37, 4, 4);
	fill(255,160,60);
	triangle(11, -35, 11, -30, 19, -32);
	fill(88,100,126);
	push();
	translate(-12, -22);
	rotate(0.3 + (isGrounded ? 0 : 0.9));
	ellipse(0, 7, 8, 18);
	pop();
	fill(side == 1 ? color(222,62,66) : color(70,130,210));//scarf
	rect(-10, -28, 21, 5, 2);
	pop();
}

function drawLevel2Items() // the key and the sword, under the coins.
{
	drawHurtFlash();
	if(gameChar_world_x < LAKE_LEFT || snow.energy < 100)
	{
		drawEnergyBar();
	}
	push();
	if(snow.hasIglooKey)
	{
		push();
		translate(96, 78);
		drawKey();
		pop();
	}
	if(hasSword)
	{
		translate(34, 104);
		scale(0.62);
		drawSword(0.7);
	}
	else if(houseKey)
	{
		translate(36, 78);
		drawKey();
	}
	pop();
}

function drawDoorHint()
{
	if(abs(gameChar_world_x - DOOR_X) < 130 && gameChar_depth < 60 && !isFlying && (!hasSword || snow.energy < 100))
	{
		var words = houseKey ? (snow.energy < 100 ? "Press Up to go in and heal" : "Press Up to go in") : "Locked. The key is on the left end of Level 1!";
		drawHint(max(DOOR_X, 130 - scrollPos), floorPos_y - 200, words);
	}
}

// ------------------------------
// Platforms in the ice cave
// ------------------------------
function createIcePillar(x, y, length)
{
	var p = createPlatforms(x, y, length);
	p.draw = function()
	{
		noStroke();
		fill(92,150,196);
		quad(this.x + 8, this.y + 12, this.x + this.length - 8, this.y + 12,
			 this.x + this.length - 26, height, this.x + 26, height);
		fill(66,118,166);//shaded side
		quad(this.x + this.length - 42, this.y + 12, this.x + this.length - 8, this.y + 12,
			 this.x + this.length - 26, height, this.x + this.length - 50, height);
		fill(196,232,250);
		rect(this.x, this.y, this.length, 18, 6);
		fill(255);
		rect(this.x + 12, this.y + 4, this.length*0.35, 4, 2);
	};
	return p;
}

function createCrumbling(x, y, length) // falls down shortly after the player lands on it.
{
	var p = createPlatforms(x, y, length);
	var isInside = p.checkContact;
	p.time = 0; // how long it has been stood on.
	p.fall = 0;
	p.onStand = function()
	{
		if(this.time == 0)
		{
			playSound('icecrack', 0.35);
		}
		this.time = max(this.time, 1);
	};
	p.checkContact = function(gc_x, oldY, newY)
	{
		return this.fall == 0 && isInside.call(this, gc_x, oldY, newY);
	};
	p.update = function()
	{
		if(this.time > 0)
		{
			this.time += 1;
		}
		if(this.time > 60)
		{
			this.fall += 1;
			if(this.fall == 1)
			{
				playNear('icebreak', this.x + this.length/2, 0.35);
			}
		}
		if(this.time > 230) // a new one freezes.
		{
			this.time = 0;
			this.fall = 0;
		}
	};
	p.draw = function()
	{
		if(this.fall > 60)
		{
			return;
		}
		var shake = this.time > 0 && this.fall == 0 ? 2*sin(frameCount*1.5) : 0;
		push();
		translate(this.x + shake, this.y + this.fall*this.fall*0.25);
		noStroke();
		fill(120,178,216);
		triangle(12, 14, 46, 14, 28, 44);
		triangle(40, 14, 84, 14, 62, 56);
		triangle(78, 14, this.length - 12, 14, 97, 40);
		fill(176,218,240);
		rect(0, 0, this.length, 18, 5);
		stroke(70,120,165); // cracks show it is not safe.
		strokeWeight(2);
		noFill();
		line(30, 1, 38, 10);
		line(38, 10, 34, 17);
		line(82, 1, 76, 9);
		line(76, 9, 86, 17);
		pop();
	};
	return p;
}

// ------------------------------
// Drawing the world
// ------------------------------
function createNightSky()
{
	nightSky = createGraphics(width, height);
	var ctx = nightSky.drawingContext;
	var g = ctx.createLinearGradient(0, 0, 0, floorPos_y);
	g.addColorStop(0, 'rgb(8,12,38)');
	g.addColorStop(0.6, 'rgb(24,38,88)');
	g.addColorStop(1, 'rgb(64,86,146)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, width, height);
	nightSky.noStroke();
	for(var i=0; i<130; i++) // small stars
	{
		nightSky.fill(255, 255, 240, 90 + (i*47)%150);
		var size = 1.5 + (i%4)*0.6;
		nightSky.ellipse((i*397)%width, (i*173)%330, size, size);
	}
	for(var i=0; i<110; i++)
	{
		snowflakes.push({x:(i*211)%width, y:(i*157)%height, size:2 + (i%4), wave:i});
	}
}

function drawNorthernLights()
{
	var colours = [[70,230,170], [90,150,240]];
	noFill();
	strokeWeight(9);
	for(var i=0; i<2; i++)
	{
		for(var x=-10; x<width+10; x+=9)
		{
			var y = 70 + i*46 + 26*sin(x*0.007 + frameCount*0.008 + i*2);
			var long = 46 + 26*sin(x*0.019 - frameCount*0.012 + i);
			stroke(colours[i][0], colours[i][1], colours[i][2], 34);
			line(x, y, x, y + long);
			line(x, y + long*0.4, x, y + long);
		}
	}
	strokeWeight(1);
	noStroke();
}

function drawMoon()
{
	noStroke();
	fill(255,250,220,16); // moon with a glow
	ellipse(690, 150, 200, 200);
	ellipse(690, 150, 150, 150);
	fill(250,246,220);
	ellipse(690, 150, 96, 96);
	fill(228,222,194);
	ellipse(672, 136, 20, 20);
	ellipse(708, 166, 26, 26);
	ellipse(706, 126, 11, 11);
}

function drawSnowHills()
{
	noStroke();
	// far mountains with snow on top
	for(var i=-1; i<6; i++)
	{
		var x = i*260 + (scrollPos*0.06)%260;
		var top = 215 + 45*sin((i - floor(scrollPos*0.06/260))*2.4);
		fill(48,64,118);
		triangle(x - 60, floorPos_y, x + 130, top, x + 330, floorPos_y);
		fill(188,204,236);
		triangle(x + 130 - 38, top + (floorPos_y-top)*0.2, x + 130, top, x + 130 + 40, top + (floorPos_y-top)*0.2);
	}
	fill(70,92,150); // a far away forest on the first hill
	var first = floor(-scrollPos*0.12/22);
	for(var i=first-1; i<first+50; i++)
	{
		var tree_x = i*22 + scrollPos*0.12;
		var tree_y = hillY(i*22, 330, 16, 150);
		var tall = 30 + abs(i*37)%26;
		triangle(tree_x - 12, tree_y + 8, tree_x + 12, tree_y + 8, tree_x, tree_y - tall);
	}
	drawSnowHill(0.12, 330, 16, 150, [70,92,150]);
	drawSnowHill(0.25, 372, 16, 110, [112,138,190]);
}

function drawSnowHill(speed, y, size, wide, colour)
{
	fill(colour[0], colour[1], colour[2]);
	beginShape();
	vertex(0, floorPos_y + 2);
	for(var x=0; x<=width+16; x+=16)
	{
		vertex(x, hillY(x - scrollPos*speed, y, size, wide));
	}
	vertex(width + 16, floorPos_y + 2);
	endShape(CLOSE);
}

function drawSnowGround()
{
	var left = -scrollPos - 20;
	noStroke();
	fill(216,228,246);
	rect(left, floorPos_y, width + 40, height - floorPos_y);
	fill(240,246,255);
	rect(left, floorPos_y, width + 40, 7);
	
	fill(196,211,236); // soft bumps in the snow
	for(var i=floor(left/170); i<(left + width + 200)/170; i++)
	{
		ellipse(i*170 + 40, floorPos_y + 38 + abs(i*53)%88, 70 + abs(i*31)%50, 7);
	}
	
	// the frozen lake
	if(left < LAKE_RIGHT && left + width + 40 > LAKE_LEFT)
	{
		fill(128,184,220);
		rect(LAKE_LEFT, floorPos_y, LAKE_RIGHT - LAKE_LEFT, height - floorPos_y);
		fill(160,208,236);
		rect(LAKE_LEFT, floorPos_y, LAKE_RIGHT - LAKE_LEFT, 5);
		stroke(196,230,248);
		strokeWeight(3);
		for(var i=0; i<22; i++) // shine on the ice
		{
			var x = LAKE_LEFT + 40 + i*72;
			var y = floorPos_y + 18 + (i*41)%112;
			line(x, y + 9, x + 34, y);
		}
		strokeWeight(1);
		noStroke();
		for(var i=0; i<snow.thinIce.length; i++)
		{
			drawThinIce(snow.thinIce[i]);
		}
	}
}

function drawThinIce(t)
{
	push();
	translate(t.x, floorPos_y + t.depth);
	if(t.isBroken)
	{
		fill(196,230,248);
		ellipse(0, 0, 152, 46);
		fill(16,44,88);
		ellipse(0, 0, 144, 40);
		fill(196,230,248); // floating pieces
		quad(-40, -4, -14, -9, -8, 2, -34, 6);
		quad(16, 2, 40, -3, 46, 7, 22, 10);
	}
	else
	{
		fill(88,146,190);
		ellipse(0, 0, 144, 40);
		stroke(224,244,255);
		strokeWeight(2);
		noFill();
		line(-14, -3, 6, 4);
		line(6, 4, 22, -5);
		if(t.time > 12) // more cracks when it is about to break.
		{
			line(-14, -3, -42, 6);
			line(22, -5, 50, 2);
			line(6, 4, 0, 16);
		}
		if(t.time > 32)
		{
			line(-42, 6, -62, -2);
			line(-14, -3, -20, -16);
			line(22, -5, 30, -16);
			line(50, 2, 40, 13);
		}
	}
	pop();
}

function drawHoles()
{
	noStroke();
	for(var i=0; i<snow.holes.length; i++)
	{
		var h = snow.holes[i];
		fill(i == 0 ? color(24,34,72) : color(12,24,56)); // the cave wall goes on down.
		rect(h.x, floorPos_y, h.width, height - floorPos_y);
		fill(150,196,228); // icy sides
		quad(h.x, floorPos_y, h.x + 5, floorPos_y, h.x + 14, height, h.x, height);
		fill(98,150,196);
		quad(h.x + h.width - 16, floorPos_y, h.x + h.width, floorPos_y, h.x + h.width, height, h.x + h.width - 26, height);
	}
	drawHoleWater();
}

function drawHoleWater() // also drawn over the player while falling in.
{
	noStroke();
	for(var i=0; i<snow.holes.length; i++)
	{
		var h = snow.holes[i];
		fill(34,78,136,235);
		rect(h.x + 10, floorPos_y + 62, h.width - 32, height - floorPos_y - 62);
		fill(120,170,214,160);
		rect(h.x + 10, floorPos_y + 62, h.width - 32, 3);
	}
}

function drawCave()
{
	if(-scrollPos > CAVE_RIGHT + 100 || -scrollPos + width < CAVE_LEFT - 100)
	{
		return;
	}
	noStroke();
	fill(24,34,72); // back wall
	rect(CAVE_LEFT, 0, CAVE_RIGHT - CAVE_LEFT, floorPos_y);
	fill(34,48,94);
	for(var i=0; i<8; i++)
	{
		triangle(CAVE_LEFT + i*185, floorPos_y, CAVE_LEFT + 110 + i*185, 190 + (i*67)%90, CAVE_LEFT + 210 + i*185, floorPos_y);
	}
	// glowing crystals
	for(var i=0; i<9; i++)
	{
		var x = CAVE_LEFT + 90 + i*165;
		var y = 210 + (i*83)%170;
		var glow = 26 + 14*sin(frameCount*0.04 + i);
		var isPink = i % 3 == 1;
		fill(isPink ? 226 : 90, isPink ? 130 : 226, 250, glow);
		ellipse(x, y - 14, 110, 110);
		fill(isPink ? 226 : 110, isPink ? 140 : 226, 250);
		quad(x, y - 40, x + 9, y - 16, x, y, x - 9, y - 16);
		fill(isPink ? 246 : 190, isPink ? 196 : 246, 255);
		quad(x + 12, y - 22, x + 18, y - 9, x + 10, y, x + 5, y - 8);
	}
	// ceiling
	fill(120,164,208);
	rect(CAVE_LEFT, 0, CAVE_RIGHT - CAVE_LEFT, 57);
	for(var i=0; i<34; i++) // small icicles, these stay up.
	{
		triangle(CAVE_LEFT + i*46, 55, CAVE_LEFT + 26 + i*46, 55, CAVE_LEFT + 13 + i*46, 70 + (i*29)%26);
	}
	// the way in and the way out look the same, mirrored.
	drawCaveMouth(CAVE_LEFT, 1);
	drawCaveMouth(CAVE_RIGHT, -1);
	fill(236,244,255);
	rect(CAVE_LEFT - 92, 0, CAVE_RIGHT - CAVE_LEFT + 184, 14);
}

function drawCaveMouth(x, side) // a wall of icy rock that ends exactly at the edge of the water.
{
	push();
	translate(x, 0);
	scale(side, 1);
	fill(120,164,208);
	beginShape();
	vertex(-92, 0);
	vertex(60, 0);
	vertex(44, 80);
	vertex(16, 130);
	vertex(22, 210);
	vertex(4, 290);
	vertex(8, 360);
	vertex(0, floorPos_y);
	vertex(-64, floorPos_y);
	vertex(-52, 330);
	vertex(-70, 230);
	vertex(-58, 120);
	endShape(CLOSE);
	fill(92,136,184);//shaded inside
	beginShape();
	vertex(24, 0);
	vertex(60, 0);
	vertex(44, 80);
	vertex(16, 130);
	vertex(22, 210);
	vertex(4, 290);
	vertex(8, 360);
	vertex(0, floorPos_y);
	vertex(-20, floorPos_y);
	vertex(-10, 340);
	vertex(-20, 240);
	vertex(-6, 140);
	endShape(CLOSE);
	fill(236,244,255);//snow
	triangle(-78, 60, -56, 126, -20, 96);
	quad(-70, floorPos_y, -62, floorPos_y - 24, -26, floorPos_y - 16, 0, floorPos_y);
	fill(170,206,236);
	quad(-46, 190, -26, 176, -30, 250, -44, 262);
	pop();
}

function drawIcicles() // the big ones that fall.
{
	for(var i=0; i<snow.icicles.length; i++)
	{
		var c = snow.icicles[i];
		var grow = c.wait > 0 ? 1 - c.wait/160 : 1;
		var x = c.x + (c.shake > 0 && c.speed == 0 ? 3*sin(frameCount*1.4) : 0);
		var top = c.speed > 0 ? c.y - 80 : 55;
		noStroke();
		fill(206,238,255);
		triangle(x - 14*grow, top, x + 14*grow, top, x, top + 80*grow);
		fill(150,200,234);
		triangle(x + 3, top, x + 14*grow, top, x, top + 80*grow);
	}
}

function drawSnowWorld()
{
	image(nightSky, 0, 0, width, height);
	drawNorthernLights();
	drawMoon();
	drawSnowHills();
	push();
	translate(scrollPos, 0);
	drawSnowGround();
	drawCave();
	drawHoles();
	for(var i=0; i<snow.pines.length; i++)
	{
		if(abs(snow.pines[i][0] + scrollPos - width/2) < width)
		{
			drawSnowPine(snow.pines[i][0], snow.pines[i][1]);
		}
	}
	// ice wall at the left end
	fill(150,200,232);
	rect(outOfReach.x_pos - 600, 0, 610, height);
	fill(204,234,250);
	rect(outOfReach.x_pos - 6, 0, 16, height);
	
	for(var i=0; i<platforms.length; i++)
	{
		if(platforms[i].update && gameState == 'playing')
		{
			platforms[i].update();
		}
		platforms[i].draw();
	}
	drawHoleWater();
	for(var i=0; i<snow.campfires.length; i++)
	{
		drawCampfire(snow.campfires[i], checkpoint.isReached && checkpoint.x_pos >= snow.campfires[i]);
	}
	renderFlagpole();
	drawGate();
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound)
		{
			if(!collectables[i].inRoom) // those are in the cabin.
			{
				drawCollectable(collectables[i]);
				checkCollectable(collectables[i]);
			}
		}
	}
	drawDecorations(false);
	if(!snow.hasIglooKey) // the doorway glows until the key is taken.
	{
		drawGlow(IGLOO_X + 2, floorPos_y - 24, 74 + 8*sin(frameCount*0.07), 255, 214, 120, 0.6);
	}
	drawSnowCreatures(false);
	if(!snow.sled.isRiding)
	{
		drawSled(snow.sled.x, floorPos_y + 4);
	}
	pop();
}

function drawSnowFront() // everything in front of the player, inside the scrolled world.
{
	drawDecorations(true);
	drawSnowCreatures(true);
	drawIcicles();
	if(snow.sled.isRiding)
	{
		drawSled(gameChar_x - scrollPos, gameChar_y + 4);
	}
	
	drawDoorHint();
	drawHits();
	var x = gameChar_world_x;
	if(snow.energy <= 40 && snow.hits.length == 0 && houseKey && x > 270 && x < LAKE_LEFT && !isFlying)
	{
		drawHint(x, gameChar_y - 112, "Heal in the house!");
	}
	if(!snow.hasIglooKey && x > 9800 && !isFlying)
	{
		drawHint(IGLOO_X, floorPos_y - 150, isAtIgloo() ? "Press Up to go in" : "The key is in the igloo");
	}
	if(snow.yeti.lives > 0 && x > 8700 && x < 9760)
	{
		drawHint(snow.yeti.x, floorPos_y + snow.yeti.depth - 150, "Jump on his head! " + snow.yeti.lives + " to go");
	}
	else if(!snow.sled.isRiding && !snow.sled.isDone && x > 4660 && x < 6000)
	{
		drawHint(snow.sled.x + 10, floorPos_y - 70, "Hop on!");
	}
}

function drawSnowCreatures(inFront)
{
	for(var i=0; i<snow.penguins.length; i++)
	{
		if((snow.penguins[i].depth > gameChar_depth) == inFront)
		{
			drawPenguin(snow.penguins[i]);
		}
	}
	for(var i=0; i<snow.snowmen.length; i++)
	{
		if((snow.snowmen[i].depth > gameChar_depth) == inFront)
		{
			drawSnowman(snow.snowmen[i]);
		}
	}
	for(var i=0; i<snow.robots.length && !inFront; i++)
	{
		drawIceRobot(snow.robots[i]);
	}
	if((snow.yeti.depth > gameChar_depth) == inFront)
	{
		drawYeti();
	}
	for(var i=0; i<snow.snowballs.length; i++)
	{
		var b = snow.snowballs[i];
		if((b.depth > gameChar_depth) == inFront)
		{
			push();
			translate(b.x, floorPos_y + b.depth);
			noStroke();
			fill(150,170,206,150);
			ellipse(0, 2, b.size, 8);
			translate(0, -b.size/2);
			rotate(b.x*0.04);
			stroke(140,160,200);
			fill(248,251,255);
			ellipse(0, 0, b.size, b.size);
			noFill();
			arc(-2, 0, b.size*0.55, b.size*0.55, 0.4, 2.2);
			arc(4, -4, b.size*0.4, b.size*0.4, 3.4, 5);
			pop();
		}
	}
}

function drawSnowfall()
{
	noStroke();
	for(var i=0; i<snowflakes.length; i++)
	{
		var f = snowflakes[i];
		var y = (f.y + frameCount*(0.6 + f.size*0.25)) % height;
		var x = f.x + scrollPos*(0.2 + f.size*0.1) + 14*sin(frameCount*0.02 + f.wave);
		x = ((x % width) + width) % width;
		if(x - scrollPos > CAVE_LEFT && x - scrollPos < CAVE_RIGHT)
		{
			continue; // no snow inside the cave.
		}
		fill(255, 255, 255, 120 + f.size*25);
		ellipse(x, y, f.size, f.size);
	}
}

function drawHint(x, y, words)
{
	push();
	textAlign(CENTER);
	textFont("Tahoma");
	textSize(18);
	noStroke();
	fill(255);
	rect(x - textWidth(words)/2 - 12, y - 22, textWidth(words) + 24, 30, 8);
	fill(20,34,74);
	text(words, x, y);
	pop();
}

// ------------------------------
// Things in the snow. The ones in decorations are drawn at 0,0.
// ------------------------------
function drawSnowPine(x, size)
{
	push();
	translate(x, floorPos_y + 3);
	scale(size);
	noStroke();
	fill(66,44,38);
	rect(-8, -26, 16, 26);
	for(var i=0; i<3; i++)
	{
		var y = -22 - i*36;
		var w = 52 - i*11;
		fill(26,76,82);
		triangle(-w, y, w, y, 0, y - 62);
		fill(16,56,66);
		triangle(w*0.25, y, w, y, 0, y - 62);
		fill(236,243,255); // snow on the branches
		triangle(-w*0.5, y - 31, w*0.5, y - 31, 0, y - 62);
		ellipse(-w*0.28, y - 30, w*0.45, 9);
		ellipse(w*0.2, y - 30, w*0.5, 9);
	}
	pop();
}

function drawLightTree() // a big tree with coloured lights.
{
	push();
	translate(0, -floorPos_y);
	drawSnowPine(0, 1.35);
	pop();
	var colours = [[255,90,90], [255,214,80], [110,230,140], [110,180,255]];
	for(var i=0; i<11; i++)
	{
		var y = -34 - i*13;
		var x = 44*(1 - i/13)*sin(i*2.3);
		var c = colours[i % 4];
		var isOn = sin(frameCount*0.06 + i*1.7) > -0.3;
		fill(c[0], c[1], c[2], isOn ? 70 : 15);
		ellipse(x, y, 20, 20);
		fill(c[0], c[1], c[2], isOn ? 255 : 120);
		ellipse(x, y, 8, 8);
	}
	fill(255,226,110);
	push();
	translate(0, -182);
	for(var i=0; i<5; i++) // star
	{
		rotate(TWO_PI/5);
		triangle(-5, 0, 5, 0, 0, -15);
	}
	ellipse(0, 0, 11, 11);
	pop();
}

function drawCabin(d)
{
	fill(92,58,38);
	rect(-85, -92, 170, 92);
	stroke(70,42,26);
	for(var i=1; i<6; i++) // logs
	{
		line(-85, -92 + i*15, 85, -92 + i*15);
	}
	noStroke();
	fill(120,86,72);
	rect(34, -176, 24, 50); // chimney
	fill(238,245,255);
	rect(30, -182, 32, 9, 4);
	for(var i=0; i<4; i++) // smoke
	{
		var t = (frameCount*0.5 + i*35) % 140;
		fill(200,210,230, 90 - t*0.6);
		ellipse(46 + t*0.25 + 5*sin(t*0.06), -188 - t*0.6, 14 + t*0.18, 12 + t*0.16);
	}
	fill(62,38,28);
	triangle(-108, -86, 108, -86, 0, -160);
	fill(238,245,255); // snow on the roof
	quad(-112, -88, 0, -166, 0, -146, -84, -88);
	quad(112, -88, 0, -166, 0, -146, 84, -88);
	fill(56,34,24);
	rect(-18, -58, 36, 58, 3); // door
	if(d.isHouse)
	{
		drawHouseFront();
	}
	if(d.isHouse && houseKey) // the one the key opens
	{
		fill(255,206,96, 40 + 25*sin(frameCount*0.07));
		rect(-24, -64, 48, 64, 5);
	}
	fill(255,206,96);
	ellipse(11, -28, 5, 5);
	for(var i=-1; i<=1; i+=2) // warm windows
	{
		fill(255,214,110,60);
		ellipse(i*52, -48, 70, 70);
		fill(255,218,120);
		rect(i*52 - 15, -64, 30, 30, 2);
		fill(92,58,38);
		rect(i*52 - 1, -64, 3, 30);
		rect(i*52 - 15, -50, 30, 3);
	}
}

function drawHouseFront() // makes the house with the sword and the first aid kit special.
{
	fill(158,46,48);//red door
	rect(-15, -55, 30, 55, 3);
	fill(132,34,40);
	rect(-10, -22, 20, 16, 2);
	drawWreath(0, -40, 0.42);
	fill(236,226,204);//door step
	rect(-24, -4, 48, 6, 2);
	for(var i=-1; i<=1; i+=2)
	{
		fill(158,46,48);//shutters
		rect(i*52 - 23, -65, 7, 32, 1);
		rect(i*52 + 16, -65, 7, 32, 1);
		fill(120,74,48);//flower box with snow
		rect(i*52 - 20, -30, 40, 8, 2);
		fill(238,245,255);
		ellipse(i*52, -31, 38, 7);
		fill(222,48,58);
		ellipse(i*52 - 10, -34, 6, 6);
		ellipse(i*52, -36, 6, 6);
		ellipse(i*52 + 10, -34, 6, 6);
		fill(74,45,30);//lantern next to the door
		rect(i*26 - 4, -52, 8, 12, 2);
		fill(255,224,130);
		rect(i*26 - 2, -50, 4, 8);
	}
	for(var i=0; i<13; i++) // lights along the roof
	{
		var k = (i + floor(frameCount/22)) % 4;
		fill([255,255,120,120][k], [96,214,230,190][k], [96,90,140,255][k]);
		ellipse(-96 + i*16, -83 + 3*sin(i*1.6), 7, 9);
	}
	fill(255);//first aid sign
	ellipse(0, -112, 27, 27);
	fill(220,48,56);
	rect(-3, -121, 6, 18);
	rect(-9, -115, 18, 6);
}

function drawLampPost()
{
	fill(255,226,140,36);
	ellipse(0, -104, 130, 130);
	fill(255,226,140,60);
	ellipse(0, -104, 66, 66);
	fill(36,42,64);
	rect(-3, -92, 6, 92);
	rect(-9, -6, 18, 6, 2);
	fill(255,232,160);
	quad(-8, -92, 8, -92, 11, -114, -11, -114);
	fill(36,42,64);
	triangle(-15, -114, 15, -114, 0, -127);
	fill(240,246,255);
	triangle(-9, -119, 9, -119, 0, -128);
}

function drawLogPile()
{
	fill(150,170,206,150);
	ellipse(0, 0, 110, 14);
	for(var i=0; i<5; i++)
	{
		var x = i < 3 ? -32 + i*32 : -16 + (i-3)*32;
		var y = i < 3 ? -14 : -32;
		fill(98,62,40);
		ellipse(x, y, 30, 26);
		fill(196,152,104);
		ellipse(x, y, 20, 17);
		fill(160,116,76);
		ellipse(x, y, 8, 7);
	}
	fill(240,246,255);
	ellipse(0, -45, 62, 11);
}

function drawIceSign(d)
{
	textFont("Tahoma");
	textSize(13);
	textAlign(CENTER);
	var wide = textWidth(d.words) + 22;
	fill(92,58,38);
	rect(-3, -36, 6, 36);
	fill(150,104,66);
	rect(-wide/2, -62, wide, 28, 4);
	fill(240,246,255);
	rect(-wide/2, -65, wide, 6, 3);
	fill(36,22,12);
	text(d.words, 0, -43);
	textAlign(LEFT);
}

function drawIgloo()
{
	fill(150,170,206,150);
	ellipse(6, 0, 170, 18);
	stroke(150,180,214);
	fill(232,242,255);
	arc(0, 0, 140, 150, PI, TWO_PI);
	noFill();
	arc(0, 0, 140, 84, PI, TWO_PI);
	line(-30, -68, -34, -36);
	line(26, -70, 30, -38);
	line(-4, -75, -4, -42);
	fill(214,228,248);
	arc(48, 0, 62, 80, PI, TWO_PI);
	noStroke();
	fill(255,190,90);
	arc(52, 0, 40, 58, PI, TWO_PI);
}

function drawSnowRock()
{
	fill(150,170,206,150);
	ellipse(3, 0, 82, 13);
	fill(84,96,128);
	quad(-32, 0, -20, -27, 12, -35, 33, 0);
	fill(62,72,102);
	quad(12, -35, 33, 0, 14, 0, 6, -20);
	fill(244,249,255);
	quad(-23, -22, -8, -38, 13, -39, 18, -26);
}

function drawCampfire(x, isLit)
{
	push();
	translate(x, floorPos_y + 6);
	noStroke();
	if(isLit)
	{
		fill(255,170,70, 34 + 8*sin(frameCount*0.2));
		ellipse(0, -20, 170, 150);
		fill(255,190,90,50);
		ellipse(0, -18, 90, 84);
	}
	stroke(74,46,32);
	strokeWeight(8);
	line(-19, -2, 17, -10);
	line(19, -2, -17, -10);
	strokeWeight(1);
	noStroke();
	if(isLit)
	{
		var f = 5*sin(frameCount*0.35);
		fill(255,110,40);
		triangle(-16, -8, 16, -8, f, -52);
		fill(255,176,50);
		triangle(-11, -8, 11, -8, -f*0.7, -38);
		fill(255,240,150);
		triangle(-6, -8, 6, -8, f*0.4, -24);
	}
	pop();
}

function drawSled(x, y)
{
	push();
	translate(x, y);
	stroke(206,216,232);
	strokeWeight(4);
	noFill();
	line(-40, 4, 36, 4);
	arc(36, -8, 24, 24, -0.6, HALF_PI);
	line(-24, 3, -24, -6);
	line(18, 3, 18, -6);
	strokeWeight(1);
	noStroke();
	fill(206,54,60);
	rect(-42, -10, 78, 8, 4);
	fill(255,214,90);
	rect(-42, -7, 78, 2);
	if(snow.sled.isRiding && isGrounded) // snow flying up behind it.
	{
		fill(255,255,255,190);
		for(var i=0; i<5; i++)
		{
			var t = (frameCount*3 + i*9) % 45;
			ellipse(-42 - t, 2 - t*0.5 + t*t*0.012, 8 - t*0.12, 8 - t*0.12);
		}
	}
	pop();
}

function drawPenguin(p)
{
	push();
	translate(p.x, floorPos_y + p.depth);
	noStroke();
	fill(80,130,170,140);
	ellipse(0, 1, 64, 9);
	scale(p.inc > 0 ? 1 : -1, 1); // looks where it slides.
	fill(26,32,54);
	ellipse(-2, -13, 60, 26);
	ellipse(28, -20, 24, 22);
	fill(246,249,255);
	ellipse(2, -8, 48, 15);
	fill(26,32,54);
	push();
	translate(-6, -16);
	rotate(-0.5 + 0.2*sin(frameCount*0.3));
	ellipse(-10, 0, 26, 8);
	pop();
	fill(255,160,50);
	triangle(38, -22, 38, -15, 50, -17);
	ellipse(-32, -10, 12, 7);
	fill(255);
	ellipse(31, -23, 7, 7);
	fill(0);
	ellipse(32.5, -23, 3, 3);
	pop();
}

function drawYeti()
{
	var y = snow.yeti;
	push();
	translate(y.x, floorPos_y + y.depth);
	noStroke();
	fill(140,162,200,150);
	ellipse(0, 1, 110, 16);
	var isAsleep = y.lives <= 0;
	if(isAsleep)
	{
		scale(1.1, 0.72); // sits down for a nap.
	}
	else if(y.dizzy > 80)
	{
		scale(1.12, 0.85); // squashed by the jump.
	}
	var isThrowing = y.throwTime > 90 && y.dizzy == 0 && !isAsleep;
	stroke(150,172,212);
	fill(232,240,252);
	ellipse(-20, -8, 32, 20);//feet
	ellipse(20, -8, 32, 20);
	ellipse(0, -46, 84, 82);//body
	push();//arms, one goes up before a throw
	translate(-38, -58);
	rotate(isThrowing ? 2.4 : 0.45);
	ellipse(0, 18, 24, 50);
	pop();
	push();
	translate(38, -58);
	rotate(-0.45);
	ellipse(0, 18, 24, 50);
	pop();
	ellipse(0, -86, 62, 50);//head
	noStroke();
	fill(204,218,242);
	ellipse(0, -40, 50, 48);
	fill(116,156,214);
	ellipse(0, -84, 44, 32);
	fill(90,84,110);//horns
	triangle(-26, -100, -16, -107, -31, -120);
	triangle(26, -100, 16, -107, 31, -120);
	if(isAsleep || y.dizzy > 0)
	{
		stroke(24,30,60);
		strokeWeight(2);
		line(-14, -89, -5, -85);
		line(14, -89, 5, -85);
		strokeWeight(1);
		noStroke();
	}
	else
	{
		fill(255);
		ellipse(-10, -88, 12, 12);
		ellipse(10, -88, 12, 12);
		fill(24,30,60);
		ellipse(-11, -87, 5, 5);
		ellipse(9, -87, 5, 5);
	}
	fill(24,30,60);
	rect(-11, -78, 22, 7, 3);
	fill(255);
	triangle(-8, -78, -3, -78, -5.5, -73);
	triangle(3, -78, 8, -78, 5.5, -73);
	if(isAsleep)
	{
		fill(255);
		textFont("Tahoma");
		textSize(22);
		text("Z", 34, -112 - 5*sin(frameCount*0.05));
		textSize(15);
		text("z", 54, -128 - 5*sin(frameCount*0.05 + 1));
	}
	else if(y.dizzy > 0) // stars around his head
	{
		fill(255,220,90);
		for(var i=0; i<4; i++)
		{
			ellipse(38*cos(frameCount*0.12 + i*HALF_PI), -118 + 9*sin(frameCount*0.12 + i*HALF_PI), 8, 8);
		}
	}
	pop();
}

function drawGate() // the ice wall in front of the flag.
{
	var g = snow.gate;
	if(g.melt >= 1)
	{
		return;
	}
	var top = g.melt * height; // sinks into the ground when it melts.
	noStroke();
	fill(122,184,224,225);
	rect(g.x - 14, top, 46, height - top);
	fill(172,220,246,235);
	quad(g.x - 14, top, g.x + 10, top, g.x + 2, height, g.x - 14, height);
	fill(226,246,255,230);
	rect(g.x - 8, top + 14, 5, max(0, height - top - 40), 3);
	stroke(214,240,252);
	line(g.x + 8, top + 90, g.x + 26, top + 130);
	line(g.x + 26, top + 130, g.x + 14, top + 175);
	line(g.x + 6, top + 330, g.x + 28, top + 372);
	noStroke();
}
