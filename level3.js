// ------------------------------------------------------------
// LEVEL 3: Volcano world
// Ash field -> geysers -> lava lake -> lava wave -> the crater
// The objective: find 3 ice crystals and freeze the volcano.
// ------------------------------------------------------------
var fire;         // everything that moves or changes in level 3.
var fireProgress; // the chest and the crystals, kept after losing a life.
var fireSky;      // the sky picture, drawn once.

var LAVA_LEFT = 3100;  // the lava lake
var LAVA_RIGHT = 4700;
var CRATER_X = 6800;

var HELMET_X = 7400; // the way into level 4

function resetFireProgress()
{
	fireProgress = {hasStaff:false, crystals:[false, false, false]};
}

function startLevel3(oldCollectables, oldScore)
{
	trees_x = [];
	canyons = [];
	enemies = [];
	fish = [];
	swimmers = [];
	bushes_x = [];
	pit = {x_pos:-99999, width:0};
	boat = {x:-99999, y:0, length:0, hasPlayer:false, isSafe:false, update:function(){ return 0; }};
	flagpole = {isReached:false, x_pos:7650};
	outOfReach = {isReached:false, x_pos:-160};
	
	if(!checkpoint.isReached || checkpoint.x_pos < 6600)
	{
		fireProgress.crystals[2] = false; // the last one has to be carried away from the wave.
	}
	
	fire = {
		facing:1,
		sinkY:0,
		isHurt:false,
		burn:0,    // counts up while the player is burning.
		isInLava:false,
		fallSpeed:0,
		message:0,
		reload:0,  // time until the staff can shoot again.
		freeze:0,  // 0 = burning, 1 = the volcano is frozen.
		shots:[], meteors:[], meteorTime:0,
		checkpoints:[1370, 2990, 4800, 6620],
		holes:[{x:LAVA_LEFT, width:LAVA_RIGHT - LAVA_LEFT}, {x:5700, width:170}, {x:6080, width:190}, {x:6950, width:420}],
		pools:[{x:900, depth:104}, {x:1050, depth:28}, {x:1185, depth:108}],
		chest:{x:760, depth:84},
		crystals:[{x:2060, up:26, depth:64}, {x:3870, up:330, depth:0}, {x:4950, up:44, depth:0}],
		// stone doors: what opens them is checked in isDoorOpen().
		doors:[{x:1290, down:0}, {x:2900, down:0}, {x:4740, down:0}],
		drafts:[{x:3475, width:90, top:265}, {x:3870, width:80, top:330}], // hot air that lifts the player
		wave:{x:4400, isOn:false, end:0},
		imps:[], robots:[], geysers:[], fireballs:[]
	};
	
	var geysers = [[1560,0], [1700,72], [1835,20], [1960,112], [2150,58], [2300,0], [2440,92], [2570,30], [2740,100]];
	for(var i=0; i<geysers.length; i++)
	{
		fire.geysers.push({x:geysers[i][0], depth:geysers[i][1], time:(i*67)%200, frozen:0});
	}
	
	var imps = [[960,64,70], [1160,0,60], [1640,108,70], [2380,44,70], [2700,66,70], [5340,0,60], [6425,0,30]];
	for(var i=0; i<imps.length; i++) // {position, depth, how far it walks}
	{
		fire.imps.push({x:imps[i][0], home_x:imps[i][0], depth:imps[i][1], range:imps[i][2], inc:1.4, up:0, beaten:0});
	}
	
	// the flying robots, glowing hot. {position, lowest, highest, speed}
	fire.robots = [createIceRobot(1080, 100, 230, 2),
				   createIceRobot(2230, 110, 260, 2.5),
				   createIceRobot(4185, 60, 260, 2.5),
				   createIceRobot(5590, 115, 190, 2)];
	
	var balls = [3385, 3790, 4400, 4640]; // jump out of the lava
	for(var i=0; i<balls.length; i++)
	{
		fire.fireballs.push({x:balls[i], time:i*45, up:-60, wait:0});
	}
	
	platforms = [createBasalt(3180, 50, 150, false),
				 createBasalt(3600, 180, 150, false),
				 createBasalt(3990, 130, 150, false),
				 createBasalt(4235, 90, 130, true), // these two sink
				 createBasalt(4460, 80, 130, true)];
	
	decorations = [
		{draw:drawDeadTree, x_pos:60, y_pos:0, size:1.1},
		{draw:drawObsidian, x_pos:240, y_pos:104, size:1, solid:[34,10,40]},
		{draw:drawDeadTree, x_pos:610, y_pos:6, size:0.9},
		{draw:drawRibs, x_pos:420, y_pos:120, size:1},
		{draw:drawObsidian, x_pos:1420, y_pos:122, size:0.8, solid:[34,10,40]},
		{draw:drawDeadTree, x_pos:1500, y_pos:4, size:1},
		{draw:drawRibs, x_pos:2560, y_pos:126, size:0.9},
		{draw:drawObsidian, x_pos:2830, y_pos:122, size:1, solid:[34,10,40]},
		{draw:drawDeadTree, x_pos:2640, y_pos:2, size:1.1},
		{draw:drawObsidian, x_pos:5190, y_pos:4, size:0.8, solid:[34,14,40]},
		{draw:drawObsidian, x_pos:5480, y_pos:4, size:0.9, solid:[34,14,40]},
		{draw:drawObsidian, x_pos:6535, y_pos:4, size:0.8, solid:[34,14,40]},
		{draw:drawDeadTree, x_pos:6660, y_pos:2, size:0.9},
		{draw:drawObsidian, x_pos:7480, y_pos:110, size:1.1, solid:[34,10,40]},
		{draw:drawDeadTree, x_pos:7820, y_pos:2, size:1.1}];
	
	if(checkpoint.isReached) // keep the coins already collected.
	{
		collectables = oldCollectables;
		game_score = oldScore;
	}
	else
	{
		// {position, height above the path}, below 0 is down on the ash.
		var spots = [[180,-60], [330,-110], [560,-40], [860,-52], [960,-112], [1060,-85], [1120,-112], [1190,-60],
					 [1490,-60], [1630,-35], [1770,-105], [1900,-60], [2230,-110], [2360,-70], [2500,-55], [2650,-118], [2800,-40],
					 [3255,95], [3475,180], [3475,250], [3675,225], [3870,180], [3870,255], [4065,175], [4300,140], [4525,130],
					 [5080,30], [5330,120], [5610,30], [5785,150], [5975,40], [6175,150], [6535,130],
					 [7060,40], [7160,40], [7260,40], [7500,-50]];
		collectables = [];
		for(var i=0; i<spots.length; i++)
		{
			collectables.push({x_pos:spots[i][0], y_pos:floorPos_y-spots[i][1], size:27, size2:38, isFound:false});
		}
		game_score = startScore;
	}
	
	if(!fireSky)
	{
		createFireSky();
	}
}

function countCrystals()
{
	var count = 0;
	for(var i=0; i<3; i++)
	{
		if(fireProgress.crystals[i])
		{
			count += 1;
		}
	}
	return count;
}

function isDoorOpen(number) // 0 needs the chest, 1 and 2 need the crystal before them.
{
	return number == 0 ? fireProgress.hasStaff : fireProgress.crystals[number - 1];
}

// ------------------------------
// Moving
// ------------------------------
function moveLevel3()
{
	if(isFlying || isPlummeting || isLeft == isRight)
	{
		return;
	}
	var speed = isLeft ? -4.6 : 4.6;
	var x = gameChar_x - scrollPos;
	fire.facing = isLeft ? -1 : 1;
	
	if(x + speed < outOfReach.x_pos + 20 || !canWalk(speed, 0))
	{
		return;
	}
	for(var i=0; i<fire.doors.length; i++) // closed doors, from both sides.
	{
		var away = fire.doors[i].x - x;
		if(!isDoorOpen(i) && abs(away) > abs(away - speed) && abs(away - speed) < 34)
		{
			return;
		}
	}
	moveWorld(speed);
}

function isInPool(p, x, depth)
{
	return sq((x - p.x)/62) + sq((depth - p.depth)/18) < 1;
}

function isOverLava(x, depth)
{
	if(fire.freeze >= 1)
	{
		return false; // frozen lava can be walked on.
	}
	for(var i=0; i<fire.holes.length; i++)
	{
		if(x > fire.holes[i].x && x < fire.holes[i].x + fire.holes[i].width)
		{
			fire.sinkY = floorPos_y + 200;
			return true;
		}
	}
	for(var i=0; i<fire.pools.length; i++)
	{
		if(isInPool(fire.pools[i], x, depth))
		{
			fire.sinkY = floorPos_y + depth + 4;
			return true;
		}
	}
	return false;
}

// ------------------------------
// Everything that happens in level 3, once every frame
// ------------------------------
function updateLevel3()
{
	if(!fire.hasHelmet && fire.freeze > 0 && abs(gameChar_x - scrollPos - HELMET_X) < 40) // for level 4
	{
		fire.hasHelmet = true;
		playSound('chest', 0.4);
	}
	var x = gameChar_x - scrollPos;
	var feet = floorPos_y + gameChar_depth - gameChar_y; // how high the player is above the ground.
	
	for(var i=0; i<fire.checkpoints.length; i++)
	{
		var c = fire.checkpoints[i];
		if(!isPlummeting && x >= c && (!checkpoint.isReached || checkpoint.x_pos < c))
		{
			checkpoint.isReached = true;
			checkpoint.x_pos = c;
			playSound('ignite', 0.4);
		}
	}
	for(var i=0; i<fire.doors.length; i++)
	{
		if(isDoorOpen(i))
		{
			if(fire.doors[i].down == 0)
			{
				playNear('stone', fire.doors[i].x, 0.5);
			}
			fire.doors[i].down = min(1, fire.doors[i].down + 0.02);
		}
	}
	
	updateChestAndCrystals(x, feet);
	updateDrafts(x, feet);
	if(fire.freeze == 0) // the volcano stops everything when it is frozen.
	{
		updateGeysers(x, feet);
		updateMeteors(x, feet);
		updateFireballs(x, feet);
		updateFireEnemies(x, feet);
		updateWave(x);
	}
	updateIceShots();
	
	// the lava burns as soon as the feet touch it.
	if(isPlummeting)
	{
		gameChar_y += 5; // drops in quickly
	}
	if(!isFlying && fire.freeze < 1)
	{
		var pool = isPlummeting && !isOverLavaHole(x);
		if(pool || (isOverLavaHole(x) && gameChar_y >= getLavaTop()))
		{
			fire.isInLava = true;
			fire.sinkY = pool ? floorPos_y + gameChar_depth + 4 : getLavaTop() + 3;
			gameChar_y = min(gameChar_y, fire.sinkY + 6);
			startBurning();
		}
	}
	if(fire.isHurt)
	{
		fire.isHurt = false;
		if(!isFlying && !isPlummeting)
		{
			startBurning();
		}
	}
}

// ------------------------------
// Burning
// ------------------------------
function getLavaTop()
{
	return floorPos_y + 46*(1 - fire.freeze) + 2;
}

function isOverLavaHole(x)
{
	for(var i=0; i<fire.holes.length; i++)
	{
		if(x > fire.holes[i].x && x < fire.holes[i].x + fire.holes[i].width)
		{
			return true;
		}
	}
	return false;
}

function startBurning()
{
	if(fire.burn == 0)
	{
		fire.burn = 1;
		fire.fallSpeed = 0;
		isPlummeting = false;
		playSound('burn', 0.5);
		if(fire.isInLava)
		{
			playSound('sizzle', 0.4);
		}
	}
}

function updateBurning() // everything else waits while this plays, then a life is lost.
{
	fire.burn += 1;
	if(fire.isInLava)
	{
		gameChar_y += 0.9; // sinks slowly
	}
	else
	{
		// hit in the air: keeps falling until it lands on something.
		var x = gameChar_x - scrollPos;
		var oldY = gameChar_y;
		fire.fallSpeed += GRAVITY;
		var newY = gameChar_y + fire.fallSpeed;
		var ground_y = floorPos_y + gameChar_depth;
		for(var i=0; i<platforms.length; i++)
		{
			if(platforms[i].checkContact(x, oldY, newY))
			{
				newY = platforms[i].y;
				fire.fallSpeed = 0;
			}
		}
		if(isOverLavaHole(x))
		{
			if(newY >= getLavaTop())
			{
				fire.isInLava = true;
				fire.sinkY = getLavaTop() + 3;
				playSound('sizzle', 0.4);
			}
		}
		else if(newY >= ground_y)
		{
			newY = max(oldY, ground_y);
			fire.fallSpeed = 0;
		}
		gameChar_y = newY;
	}
	
	if(fire.burn > 85)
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

function drawBurningPlayer()
{
	var t = min(fire.burn, 85);
	var black = min(1, t/42);              // turns into charcoal
	var gone = constrain((t - 52)/22, 0, 1); // then falls apart
	var x = gameChar_x;
	var y = gameChar_y;
	var shake = gone == 0 ? 2.5*sin(t*1.9) : 0;
	
	push();
	if(fire.isInLava) // only the part above the lava is drawn.
	{
		drawingContext.save();
		drawingContext.beginPath();
		drawingContext.rect(0, 0, width, fire.sinkY);
		drawingContext.clip();
	}
	noStroke();
	fill(255,130,40, 60*(1 - gone));
	ellipse(x, y - 34, 130 + 14*sin(t*0.5), 140);
	
	// flames behind the body
	drawFlames(x, y, t, 1 - gone, 0);
	
	push();
	translate(x + shake, y);
	scale(1 + gone*0.25, 1 - gone*0.86); // falls down into a heap
	function burnt(red, green, blue)
	{
		return color(red + (30-red)*black, green + (24-green)*black, blue + (28-blue)*black);
	}
	stroke(40,20,20);
	fill(burnt(50,50,60));//legs
	rect(-9, -20, 7, 20);
	rect(3, -20, 7, 20);
	var wave = 0.5*sin(t*0.7); // the arms wave in the air
	fill(burnt(255,222,173));
	push();
	translate(-11, -42);
	rotate(2.5 + wave);
	rect(-3, 0, 7, 24, 3);
	pop();
	push();
	translate(11, -42);
	rotate(-2.5 - wave);
	rect(-3, 0, 7, 24, 3);
	pop();
	fill(burnt(255,127,80));//body
	rect(-10, -46, 20, 28, 2);
	fill(burnt(255,222,173));//head
	ellipse(0, -58, 25, 25);
	noStroke();
	fill(255);//big eyes and an open mouth
	ellipse(-5, -60, 8, 9);
	ellipse(5, -60, 8, 9);
	fill(0);
	ellipse(-5, -60, 3, 3);
	ellipse(5, -60, 3, 3);
	fill(90,10,10);
	ellipse(0, -51, 7, 6 + 2*sin(t*0.9));
	if(black > 0.5) // glowing cracks in the charcoal
	{
		stroke(255, 120 + 60*sin(t*0.6), 30, 255*(1 - gone));
		strokeWeight(2);
		line(-6, -42, 1, -34);
		line(1, -34, -3, -25);
		line(6, -40, 4, -30);
		strokeWeight(1);
	}
	pop();
	
	// flames in front
	drawFlames(x, y, t, 1 - gone, 1);
	
	if(gone > 0 && !fire.isInLava) // a small heap of ash with smoke
	{
		noStroke();
		fill(44,38,44, 255*gone);
		ellipse(x, y - 2, 50, 15);
		ellipse(x - 5, y - 8, 28, 15);
		fill(255,120,40, 200*gone*(0.6 + 0.4*sin(t*0.5)));
		ellipse(x - 9, y - 6, 6, 4);
		ellipse(x + 10, y - 4, 5, 3);
	}
	if(fire.isInLava)
	{
		drawingContext.restore();
	}
	noStroke();
	for(var i=0; i<5; i++) // smoke
	{
		var s = t - 18 - i*9;
		if(s > 0)
		{
			fill(60,48,54, max(0, 150 - s*2.6));
			ellipse(x + 10*sin(s*0.09 + i*2), min(y, fire.isInLava ? fire.sinkY : y) - 50 - s*1.5, 18 + s*0.6, 16 + s*0.5);
		}
	}
	if(fire.isInLava) // the lava splashes and burns around the player
	{
		for(var i=-4; i<=4; i++)
		{
			var k = min(1, t/34);
			fill(255, 150 + abs(i)*14, 50, 255*(1 - k));
			ellipse(x + i*(8 + k*13), fire.sinkY - (76 - abs(i)*10)*4*k*(1-k), 10 - k*3, 12 - k*4);
		}
		drawFlames(x, fire.sinkY + 4, t, 0.7*(1 - gone), 1);
	}
	pop();
}

function drawFlames(x, y, t, size, isFront)
{
	var grow = min(1, t/14)*size;
	if(grow <= 0.03)
	{
		return;
	}
	noStroke();
	for(var i=0; i<5; i++)
	{
		var side = (i - 2)*(isFront ? 7 : 11);
		var tall = (isFront ? 34 : 86) + 16*sin(t*0.55 + i*1.9 + isFront);
		tall *= grow*(1 - abs(i - 2)*0.16);
		var bend = 6*sin(t*0.4 + i);
		var wide = (isFront ? 7 : 12)*grow + 1;
		fill(245,82,24, isFront ? 200 : 235);
		triangle(x + side - wide, y + 2, x + side + wide, y + 2, x + side + bend, y - tall);
		fill(255,178,50, 225);
		triangle(x + side - wide*0.6, y + 2, x + side + wide*0.6, y + 2, x + side + bend*0.7, y - tall*0.66);
	}
	fill(255,244,170, 220);
	triangle(x - 6*grow, y + 2, x + 6*grow, y + 2, x + 3*sin(t*0.5), y - (isFront ? 16 : 34)*grow);
}

function updateChestAndCrystals(x, feet)
{
	if(!fireProgress.hasStaff && abs(x - fire.chest.x) < 54 && abs(gameChar_depth - fire.chest.depth) < 24 && feet < 60)
	{
		fireProgress.hasStaff = true;
		fire.message = 330;
		playSound('chest', 0.5);
		levelcompleteSound.play();
	}
	fire.message = max(0, fire.message - 1);
	
	for(var i=0; i<3; i++)
	{
		var c = fire.crystals[i];
		if(!fireProgress.crystals[i] && abs(x - c.x) < 32 && abs(gameChar_depth - c.depth) < 22
		   && c.up > feet - 25 && c.up < feet + 85)
		{
			fireProgress.crystals[i] = true;
			coinSound.play();
			if(i == 2 && !isFlying)
			{
				fire.wave.isOn = true; // run!
				playSound('stone', 0.6);
			}
		}
	}
	
	// bring all three to the crater
	if(fire.freeze > 0)
	{
		fire.freeze = min(1, fire.freeze + 0.008);
	}
	else if(countCrystals() == 3 && !isPlummeting && !isFlying && abs(x - CRATER_X) < 40)
	{
		fire.freeze = 0.008;
		playSound('icegrow', 0.55);
		levelcompleteSound.play();
	}
}

function updateDrafts(x, feet) // hot air pushes the player up, until the top.
{
	for(var i=0; i<fire.drafts.length; i++)
	{
		var d = fire.drafts[i];
		if(!isFlying && !isPlummeting && abs(x - d.x) < d.width/2 && feet < d.top)
		{
			velocityY = max(velocityY - 1.1, -5);
			isBouncing = true; // letting go of jump does not stop it.
		}
	}
}

function updateGeysers(x, feet) // 200 frames: quiet, then bubbles as a warning, then fire.
{
	for(var i=0; i<fire.geysers.length; i++)
	{
		var g = fire.geysers[i];
		if(g.frozen > 0)
		{
			g.frozen -= 1;
			g.time = 0;
			continue;
		}
		g.time = (g.time + 1) % 200;
		if(g.time == 151)
		{
			playNear('geyser', g.x, 0.3);
		}
		if(g.time > 150 && abs(x - g.x) < 27 && abs(gameChar_depth - g.depth) < 17 && feet < 200)
		{
			fire.isHurt = true;
		}
	}
}

function updateMeteors(x, feet) // a shadow shows where it lands.
{
	if(x > 1450 && x < 2800 && !isFlying)
	{
		fire.meteorTime += 1;
		if(fire.meteorTime > 100)
		{
			fire.meteorTime = 0;
			fire.meteors.push({x:constrain(x + random(-90, 190), 1450, 2820),
							   depth:constrain(gameChar_depth + random(-35, 35), 0, MAX_DEPTH), time:0});
		}
	}
	for(var i=fire.meteors.length-1; i>=0; i--)
	{
		var m = fire.meteors[i];
		m.time += 1;
		if(m.time == 71)
		{
			playNear('boom', m.x, 0.4);
		}
		if(m.time > 68 && m.time < 76 && abs(x - m.x) < 36 && abs(gameChar_depth - m.depth) < 18 && feet < 60)
		{
			fire.isHurt = true;
		}
		if(m.time > 110)
		{
			fire.meteors.splice(i, 1);
		}
	}
}

function updateFireballs(x, feet)
{
	for(var i=0; i<fire.fireballs.length; i++)
	{
		var b = fire.fireballs[i];
		b.time = (b.time + 1) % 170;
		if(b.time == 14 && b.wait == 0)
		{
			playNear('fireball', b.x, 0.25);
		}
		b.up = b.time < 95 ? -60 + 380*sin(PI*b.time/95) : -60;
		if(b.wait > 0) // it was frozen
		{
			b.wait -= 1;
			b.up = -60;
		}
		if(abs(x - b.x) < 24 && b.up + 14 > feet && b.up - 14 < feet + 66)
		{
			fire.isHurt = true;
		}
	}
}

function updateFireEnemies(x, feet)
{
	for(var i=0; i<fire.imps.length; i++)
	{
		var m = fire.imps[i];
		if(m.beaten > 0)
		{
			m.beaten += 1;
			continue;
		}
		m.x += m.inc;
		if((m.x > m.home_x + m.range && m.inc > 0) || (m.x < m.home_x - m.range && m.inc < 0))
		{
			m.inc *= -1;
		}
		m.up = abs(26*sin(frameCount*0.09 + i)); // hops
		if(abs(x - m.x) < 28 && abs(gameChar_depth - m.depth) < 16 && feet < m.up + 38)
		{
			fire.isHurt = true;
		}
	}
	for(var i=0; i<fire.robots.length; i++)
	{
		var b = fire.robots[i];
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
			fire.isHurt = true;
		}
	}
}

function updateWave(x)
{
	var w = fire.wave;
	if(!w.isOn)
	{
		return;
	}
	if(w.end > 0 || w.x > 6520) // it cools down before the crater.
	{
		w.end += 0.02;
		if(w.end >= 1)
		{
			w.isOn = false;
		}
		return;
	}
	w.x = max(w.x + 3.9, x - 620); // never too far behind
	if(x < w.x - 6)
	{
		fire.isHurt = true;
	}
}

// ------------------------------
// The ice staff
// ------------------------------
function shootIce() // the S key
{
	if(fireProgress.hasStaff && fire.reload == 0 && fire.burn == 0 && gameState == 'playing' && !isPlummeting)
	{
		var feet = floorPos_y + gameChar_depth - gameChar_y;
		var angle = aim.isOn ? atan2(aim.y, aim.x) : (fire.facing > 0 ? 0 : PI); // any direction, or straight ahead
		if(aim.isOn && abs(aim.x) > 0.25*abs(aim.y))
		{
			fire.facing = aim.x < 0 ? -1 : 1;
		}
		fire.reload = 20;
		fire.shots.push({x:gameChar_x - scrollPos + 30*cos(angle), depth:gameChar_depth, up:feet + 38 - 30*sin(angle),
						 inc:10*cos(angle), rise:-10*sin(angle), time:0});
		playSound('iceshot', 0.35);
	}
}

function updateIceShots()
{
	fire.reload = max(0, fire.reload - 1);
	pointAtMouse(gameChar_x, gameChar_y - 38);
	if(aim.isOn)
	{
		shootIce(); // keeps shooting while aiming.
	}
	for(var i=fire.shots.length-1; i>=0; i--)
	{
		var s = fire.shots[i];
		s.x += s.inc;
		s.up = max(8, s.up + s.rise); // slides along the ground
		s.time += 1;
		var hasHit = false;
		for(var j=0; j<fire.imps.length; j++)
		{
			var m = fire.imps[j];
			if(m.beaten == 0 && abs(s.x - m.x) < 26 && abs(s.depth - m.depth) < 28 && abs(s.up - m.up - 24) < 42)
			{
				m.beaten = 1;
				hasHit = true;
			}
		}
		for(var j=0; j<fire.robots.length; j++)
		{
			var b = fire.robots[j];
			if(b.beaten == 0 && abs(s.x - b.x) < 30 && s.depth < 34 && abs(s.up - b.up) < 42)
			{
				b.beaten = 1;
				hasHit = true;
			}
		}
		for(var j=0; j<fire.fireballs.length; j++)
		{
			var f = fire.fireballs[j];
			if(f.wait == 0 && abs(s.x - f.x) < 24 && abs(s.up - f.up) < 34)
			{
				f.wait = 200;
				hasHit = true;
			}
		}
		for(var j=0; j<fire.geysers.length; j++)
		{
			var g = fire.geysers[j];
			if(g.frozen == 0 && g.time > 100 && abs(s.x - g.x) < 18 && abs(s.depth - g.depth) < 24 && s.up < 200)
			{
				g.frozen = 260;
				hasHit = true;
			}
		}
		if(hasHit)
		{
			playSound('shatter', 0.4);
		}
		if(hasHit || s.time > 46)
		{
			fire.shots.splice(i, 1);
		}
	}
}

// ------------------------------
// Platforms in the lava lake
// ------------------------------
function createBasalt(x, up, length, isSinking)
{
	var p = createPlatforms(x, floorPos_y - up, length);
	var top = p.y;
	p.standing = 0;
	p.onStand = function()
	{
		this.standing = 3;
	};
	p.update = function()
	{
		if(!isSinking || fire.freeze > 0)
		{
			return;
		}
		if(this.standing > 0) // sinks slowly under the player, then comes back up.
		{
			this.standing -= 1;
			this.y += 1.1;
			gameChar_y += isGrounded ? 1.1 : 0;
		}
		else
		{
			this.y = max(top, this.y - 1.5);
		}
	};
	p.draw = function()
	{
		noStroke();
		if(isSinking) // a floating rock
		{
			fill(64,50,56);
			quad(this.x + 6, this.y + 10, this.x + this.length - 6, this.y + 10,
				 this.x + this.length - 34, this.y + 44, this.x + 30, this.y + 44);
			fill(255,120,40,120);
			quad(this.x + 34, this.y + 36, this.x + this.length - 38, this.y + 36,
				 this.x + this.length - 44, this.y + 44, this.x + 40, this.y + 44);
		}
		else // columns of stone standing in the lava
		{
			for(var i=0; i<5; i++)
			{
				var wide = (this.length - 16)/5;
				fill(i % 2 == 0 ? 62 : 52, i % 2 == 0 ? 49 : 41, i % 2 == 0 ? 56 : 48);
				rect(this.x + 8 + i*wide, this.y + 10, wide, height - this.y);
			}
		}
		fill(98,80,86);
		rect(this.x, this.y, this.length, 18, 5);
		fill(136,114,116);
		rect(this.x + 10, this.y + 3, this.length*0.4, 4, 2);
	};
	return p;
}

// ------------------------------
// Drawing the world
// ------------------------------
function createFireSky()
{
	fireSky = createGraphics(width, height);
	var ctx = fireSky.drawingContext;
	var g = ctx.createLinearGradient(0, 0, 0, floorPos_y);
	g.addColorStop(0, 'rgb(38,12,30)');
	g.addColorStop(0.5, 'rgb(112,28,34)');
	g.addColorStop(1, 'rgb(232,104,44)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, width, height);
}

function mixColour(hot, cold) // changes from hot to cold while the volcano freezes.
{
	var t = fire.freeze;
	return color(hot[0] + (cold[0]-hot[0])*t, hot[1] + (cold[1]-hot[1])*t, hot[2] + (cold[2]-hot[2])*t);
}

function drawVolcano() // the big one far away, always in sight.
{
	var x = 640 + scrollPos*0.03;
	noStroke();
	if(fire.freeze < 1)
	{
		for(var i=0; i<9; i++) // smoke
		{
			var t = (frameCount*0.5 + i*40) % 360;
			fill(58,34,44, (150 - t*0.4)*(1 - fire.freeze));
			ellipse(x + 26*sin(t*0.02 + i) + t*0.35, 128 - t*0.42, 60 + t*0.34, 44 + t*0.24);
		}
		fill(255,150,50, 50*(1 - fire.freeze));
		ellipse(x, 142, 260, 170);
		for(var i=0; i<14; i++) // glowing rocks thrown out of the top
		{
			var t = (frameCount*0.9 + i*23) % 110;
			fill(255, 200 - t, 70, (255 - t*2)*(1 - fire.freeze));
			ellipse(x + (i - 6.5)*t*0.24, 140 - t*2.3 + t*t*0.026, 6, 6);
		}
	}
	fill(mixColour([64,30,40], [96,128,176]));
	quad(x - 50, 140, x + 50, 140, x + 330, floorPos_y, x - 330, floorPos_y);
	fill(mixColour([48,22,32], [70,100,150]));
	quad(x + 14, 140, x + 50, 140, x + 330, floorPos_y, x + 90, floorPos_y);
	// lava running down, turns into ice
	fill(mixColour([255,122,36], [178,230,255]));
	quad(x - 50, 140, x + 50, 140, x + 40, 154, x - 40, 154);
	quad(x - 26, 150, x - 8, 150, x - 40, 268, x - 60, 268);
	quad(x + 6, 150, x + 24, 150, x + 62, 330, x + 34, 330);
	quad(x - 60, 262, x - 42, 262, x - 84, 372, x - 98, 372);
	fill(mixColour([255,214,90], [240,252,255]));
	quad(x + 11, 152, x + 18, 152, x + 50, 310, x + 43, 310);
	if(fire.freeze > 0.3) // snow on the top
	{
		var s = (fire.freeze - 0.3)/0.7;
		fill(244,250,255, 255*s);
		quad(x - 50, 138, x + 50, 138, x + 50 + 50*s, 140 + 52*s, x - 50 - 50*s, 140 + 52*s);
	}
}

function drawFireHills()
{
	noStroke();
	fill(mixColour([88,32,38], [92,116,164]));
	drawRidge(0.1, 372, 46, 118);
	fill(mixColour([56,24,34], [66,88,136]));
	drawRidge(0.22, 398, 38, 86);
}

function drawRidge(speed, y, tall, gap) // sharp black rocks
{
	var first = floor(-scrollPos*speed/gap);
	for(var i=first-1; i<first+width/gap+2; i++)
	{
		var x = i*gap + scrollPos*speed;
		var high = tall*(0.6 + (abs(i*37)%50)/60);
		quad(x - gap*0.75, floorPos_y + 2, x - gap*0.12, y - high, x + gap*0.16, y - high*0.8, x + gap*0.8, floorPos_y + 2);
	}
	rect(0, y + 14, width, floorPos_y - y - 12);
}

function drawAshGround()
{
	var left = -scrollPos - 20;
	noStroke();
	fill(mixColour([64,50,56], [166,184,212]));
	rect(left, floorPos_y, width + 40, height - floorPos_y);
	fill(mixColour([98,78,82], [226,238,250]));
	rect(left, floorPos_y, width + 40, 6);
	for(var i=floor(left/150); i<(left + width + 200)/150; i++)
	{
		var x = i*150 + abs(i*47)%60;
		var y = floorPos_y + 26 + abs(i*61)%100;
		fill(mixColour([52,40,46], [146,166,200]));
		ellipse(x, y, 74, 8);
		if(i % 3 == 0) // glowing cracks
		{
			strokeWeight(3);
			stroke(mixColour([255, 116 + 40*sin(frameCount*0.05 + i), 40], [190,232,255]));
			line(x + 50, y - 6, x + 72, y);
			line(x + 72, y, x + 66, y + 9);
			line(x + 72, y, x + 96, y - 3);
			strokeWeight(1);
			noStroke();
		}
	}
	for(var i=0; i<fire.pools.length; i++)
	{
		var p = fire.pools[i];
		fill(mixColour([38,28,34], [140,170,206]));
		ellipse(p.x, floorPos_y + p.depth, 140, 46);
		fill(mixColour([255,104,28], [170,222,250]));
		ellipse(p.x, floorPos_y + p.depth, 124, 36);
		fill(mixColour([255,190,64], [226,246,255]));
		ellipse(p.x - 12, floorPos_y + p.depth - 2, 60 + 8*sin(frameCount*0.06 + i), 13);
	}
}

function drawLavaHoles()
{
	noStroke();
	for(var i=0; i<fire.holes.length; i++)
	{
		var h = fire.holes[i];
		fill(30,18,26);
		rect(h.x, floorPos_y, h.width, height - floorPos_y);
		fill(84,64,68);
		quad(h.x, floorPos_y, h.x + 5, floorPos_y, h.x + 14, height, h.x, height);
		fill(50,38,46);
		quad(h.x + h.width - 16, floorPos_y, h.x + h.width, floorPos_y, h.x + h.width, height, h.x + h.width - 26, height);
	}
	drawLava();
}

function drawLava() // also drawn over the player while falling in.
{
	noStroke();
	for(var i=0; i<fire.holes.length; i++)
	{
		var h = fire.holes[i];
		if(h.x + scrollPos > width || h.x + h.width + scrollPos < 0)
		{
			continue;
		}
		// rises to the edge while it freezes, so the player can walk across
		var top = floorPos_y + 46*(1 - fire.freeze) + 2;
		fill(mixColour([246,84,22], [150,208,240]));
		rect(h.x + 8*(1 - fire.freeze), top, h.width - 26*(1 - fire.freeze), height - top);
		fill(mixColour([255,196,70], [232,248,255]));
		rect(h.x + 8*(1 - fire.freeze), top, h.width - 26*(1 - fire.freeze), 4);
		for(var x=h.x + 40; x<h.x + h.width - 50; x+=74) // bright spots and bubbles
		{
			var n = floor(x/74);
			fill(mixColour([255,146,42], [206,238,252]));
			ellipse(x + 12*sin(frameCount*0.02 + n)*(1 - fire.freeze), top + 24 + (n*31)%66, 54, 9);
			if(fire.freeze == 0)
			{
				var t = (frameCount + n*29) % 90;
				fill(255,214,110, 220 - t*2.4);
				ellipse(x + 20, top + 2, t*0.18, t*0.16);
			}
		}
	}
}

function drawFireWorld()
{
	image(fireSky, 0, 0, width, height);
	if(fire.freeze > 0) // the sky turns blue again
	{
		noStroke();
		fill(108,170,232, 225*fire.freeze);
		rect(0, 0, width, height);
	}
	drawVolcano();
	drawFireHills();
	push();
	translate(scrollPos, 0);
	drawAshGround();
	drawLavaHoles();
	
	// rock wall at the left end
	noStroke();
	fill(44,32,40);
	rect(outOfReach.x_pos - 600, 0, 610, height);
	fill(78,60,66);
	rect(outOfReach.x_pos - 6, 0, 16, height);
	
	for(var i=0; i<platforms.length; i++)
	{
		if(gameState == 'playing' && fire.burn == 0)
		{
			platforms[i].update();
		}
		platforms[i].draw();
	}
	drawDrafts();
	drawFireballs();
	drawLava();
	for(var i=0; i<fire.checkpoints.length; i++)
	{
		drawIceTorch(fire.checkpoints[i], checkpoint.isReached && checkpoint.x_pos >= fire.checkpoints[i]);
	}
	drawCrater();
	renderFlagpole();
	if(!fire.hasHelmet) // the diving helmet waits on a rock near the flag.
	{
		noStroke();
		fill(70,64,84);
		quad(HELMET_X - 30, floorPos_y + 3, HELMET_X + 30, floorPos_y + 3, HELMET_X + 20, floorPos_y - 20, HELMET_X - 20, floorPos_y - 20);
		drawDivingHelmet(HELMET_X, floorPos_y - 38);
	}
	drawFireDoors();
	for(var i=0; i<collectables.length; i++)
	{
		if(!collectables[i].isFound)
		{
			drawCollectable(collectables[i]);
			checkCollectable(collectables[i]);
		}
	}
	drawDecorations(false);
	drawFireThings(false);
	pop();
}

function drawFireFront() // everything in front of the player, inside the scrolled world.
{
	drawDecorations(true);
	drawFireThings(true);
	drawWave();
	
	var x = gameChar_world_x;
	if(fire.wave.isOn && fire.wave.end == 0)
	{
		drawHint(x, gameChar_y - 100, "RUN!");
	}
	for(var i=0; i<fire.doors.length; i++)
	{
		if(!isDoorOpen(i) && !isFlying && fire.doors[i].x - x > 0 && fire.doors[i].x - x < 170)
		{
			drawHint(fire.doors[i].x - 40, floorPos_y - 175, i == 0 ? "Open the chest first" : "Find the ice crystal first");
		}
	}
	if(!fireProgress.hasStaff && abs(x - fire.chest.x) < 260)
	{
		drawHint(fire.chest.x, floorPos_y + fire.chest.depth - 78, "Your igloo key fits here!");
	}
	else if(fire.freeze == 0 && countCrystals() < 3 && abs(x - CRATER_X) < 130)
	{
		drawHint(CRATER_X, floorPos_y - 190, "Bring 3 ice crystals here");
	}
	else if(x > HELMET_X - 330)
	{
		drawHint(HELMET_X, floorPos_y - 130, fire.hasHelmet ? "You got a diving helmet! Next stop: the sea" : "What's that by the flag?");
	}
	else if(abs(x - 3475) < 180 && gameChar_y > floorPos_y - 120)
	{
		drawHint(3475, floorPos_y - 230, "Hot air lifts you up!");
	}
}

function drawFireThings(inFront)
{
	if((fire.chest.depth > gameChar_depth) == inFront)
	{
		drawFireChest();
	}
	for(var i=0; i<3; i++)
	{
		var c = fire.crystals[i];
		if(!fireProgress.crystals[i] && (c.depth > gameChar_depth) == inFront)
		{
			drawIceCrystal(c.x, floorPos_y + c.depth - c.up + 5*sin(frameCount*0.06), 1);
		}
	}
	for(var i=0; i<fire.geysers.length; i++)
	{
		if((fire.geysers[i].depth > gameChar_depth) == inFront)
		{
			drawGeyser(fire.geysers[i]);
		}
	}
	if(fire.freeze < 1)
	{
		for(var i=0; i<fire.imps.length; i++)
		{
			if((fire.imps[i].depth > gameChar_depth) == inFront)
			{
				drawImp(fire.imps[i]);
			}
		}
		for(var i=0; i<fire.robots.length && !inFront; i++)
		{
			drawFireRobot(fire.robots[i]);
		}
		for(var i=0; i<fire.meteors.length; i++)
		{
			if((fire.meteors[i].depth > gameChar_depth) == inFront)
			{
				drawMeteor(fire.meteors[i]);
			}
		}
	}
	for(var i=0; i<fire.shots.length; i++)
	{
		var s = fire.shots[i];
		if((s.depth > gameChar_depth) == inFront)
		{
			var y = floorPos_y + s.depth - s.up;
			noStroke();
			fill(160,230,255,90);
			ellipse(s.x - s.inc*0.8, y + s.rise*0.8, 26, 26);
			ellipse(s.x - s.inc*1.6, y + s.rise*1.6, 17, 17);
			fill(120,214,255);
			ellipse(s.x, y, 22, 22);
			fill(240,252,255);
			ellipse(s.x + 2, y - 2, 11, 11);
		}
	}
}

function drawAsh() // grey ash falling and sparks rising, snow once it is frozen.
{
	noStroke();
	for(var i=0; i<70; i++)
	{
		var size = 2 + (i % 3);
		var isSpark = i % 3 == 0 && fire.freeze < 1;
		var y = (i*157 + frameCount*(0.5 + size*0.2)) % height;
		if(isSpark)
		{
			y = height - y;
		}
		var x = i*211 + scrollPos*(0.2 + size*0.1) + 16*sin(frameCount*0.02 + i);
		x = ((x % width) + width) % width;
		if(isSpark)
		{
			fill(255,170,60, 210*(1 - fire.freeze));
		}
		else
		{
			fill(mixColour([150,128,130], [255,255,255]));
		}
		ellipse(x, y, size, size);
	}
}

function drawLevel3Items() // the objective, the key or the staff.
{
	push();
	textFont("Tahoma");
	noStroke();
	if(!fireProgress.hasStaff)
	{
		push();
		translate(36, 78);
		drawKey();
		pop();
	}
	else
	{
		push();
		translate(34, 104);
		scale(0.62);
		drawStaff(0.6);
		pop();
		
		fill(24,14,26,190); // objective
		rect(186, 10, 296, 62, 10);
		fill(255);
		textAlign(LEFT);
		textSize(15);
		text(fire.freeze > 0 ? "Objective complete!" : "Objective: freeze the volcano", 200, 32);
		text(fire.freeze > 0 ? "Cross the ice to the flag" : (countCrystals() == 3 ? "Take them to the crater" : "Ice crystals"), 200, 57);
		for(var i=0; i<3; i++)
		{
			push();
			translate(404 + i*28, 50);
			scale(0.55);
			if(fireProgress.crystals[i])
			{
				drawIceCrystal(0, 0, 0);
			}
			else
			{
				fill(255,255,255,50);
				quad(0, -26, 14, -4, 0, 22, -14, -4);
			}
			pop();
		}
	}
	if(fire.message > 0)
	{
		textAlign(CENTER);
		fill(24,14,26,225);
		rect(width/2 - 300, 176, 600, 104, 14);
		fill(150,228,255);
		textSize(26);
		text("You got the Ice Staff! Aim it anywhere", width/2, 212);
		fill(255);
		textSize(18);
		text("Objective: find 3 ice crystals and freeze the volcano.", width/2, 242);
		text("Ice stops fire enemies, fireballs and geysers.", width/2, 266);
	}
	pop();
}

// ------------------------------
// Things in the volcano world
// ------------------------------
function drawIceCrystal(x, y, glow)
{
	push();
	translate(x, y);
	noStroke();
	if(glow > 0)
	{
		fill(130,220,255, 46 + 20*sin(frameCount*0.08));
		ellipse(0, 0, 100, 100);
		fill(180,236,255,60);
		ellipse(0, 0, 62, 62);
	}
	fill(104,200,250);
	quad(0, -26, 14, -4, 0, 22, -14, -4);
	fill(196,240,255);
	quad(0, -26, 0, 22, -14, -4, -14, -4);
	fill(255);
	quad(-3, -16, -1, -6, -4, 4, -8, -4);
	pop();
}

function drawStaff(angle) // held at 0,0
{
	push();
	rotate(angle);
	noStroke();
	fill(120,84,58);
	rect(-3, -46, 6, 74, 3);
	fill(206,214,232);
	rect(-5, -48, 10, 6, 2);
	fill(130,220,255,70);
	ellipse(0, -58, 34, 34);
	fill(104,200,250);
	quad(0, -74, 9, -58, 0, -46, -9, -58);
	fill(220,246,255);
	quad(0, -74, 0, -46, -9, -58, -9, -58);
	pop();
}

function drawPlayerStaff()
{
	if(!fireProgress.hasStaff || isPlummeting)
	{
		return;
	}
	push();
	translate(gameChar_x + fire.facing*17, gameChar_y - 30);
	scale(fire.facing, 1);
	drawStaff(fire.reload > 8 ? 1.2 : 0.15);
	pop();
}

function drawFireChest()
{
	push();
	translate(fire.chest.x, floorPos_y + fire.chest.depth);
	noStroke();
	fill(30,20,28,150);
	ellipse(4, 0, 84, 14);
	if(fireProgress.hasStaff)
	{
		fill(40,60,104);
		rect(-34, -60, 68, 26, 6);
		fill(18,24,48);
		rect(-29, -36, 58, 12, 3);
	}
	else
	{
		fill(130,220,255, 40 + 18*sin(frameCount*0.07));
		ellipse(0, -26, 140, 110);
		fill(70,112,176);
		rect(-34, -48, 68, 22, 8);
	}
	fill(54,90,150);
	rect(-34, -28, 68, 28, 3);
	fill(196,226,250);
	rect(-26, -28, 5, 28);
	rect(21, -28, 5, 28);
	rect(-7, -31, 14, 14, 2);
	fill(30,40,70);
	ellipse(0, -24, 4, 4);
	pop();
}

function drawGeyser(g)
{
	push();
	translate(g.x, floorPos_y + g.depth);
	noStroke();
	var isFrozen = g.frozen > 0 || fire.freeze > 0.5;
	fill(40,28,34);
	ellipse(0, 0, 78, 24);
	fill(94,72,76);
	arc(0, 0, 70, 26, PI, TWO_PI);
	if(isFrozen)
	{
		fill(170,226,252);
		ellipse(0, -3, 50, 14);
		triangle(-18, -4, -4, -4, -12, -30);
		triangle(-7, -4, 10, -4, 2, -46);
		triangle(6, -4, 20, -4, 14, -26);
		pop();
		return;
	}
	fill(255,110,34);
	ellipse(0, -3, 46, 12);
	if(g.time > 100 && g.time <= 150) // the warning
	{
		fill(255,220,110);
		for(var i=0; i<5; i++)
		{
			var t = (g.time*2 + i*13) % 40;
			ellipse(-16 + i*8, -4 - t*0.9, 8 - t*0.12, 8 - t*0.12);
		}
	}
	else if(g.time > 150)
	{
		var tall = 190*min(1, (g.time - 150)/6)*min(1, (200 - g.time)/6);
		var w = 3*sin(g.time*0.9);
		fill(255,96,28,220);
		quad(-17, -2, 17, -2, 27 + w, -tall, -27 + w, -tall);
		ellipse(w, -tall, 66, 32);
		fill(255,184,60);
		quad(-10, -2, 10, -2, 15 - w, -tall, -15 - w, -tall);
		ellipse(-w, -tall, 38, 20);
		fill(255,242,170);
		quad(-4, -2, 4, -2, 6, -tall*0.8, -6, -tall*0.8);
	}
	pop();
}

function drawMeteor(m)
{
	push();
	translate(m.x, floorPos_y + m.depth);
	noStroke();
	var t = m.time;
	if(t < 72)
	{
		fill(20,8,16, 60 + t*2); // the shadow grows
		ellipse(0, 0, 20 + t*0.75, 6 + t*0.22);
		noFill();
		stroke(255,110,50, 120 + t*1.8);
		ellipse(0, 0, 76, 24);
		noStroke();
		if(t > 40)
		{
			var y = -(72 - t)*17;
			fill(255,130,40,120);
			triangle(-20, y - 22, 20, y - 22, 26, y - 120);
			fill(255,200,80,150);
			triangle(-11, y - 22, 11, y - 22, 16, y - 84);
			fill(74,46,44);
			ellipse(0, y - 20, 48, 46);
			fill(255,120,40);
			ellipse(-8, y - 26, 12, 9);
			ellipse(10, y - 14, 9, 8);
		}
	}
	else
	{
		var s = t - 72; // breaks into pieces
		fill(255,150,50, max(0, 200 - s*10));
		ellipse(0, -8, 60 + s*5, 30 + s*2);
		fill(74,46,44, max(0, 255 - s*7));
		for(var i=-2; i<=2; i++)
		{
			ellipse(i*(9 + s*1.7), -12 - s*2.4 + s*s*0.11 + abs(i)*4, 14, 12);
		}
	}
	pop();
}

function drawFireballs()
{
	noStroke();
	for(var i=0; i<fire.fireballs.length; i++)
	{
		var b = fire.fireballs[i];
		if(b.up < -50 || fire.freeze > 0)
		{
			continue;
		}
		var y = floorPos_y - b.up;
		var side = b.time < 47 ? 1 : -1; // the tail points where it came from
		fill(255,96,28,150);
		triangle(b.x - 17, y, b.x + 17, y, b.x, y + side*58);
		fill(255,110,34);
		ellipse(b.x, y, 38, 38);
		fill(255,196,66);
		ellipse(b.x, y, 25, 25);
		fill(255,246,190);
		ellipse(b.x, y, 12, 12);
	}
}

function drawDrafts() // columns of hot air
{
	if(fire.freeze > 0.5)
	{
		return;
	}
	for(var i=0; i<fire.drafts.length; i++)
	{
		var d = fire.drafts[i];
		noStroke();
		fill(255,214,160,26);
		rect(d.x - d.width/2, floorPos_y - d.top - 20, d.width, d.top + 70, 20);
		noFill();
		strokeWeight(4);
		for(var j=0; j<8; j++)
		{
			var t = (frameCount*2.4 + j*44) % 350;
			var y = floorPos_y + 40 - t*(d.top + 50)/350;
			var x = d.x - d.width/2 + 16 + (j*29) % (d.width - 32);
			stroke(255,232,200, 150*sin(PI*t/350));
			line(x, y, x + 7, y - 12);
			line(x + 7, y - 12, x, y - 24);
		}
		strokeWeight(1);
	}
	noStroke();
}

function drawImp(m) // small angry flame
{
	if(m.beaten > 50)
	{
		return;
	}
	push();
	translate(m.x, floorPos_y + m.depth);
	noStroke();
	fill(24,12,18,130);
	ellipse(0, 0, 40, 9);
	if(m.beaten > 0) // a block of ice that breaks
	{
		var t = m.beaten;
		var see = t < 22 ? 255 : 255 - (t - 22)*9;
		fill(255,140,60, see*0.7);
		ellipse(0, -22, 24, 26);
		fill(160,222,252, see*0.8);
		if(t < 22)
		{
			rect(-20, -44, 40, 44, 5);
		}
		else
		{
			var far = (t - 22)*1.6;
			rect(-20 - far, -44 + far, 17, 19, 4);
			rect(3 + far, -44 + far, 17, 19, 4);
			rect(-20 - far*0.5, -20, 17, 19, 4);
			rect(3 + far*0.5, -20, 17, 19, 4);
		}
		pop();
		return;
	}
	translate(0, -m.up);
	scale(m.inc > 0 ? 1 : -1, 1);
	var f = 3*sin(frameCount*0.4 + m.home_x);
	fill(255,110,40,50);
	ellipse(0, -22, 76, 76);
	fill(238,62,24);
	ellipse(0, -18, 42, 36);
	triangle(-20, -22, -6, -28, -17 + f, -52);
	triangle(-11, -28, 11, -28, f, -64);
	triangle(6, -28, 20, -22, 17 + f, -50);
	fill(255,160,46);
	ellipse(1, -14, 29, 24);
	triangle(-9, -20, 9, -20, f*0.6, -44);
	fill(40,10,14);
	triangle(-9, -24, 0, -18, -8, -14);
	triangle(14, -24, 5, -18, 13, -14);
	arc(3, -10, 18, 11, 0, PI);
	fill(255,246,190);
	triangle(-3, -10, 1, -10, -1, -6);
	triangle(5, -10, 9, -10, 7, -6);
	pop();
}

function drawFireRobot(b) // the flying robot from level 1, made of hot rock.
{
	if(b.beaten > 40)
	{
		return;
	}
	if(b.beaten > 0)
	{
		drawIceRobot(b); // turns into pieces of ice
		return;
	}
	push();
	translate(b.x, floorPos_y - b.up);
	var flap = 7*sin(frameCount*0.3);
	noStroke();
	fill(255,110,34,46);
	ellipse(0, 0, 92, 92);
	fill(226,62,26); // wings of fire
	triangle(-16, -4, -52, -24 + flap, -36, 6);
	triangle(16, -4, 52, -24 + flap, 36, 6);
	fill(255,176,56);
	triangle(-17, -3, -42, -16 + flap, -32, 4);
	triangle(17, -3, 42, -16 + flap, 32, 4);
	stroke(30,16,20);
	fill(72,50,54);
	ellipse(0, 0, 45, 45);
	fill(255,120,36);
	rect(-16, -10, 32, 23, 5);
	fill(255,244,180);
	ellipse(-7, -2, 8, 8);
	ellipse(7, -2, 8, 8);
	ellipse(0, -10, 8, 8);
	for(var i=-2; i<=2; i++)
	{
		line(i*4, 6, i*4, 8);
	}
	stroke(255,150,50);
	line(-19, 6, -12, 14);
	line(14, 12, 19, 4);
	line(-14, -17, -6, -19);
	pop();
}

function drawWave() // the wall of lava behind the player
{
	var w = fire.wave;
	if(!w.isOn)
	{
		return;
	}
	var tall = 330*(1 - w.end);
	var see = 255*(1 - w.end);
	noStroke();
	for(var j=0; j<3; j++)
	{
		var back = j*34;
		fill(j == 0 ? 206 : 255, [58,112,196][j], [22,30,76][j], see);
		beginShape();
		vertex(w.x - 1400, height);
		vertex(w.x - 1400, height - tall);
		vertex(w.x - 170 - back, height - tall + back*0.6);
		for(var i=0; i<=8; i++) // the curling front
		{
			var t = i/8;
			vertex(w.x - 40 - back - 90*(1 - t)*(1 - t) + 34*sin(t*PI) + 7*sin(frameCount*0.2 + i*1.4 + j),
				   height - tall*(1 - t) + back*(1 - t)*0.6);
		}
		endShape(CLOSE);
	}
	fill(255,226,130, see);
	for(var i=0; i<9; i++) // drops
	{
		var t = (frameCount*2 + i*17) % 60;
		ellipse(w.x - 60 + t*1.3, height - tall*0.9 + i*24 - t*1.2 + t*t*0.05, 9 - t*0.1, 9 - t*0.1);
	}
}

function drawIceTorch(x, isLit) // checkpoints, they burn with cold blue fire.
{
	push();
	translate(x, floorPos_y);
	noStroke();
	fill(48,36,44);
	rect(-5, -58, 10, 58);
	rect(-14, -6, 28, 8, 2);
	quad(-17, -70, 17, -70, 9, -54, -9, -54);
	if(isLit)
	{
		var f = 4*sin(frameCount*0.3);
		fill(110,206,255,46);
		ellipse(0, -84, 110, 110);
		fill(70,160,255);
		triangle(-13, -70, 13, -70, f, -112);
		fill(190,238,255);
		triangle(-7, -70, 7, -70, -f*0.6, -94);
	}
	pop();
}

function drawFireDoors() // stone doors that sink into the ground.
{
	for(var i=0; i<fire.doors.length; i++)
	{
		var d = fire.doors[i];
		if(d.down >= 1 || abs(d.x + scrollPos - width/2) > width)
		{
			continue;
		}
		var top = height*d.down;
		noStroke();
		fill(52,38,46);
		rect(d.x - 18, top, 40, height - top);
		fill(82,62,68);
		rect(d.x - 18, top, 14, height - top);
		fill(34,24,32);
		for(var y=40; y<height; y+=74)
		{
			rect(d.x - 18, top + y, 40, 4);
		}
		// shows what is missing
		fill(24,14,22);
		ellipse(d.x + 2, floorPos_y - 92 + top, 34, 46);
		if(i == 0)
		{
			push();
			translate(d.x + 2, floorPos_y - 92 + top);
			scale(0.55);
			drawKey();
			pop();
		}
		else
		{
			fill(120,214,255, 110 + 70*sin(frameCount*0.07));
			quad(d.x + 2, floorPos_y - 110 + top, d.x + 11, floorPos_y - 94 + top,
				 d.x + 2, floorPos_y - 75 + top, d.x - 7, floorPos_y - 94 + top);
		}
	}
}

function drawCrater() // the stone ring where the crystals belong.
{
	push();
	translate(CRATER_X, floorPos_y);
	noStroke();
	fill(48,36,44);
	quad(-64, 6, 64, 6, 46, -26, -46, -26);
	fill(84,66,72);
	rect(-50, -32, 100, 10, 4);
	for(var i=0; i<3; i++)
	{
		var x = -34 + i*34;
		fill(28,18,26);
		ellipse(x, -34, 22, 9);
		if(fire.freeze > i*0.12)
		{
			drawIceCrystal(x, -54, 1);
		}
	}
	if(fire.freeze > 0 && fire.freeze < 1) // a beam of ice goes up to the volcano
	{
		fill(170,232,255, 170*sin(PI*fire.freeze));
		quad(-30, -50, 30, -50, 70, -floorPos_y, -70, -floorPos_y);
		fill(255,255,255, 190*sin(PI*fire.freeze));
		quad(-12, -50, 12, -50, 26, -floorPos_y, -26, -floorPos_y);
	}
	pop();
}

// drawn at 0,0, their places are in decorations.
function drawDeadTree()
{
	fill(36,24,30);
	quad(-9, 0, 9, 0, 4, -78, -5, -78);
	stroke(36,24,30);
	strokeWeight(6);
	line(0, -74, -24, -112);
	line(0, -70, 26, -104);
	strokeWeight(4);
	line(-14, -96, -38, -102);
	line(16, -92, 18, -122);
	line(0, -44, 24, -62);
	strokeWeight(2);
	line(-24, -112, -22, -130);
	line(26, -104, 44, -112);
	strokeWeight(1);
	noStroke();
	fill(255,130,40,150); // still glowing
	ellipse(2, -20, 4, 12);
	ellipse(-2, -48, 3, 10);
}

function drawObsidian()
{
	fill(24,14,22,140);
	ellipse(3, 0, 88, 14);
	fill(40,30,48);
	quad(-36, 0, -24, -30, -6, -46, 8, 0);
	fill(62,48,72);
	quad(-6, -46, 14, -40, 36, 0, 8, 0);
	fill(120,96,134);
	quad(-6, -46, 2, -43, -8, -20, -14, -28);
	fill(255,116,40);
	triangle(14, -2, 19, -2, 15, -20);
}

function drawRibs() // bones of something big
{
	noFill();
	stroke(206,190,170);
	strokeWeight(6);
	for(var i=0; i<4; i++)
	{
		arc(-40 + i*26, 0, 30, 74 - i*9, PI, TWO_PI - 0.5);
	}
	line(-56, -2, 56, -2);
	strokeWeight(1);
	noStroke();
	fill(220,206,186);
	ellipse(70, -12, 38, 28);
	fill(40,26,32);
	ellipse(76, -15, 9, 9);
}
