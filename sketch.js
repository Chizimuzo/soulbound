/*
- Copy your game project code into this file
- for the p5.Sound library look here https://p5js.org/reference/#/libraries/p5.sound
- for finding cool sounds perhaps look here
https://freesound.org/
*/

/*//////// COMMENT: EXPLANATION OF MY CODE //////////

(1.)////EXTENTIONS.
-EsLint

(2.)////BITS I FOUND DIFFICULT.
a.)fixing my canyon, this was difficult for me at some point, 
trying to get the right placement when testing falling down the canyon,
same situation for the collectable too but it was much easier than the canyon,
cause of the tutorial video.

                    IT DOESN'T affect the game !
b.)creating my own Function for preventing me from going beyond the game,
i'm still finding it difficult to be honest, i was thinking of removing it,
totally from the code, cause the game is good either way, but i won't improve my coding skills if i don't tackelt the matter, so it's complete, but i'm certain i'll find the solution. 

3.)/////SKILLS I LEARNT.
a.)i learnt the dist function
b.)constructor function
c.)nested iteration
d.)and using the "this:", by making objects in the function refer to themselves, 

*/



var gameChar_x;
var gameChar_y;
var floorPos_y;
var scrollPos;
var gameChar_world_x;

var isLeft;
var isRight;
var isFalling;
var isPlummeting;

var collectables;
var canyons;
var trees_x;
var clouds;
var mountains;
 
var game_score;
var flagpole;
var lives;
var gameState; // 'playing', 'gameover', or 'complete'
var lifeTokens_x;
var lifeTokens_y;

var gameoverSound;
var coinSound;
var levelcompleteSound;
var fallSound;
var jumpSound;

var platforms;
var pit;        // the big gap that can only be crossed by jumping.
var checkpoint; // small flag before the pit, you come back here after losing a life.
var isFlying = false; // testing mode, press F to fly around and see the level.
var velocityY;  // vertical speed of the character, negative is up.
var isGrounded; // true when standing on the ground or on a platform.
var JUMP_SPEED = 12;
var GRAVITY = 0.4;
var enemies;
var outOfReach;
var fish;
var birds;
var bushes_x;
var bushPic;
var swimmers;
var decorations;
var gameChar_depth = 0; // how far below the path the player stands on the grass, 0 is the path.
var MAX_DEPTH = 130;
var upWalked = false;   // the up arrow was used to walk, so it doesn't also jump.
var isBouncing = false; // thrown up by a mushroom.
var splashTime = 0;     // water drops when stepping in the pond.
var wasInPond = false;
var treasure;           // the key and the chest on the left end.
var boat;

function preload()
{
    soundFormats('mp3','wav','ogg'); //load your sounds here
    
	fallSound = loadSound('assets/fall2.wav');
	fallSound.setVolume(0.1);
	
	gameoverSound = loadSound('assets/gameover.wav');
	gameoverSound.setVolume(0.1);
	
	coinSound = loadSound('assets/coin.wav');
	coinSound.setVolume(0.1);
	
	levelcompleteSound = loadSound('assets/complete.wav');
	levelcompleteSound.setVolume(0.1);
	
	jumpSound = loadSound('assets/jump.wav');
	jumpSound.setVolume(0.2); 
}

function setup()
{
	loadMuted();
	createCanvas(1024, 576);
	createBushPic();
	loadGameSounds(); // the ones in sounds.js
	floorPos_y = height * 3/4;
	lives = START_LIVES;
	gameState = 'playing';
	checkpoint = {x_pos:3860, isReached:false};
	treasure = createTreasure();
	resetFireProgress();
	resetSeaProgress();
	resetCastleProgress();
	resetWestProgress();
	resetTimeProgress();
	resetCityProgress();
	resetSpaceProgress();
	resetArcadeProgress();
	startGame();
}

function draw()
{
	if(level == 2 && snow.isInside && gameState == 'playing')
	{
		playInCabin();
		return;
	}
	if(level == 4) // swimming works differently, so all of it is in level4.js
	{
		playUnderwater();
		return;
	}
	if(level == 5) // and the castle is in level5.js
	{
		playCastle();
		return;
	}
	if(level == 6) // and the train is in level6.js
	{
		playWest();
		return;
	}
	if(level == 7) // and the time machine is in level7.js
	{
		playTime();
		return;
	}
	if(level == 8) // and robot city is in level8.js
	{
		playCity();
		return;
	}
	if(level == 9) // and space is in level9.js
	{
		playSpace();
		return;
	}
	if(level == 10) // and the video game is in level10.js
	{
		playArcade();
		return;
	}
	var enemiesDrawn = false;
	if(level == 2) // the snowy night is drawn in level2.js
	{
		drawSnowWorld();
	}
	else if(level == 3) // and the volcano in level3.js
	{
		drawFireWorld();
	}
	else
	{
	//background(135,206,235);
   background(100, 155, 255); // fill the sky blue.
	drawBackGround(); // draw back ground.
	noStroke();
	drawBirds(); // behind the clouds.
/*1*/push();
/*1*/translate(scrollPos,0);
	drawGreenGround(); // draw green ground.
/*2*/push();
    translate(scrollPos,0);
    drawClouds(); // draw clouds.
/*2*/pop();
    drawMountains(); // draw mountains.
    drawTrees(); // draw trees.
	drawBushes();
	
	drawPit();
	
	cantReach();
	
	for(var i=0; i<platforms.length; i++) //draw platforms.
	{
		platforms[i].draw();
	}
    for(var i=0; i<canyons.length; i++) // draw canyons.
    {
		drawCanyon(canyons[i]);
		if(isInCanyon(canyons[i], gameChar_world_x, gameChar_depth)
		   && gameChar_y >= floorPos_y + gameChar_depth - 10)
		{
			checkCanyon(canyons[i]);
			console.log("Is Plummenting");
        	isPlummeting = true;
		}
		else if(isPlummeting == true)
		{
			gameChar_y += 0.5;
		}
    }	
	drawFish(); // only for looks, they can't hurt you.
	for(var i=0; i<collectables.length; i++) // draw collectables.
    {
        if(!collectables[i].isFound)
        {
			if(!collectables[i].inBush) // coins in the bushes are drawn with the bush.
			{
           		drawCollectable(collectables[i]);
			}
			checkCollectable(collectables[i]);
        }
    }
	renderFlagpole();
	renderCheckpoint();
	drawTreasureKey();
	drawPit(); // water in front of the elevated platforms and the boat.
	drawSwimmers();
	drawDecorations(false); // everything standing behind the player.
	if(gameChar_depth > 20 && gameState == 'playing') // the player is in front of the robots.
	{
		drawEnemies();
		enemiesDrawn = true;
	}
/*1*/pop();
	}
        
///// Draw game character.//////////////////////////
	drawPlayer();
	push();
	translate(scrollPos,0);
	if(level == 2)
	{
		drawSnowFront();
	}
	else if(level == 3)
	{
		drawFireFront();
	}
	else
	{
		drawDecorations(true); // everything standing in front of the player.
	}
	pop();
	
///// Display "Coins:" when collecting coins.///////
	if(level == 2 && !isPlummeting)
	{
		drawSnowfall();
	}
	if(level == 3 && !isPlummeting)
	{
		drawAsh();
	}
	fill(level == 1 ? 0 : 255); // white in the dark levels.
	noStroke();
	textSize(36);
	textFont("Tahoma");
	text("coins: " + game_score, 20, 50);
	if(level == 1)
	{
		drawTreasureText();
	}
	else if(level == 2)
	{
		drawLevel2Items();
	}
	else
	{
		drawLevel3Items();
	}

//// The Canyon is after the game character so when,
//// it falls down into the canyon it gives the, 
//// illusion of it enteting the water!.
	
	if(isPlummeting && level == 2)
	{
		push();
		translate(scrollPos,0);
		drawHoleWater();
		pop();
		drawSnowfall();
	}
	else if(isPlummeting && level == 3)
	{
		push();
		translate(scrollPos,0);
		drawLava();
		pop();
		drawAsh();
	}
	else if(isPlummeting)
	{
/*3*/	push();
/*3*/	translate(scrollPos,0);
//// A copy of my canyon code to give the illusion,
//// of the game character falling directly inside.
		for(var i=0; i<canyons.length; i++) // draw canyons.
		{
			drawCanyon(canyons[i]);
		}
		drawPit(); // same trick, so the character sinks into the water.
		drawSwimmers();
/*3*/	pop();
	}
	
	drawMessages();
	if(gameState != 'playing')
	{
		return;
	}
	
	if(level == 2 && snow.cold > 0) // the player is freezing, nothing else moves.
	{
		updateFreezing();
		checkPlayerDie(); // draws the lives.
		gameChar_world_x = gameChar_x - scrollPos;
		return;
	}
	if(level == 3 && fire.burn > 0) // the player is burning, nothing else moves.
	{
		updateBurning();
		checkPlayerDie(); // draws the lives.
		gameChar_world_x = gameChar_x - scrollPos;
		return;
	}
	
///// Logic to make the game character move or the background scroll.
	var isInPit = isPlummeting && isOverPit(gameChar_world_x, gameChar_depth); // no steering once inside the pit.
	var slow = isInPond() ? 0.5 : 1; // wading through the pond is slower.
	if(level == 2)
	{
		moveLevel2(); // sliding on the ice and the sled.
	}
	else if(level == 3)
	{
		moveLevel3();
	}
	else if(isLeft && !isFlying && !isInPit && canWalk(-5, 0) && gameChar_world_x > outOfReach.x_pos + 20) //moving to the left, stopped by the boundary.
	{
		if(gameChar_x > width * 0.2){
			gameChar_x -= 4*slow;
		}
		else{
			scrollPos += 5*slow;
		}
	}
	if(level == 1 && isRight && !isFlying && !isInPit && canWalk(5, 0)) //moving to the right.
	{
		if(gameChar_x < width * 0.8){
			gameChar_x  += 4*slow;
		}
		else{	// negative for moving against the background.
			scrollPos -= 5*slow;		
		}
	}
	
	///////////////// OlD CODE, "i don't want to get rid of it" /////////////
/*	if(isFalling == true){ //falling into the canyon.
        gameChar_y -= 2;}
    else if(gameChar_y < floorPos_y){
        gameChar_y += 2;
        isPlummeting = false;} */ 

	var boatMoved = boat.update();
	if(boat.hasPlayer && !isFlying) // the boat carries the player.
	{
		if((boatMoved > 0 && gameChar_x < width * 0.8) || (boatMoved < 0 && gameChar_x > width * 0.2)){
			gameChar_x += boatMoved;
		}
		else{
			scrollPos -= boatMoved;
		}
	}
	
	if(isFlying)
	{
		updateFlying();
	}
	else
	{
		updateJump(); // jumping, gravity and landing.
	}
	
	if(isPlummeting){
		gameChar_y += 3;
	}
	if(level == 1)
	{
		checkTreasure();
	}
	
	if(flagpole.isReached == false) // for thr flag.
	{
		checkFlagpole();
	}
	
	if(level == 1 && !isPlummeting && gameChar_world_x >= checkpoint.x_pos)
	{
		checkpoint.isReached = true;
	}
	
	if(outOfReach.isReached == false) // for the left boundary.
	{
		checkCantReach();
	}
	
/*6*/push();
/*6*/translate(scrollPos,0);	
	if(!enemiesDrawn)
	{
		drawEnemies();
	}
	for(var i=0; i<enemies.length; i++) //making the enemies active.
		{
			var isContact = enemies[i].checkContact(gameChar_world_x, gameChar_y);
			if(isContact && !isFlying && !boat.isSafe && gameChar_depth < 40) // safe while flying, on the boat or down on the grass.
			{
				lives -= 1;
				playSound('hurt', 0.4);
				if(lives > 0){
					startGame();
					break;
				}
				else{
					gameState = 'gameover';
					break;
				}}}
/*6*/pop();
	if(level == 2)
	{
		updateLevel2();
	}
	else if(level == 3)
	{
		updateLevel3();
	}
	checkPlayerDie();
	
///// Update real position of gameChar for collision detection.
	gameChar_world_x = gameChar_x - scrollPos;
}
function drawEnemies()
{
	for(var i=0; i<enemies.length; i++)
	{
		enemies[i].draw();
	}
}

// ---------------------
// Key control functions
// ---------------------
function keyPressed() //"key"=keyboard.
{
    if(keyCode == 77) // M key turns the sound off and on.
    {
       setMuted(!isMuted);
       return;
    }
    if(keyCode == 82 && (gameState == 'gameover' || gameState == 'complete')) // R key retries.
    {
       if(level == 10 && gameState == 'complete')
       {
          goToLevel(1); // the whole game again.
       }
       else
       {
          retryGame();
       }
       return;
    }
    if(keyCode == 13 && gameState == 'complete') // Enter key goes on to the next level.
    {
       goToLevel(level < 10 ? level + 1 : 1);
       return;
    }
    if(keyCode == 83) // S key swings the sword or shoots.
    {
       aimSAtMouse(); // at the mouse, when it is used
       if(level == 3)
       {
          shootIce();
       }
       else if(level == 4)
       {
          shootBubble();
       }
       else if(level == 6)
       {
          throwLasso(aim.isOn ? atan2(aim.y, aim.x) : undefined);
       }
       else if(level == 8)
       {
          throwHook(aim.isOn ? atan2(aim.y, aim.x) : undefined);
       }
       else if(level == 9)
       {
          fireBlaster(aim.isOn ? atan2(aim.y, aim.x) : undefined);
       }
       else if(level == 10)
       {
          flipGravity();
       }
       else
       {
          swingSword();
       }
       return;
    }
    if(keyCode >= 48 && keyCode <= 57) // testing: the keys 1 to 9 jump to a level, and 0 to level 10.
    {
       goToLevel(keyCode == 48 ? 10 : keyCode - 48);
       return;
    }
    if(keyCode == 70 && gameState == 'playing' && !isPlummeting && !(level == 3 && fire.burn > 0) && !(level == 2 && snow.cold > 0) && !(level == 4 && sea.dead > 0) && !(level == 5 && castle.dead > 0) && !(level == 6 && west.dead > 0) && !(level == 7 && (chrono.dead > 0 || chrono.travel > 0 || chrono.isRewinding)) && !(level == 8 && city.dead > 0) && !(level == 9 && (space.dead > 0 || space.launch > 0)) && !(level == 10 && arcade.dead > 0)) // F key turns flying on and off.
    {
       isFlying = !isFlying;
       isGrounded = false;
       velocityY = 0;
       return;
    }
    if(keyCode == 37)
    {
       console.log("left arrow");
       isLeft = true; 
	}
    if(keyCode == 39)
    {
       console.log("right arrow");
       isRight = true;
    }
    else if(keyCode == 38)
    {
       console.log("up arrow"); // the jump itself happens in updateJump().
    }
    if(keyCode == 32 || keyCode == 38 || keyCode == 40)
    {
       return false; // stops the page from scrolling.
    }
}

function keyReleased()
{       
    if(keyCode == 37)
    {
       console.log("left arrow");
       isLeft = false;
    }
    if(keyCode == 39)
    {
       console.log("right arrow");
       isRight = false; 
    }
}

// ------------------------------
// Back ground render function
// ------------------------------
function drawBackGround() // three layers of misty hills, far ones scroll slower.
{
	noStroke();
	fill(150,195,222);
	drawHills(0.08, 330, 34, 210);
	fill(140,200,190);
	drawHills(0.16, 368, 26, 150);
	fill(122,188,148);
	drawHills(0.28, 402, 18, 120);
	drawHillTrees(0.28, 402, 18, 120);
}

// height of a hill layer at x. two waves together, so the hills don't look repeated.
function hillY(x, y, size, wide)
{
	return y - size*sin(x/wide) - size*0.5*sin(x/(wide*0.43) + 1);
}

// speed = how much the layer scrolls (0 to 1), y = middle height, size = how tall, wide = how wide.
function drawHills(speed, y, size, wide)
{
	var shift = -scrollPos*speed;
	var bottom = floorPos_y + 50; // the water starts here.
	beginShape();
	vertex(0, bottom);
	for(var x=0; x<=width; x+=8)
	{
		vertex(x, hillY(x + shift, y, size, wide));
	}
	vertex(width, bottom);
	endShape(CLOSE);
}

function drawHillTrees(speed, y, size, wide) // tiny far away trees on a hill layer.
{
	var shift = -scrollPos*speed;
	for(var i=floor(shift/130)-1; i*130 < shift+width+130; i++)
	{
		var hill_x = i*130 + 45*sin(i*7); // uneven spacing.
		var tall = 24 + 7*sin(i*3);
		var x = hill_x - shift;
		var ground = hillY(hill_x, y, size, wide) + 4;
		fill(110,120,95);//trunk
		rect(x-2, ground-6, 4, 7);
		fill(92,162,122);//leaves
		triangle(x, ground-tall-4, x-9, ground-5, x+9, ground-5);
		fill(78,145,110);//shadow
		triangle(x, ground-tall-4, x+4, ground-5, x+9, ground-5);
	}
}

// ------------------------------
// Green ground render function
// ------------------------------
function drawGreenGround()
{
	fill(0,155,0);
	rect(-1920, floorPos_y, width+30, height/4); // 1st green ground.
	rect(-680, floorPos_y, width-200, height/4); // 2nd green ground.
    rect(+362, floorPos_y, width-90, height/4); // 3rd green ground. 
    rect(+1510, floorPos_y, width-100, height/4); // 4th green ground.
    rect(+2655, floorPos_y, pit.x_pos-2655, height/4); // 5th green ground, stops at the pit.
    rect(pit.x_pos + pit.width, floorPos_y, 1500, height/4); // 6th green ground, on the other side of the pit.
}

// ------------------------------
// Game character render function
// ------------------------------
function drawGameChar() // Function to draw the game character.
{   
	if(isLeft && isFalling) // jumping-left code
	{   
		fill(255,222,173);//left hand 
		rect(gameChar_x - 3,
			 gameChar_y - 85, 7, 25, 100);
		
		fill(255,222,173);//head
		ellipse(gameChar_x + 2.5,
				gameChar_y - 64, 25);
		
		fill(255,127,80);//body
		rect(gameChar_x - 5 ,
			 gameChar_y - 52, 15, 27, 2);
		
		fill(255,222,173);//right hand
		rect(gameChar_x + 1,
			 gameChar_y - 75, 7, 25, 100);
		
		fill(64,64,64);//left leg
		quad(gameChar_x - 7,gameChar_y - 9, //left bottom
			 gameChar_x - 4, gameChar_y - 24.5, //left top
			 gameChar_x + 2, gameChar_y - 24.5, //right top
			 gameChar_x - 2, gameChar_y - 9 ); //right bottom
		
		fill(264,264,264);//left shoe
		quad(gameChar_x - 9,gameChar_y - 6, //left bottom
			 gameChar_x - 7, gameChar_y - 9, //left top
			 gameChar_x - 2, gameChar_y - 9, //right top
			 gameChar_x - 2.5, gameChar_y - 6 ); //right bottom
		
		fill(64,64,64);//right leg
		quad(gameChar_x + 10.5,gameChar_y - 3, //left bottom
			 gameChar_x + 4.5, gameChar_y - 24.5, //left top
			 gameChar_x + 10, gameChar_y - 24.5, //right top
			 gameChar_x + 15.5, gameChar_y - 5 ); //right bottom
		
		fill(264,624,264);//right shoe
		quad(gameChar_x + 9,gameChar_y - 2, //left bottom
			 gameChar_x + 10, gameChar_y - 6, //left top
			 gameChar_x + 15, gameChar_y - 8, //right top
			 gameChar_x + 16, gameChar_y - 5 ); //right bottom
	}
	else if(isRight && isFalling) // jumping-right code
	{	
		fill(255,222,173);//left hand
		rect(gameChar_x + 2,
			 gameChar_y - 85, 7, 25, 100);
		
		fill(255,222,173);//head
		ellipse(gameChar_x + 2.5,
				gameChar_y - 64, 25);
		
		fill(255,127,80);//body
		rect(gameChar_x - 5 ,
			 gameChar_y - 52, 15, 27, 2);
		
		fill(255,222,173);//right hand
		rect(gameChar_x - 3,
			 gameChar_y - 75, 7, 25, 100);
		
		fill(64,64,64);//left leg
		quad(gameChar_x - 12,gameChar_y - 4, //left bottom
			 gameChar_x - 4, gameChar_y - 24.5, //left top
			 gameChar_x + 2, gameChar_y - 24.5, //right top
			 gameChar_x - 7, gameChar_y - 2 );//right bottom
		
		fill(264,264,264);//left shoe
		quad(gameChar_x - 12,gameChar_y - 4, //left bottom
			 gameChar_x - 10, gameChar_y - 7, //left top
			 gameChar_x - 6, gameChar_y - 5, //right top
			 gameChar_x - 6, gameChar_y - 1 );//right bottom
		
		fill(64,64,64);//right leg
		quad(gameChar_x + 7,gameChar_y - 9, //left bottom
			 gameChar_x + 5, gameChar_y - 24.5, //left top
			 gameChar_x + 10, gameChar_y - 24.5, //right top
			 gameChar_x + 13, gameChar_y - 9 );//right bottom
		
		fill(264,624,264);//right shoe
		quad(gameChar_x + 7,gameChar_y - 6, //left bottom
			 gameChar_x + 7, gameChar_y - 9, //left top
			 gameChar_x + 12.7, gameChar_y - 9, //right top
			 gameChar_x + 14, gameChar_y - 6 );//right bottom
	}
	else if(isLeft) //walking left code
	{	
		fill(64,64,64)//left leg
		quad(gameChar_x - 9,gameChar_y , //left bottom
			 gameChar_x - 4.5, gameChar_y - 20, //left top
			 gameChar_x + 1 , gameChar_y - 20, //right top
			 gameChar_x - 3, gameChar_y );//right bottom
		
		fill(64,64,64);//right leg
		quad
			(gameChar_x + 11, gameChar_y - 2, //left bottom
			 gameChar_x + 4.5, gameChar_y - 20, //left top
			 gameChar_x + 10, gameChar_y - 20, //right top
			 gameChar_x + 16, gameChar_y - 4 );//right bottom
		
		fill(264,264,264);//left shoe
		quad(gameChar_x - 10,gameChar_y, //left bottom
			 gameChar_x - 8, gameChar_y - 3, //left top
			 gameChar_x - 2.5, gameChar_y - 3, //right top
			 gameChar_x - 3.5, gameChar_y );//right bottom
		 
		fill(264,624,264);//right shoe
		quad(gameChar_x + 9,gameChar_y - 1, //left bottom
			 gameChar_x + 10, gameChar_y - 5, //left top
			 gameChar_x + 15, gameChar_y - 7, //right top
			 gameChar_x + 16, gameChar_y - 4 );//right bottom
		
		fill(255,127,80);//body
		rect(gameChar_x - 5,
			 gameChar_y - 52, 15, 32, 2);  
		
		fill(255,222,173);//right hand
		rect(gameChar_x - 1,
			 gameChar_y - 51, 7, 25, 100);
		
		fill(255,222,173);//head
		ellipse(gameChar_x + 2.5,
				gameChar_y - 8 - 54, 25);
	}
	else if(isRight)// walking right code
	{	
		//left leg
		fill(64,64,64);
		quad(gameChar_x - 12,gameChar_y - 4, //left bottom
			 gameChar_x - 4, gameChar_y - 20, //left top
			 gameChar_x + 2, gameChar_y - 20, //right top
			 gameChar_x - 7, gameChar_y - 2 );//right bottom
		//left shoe
		fill(264,264,264);
		quad(gameChar_x - 12,gameChar_y - 4, //left bottom
			 gameChar_x - 10, gameChar_y - 7, //left top
			 gameChar_x - 6, gameChar_y - 5, //right top
			 gameChar_x - 6, gameChar_y - 1 ); //right bottom
		//right leg
		fill(64,64,64);
		quad(gameChar_x + 7,gameChar_y, //left bottom
			 gameChar_x + 5, gameChar_y - 20, //left top
			 gameChar_x + 10, gameChar_y - 20, //right top
			 gameChar_x + 13, gameChar_y ); //right bottom
		//right shoe
		fill(264,624,264);
		quad(gameChar_x + 7,gameChar_y, //left bottom
			 gameChar_x + 7, gameChar_y - 3, //left top
			 gameChar_x + 12.7, gameChar_y - 3, //right top
			 gameChar_x + 14, gameChar_y ); //right bottom
		//body
		fill(255,127,80);
		rect(gameChar_x - 5,
			 gameChar_y - 52, 15, 32, 2);
		//right hand
		fill(255,222,173);
		rect(gameChar_x - 1,
			 gameChar_y - 51, 7, 25, 100);
		//head
		fill(255,222,173);
		ellipse(gameChar_x + 2.5,
				gameChar_y - 8 - 54, 25);
	}
	else if(isFalling || isPlummeting)// jumping facing forwards code
	{	
		//left feet
		fill(64,64,64);
		rect(gameChar_x - 8.5,
			 gameChar_y - 30, 7, 21);
		//left shoe
		fill(264,264,264);
		rect(gameChar_x - 8.5,
			 gameChar_y - 13, 7, 4);
		//right feet
		fill(64,64,64);
		rect(gameChar_x + 6.5,
			 gameChar_y - 30, 7, 21);
		//right shoe
		fill(264,264,264);
		rect(gameChar_x + 6.5,
			 gameChar_y - 13, 7, 4);
		//body
		fill(255,127,80);
		rect(gameChar_x - 9.2,
			 gameChar_y - 65, 23, 35, 2);
		//left hand
		fill(255,222,173);
		rect(gameChar_x - 14.5,
			 gameChar_y - 80, 7, 25, 100);
		//right hand
		fill(255,222,173);
		rect(gameChar_x + 11.5,
			 gameChar_y - 80, 7, 25, 100);
		//head
		fill(255,222,173);
		ellipse(gameChar_x + 2.5,
				gameChar_y - 64, 25);
	}
	else // standing front facing code
	{	
		//left leg
		fill(64,64,64);
		rect(gameChar_x - 9.5,
			 gameChar_y - 22.5, 6, 21);
		//right leg
		fill(64,64,64);
		rect(gameChar_x + 3,
			 gameChar_y - 22.5, 6, 21);
		//body
		fill(255,127,80);
		rect(gameChar_x - 10.1,
			 gameChar_y - 49, 20, 28, 2);
		//left hand
		fill(255,222,173);
		rect(gameChar_x - 14.9,
			 gameChar_y - 48, 7, 25, 100);
		//right hand
		fill(255,222,173);
		rect(gameChar_x + 7.5,
			 gameChar_y - 48, 7, 25, 100);
		//head
		fill(255,222,173);
		ellipse(gameChar_x + 0.3,
				gameChar_y + 3 - 60, 25); 
	}
}

// ---------------------------
// Background render functions
// ---------------------------
function drawBirds() // Function to draw small flocks of birds, far away in the sky.
{
	push();
	noFill();
	stroke(45,60,95);
	strokeWeight(2.5);
	for(var i=0; i<birds.length; i++)
	{
		// fly to the right, then come back in from the left.
		var span = width + 300;
		var x = birds[i].x_pos + frameCount*birds[i].speed + scrollPos*0.12;
		x = ((x % span) + span) % span - 200;
		for(var b=0; b<birds[i].count; b++) // V shape, the leader is in front.
		{
			var row = ceil(b/2);
			var bird_x = x - row*24;
			var bird_y = birds[i].y_pos + (b%2 == 0 ? row*12 : -row*12);
			var flap = 5*sin(frameCount*0.12 + b);
			line(bird_x, bird_y, bird_x-8, bird_y-3-flap);
			line(bird_x, bird_y, bird_x+8, bird_y-3-flap);
		}
	}
	pop();
}

function createBushPic() // draws the bush once, so a lot of them can be shown fast.
{
	bushPic = createGraphics(110, 48); // the bottom is cut off flat, so bushes sit on the ground.
	bushPic.noStroke();
	//back
	bushPic.fill(0,100,0);
	bushPic.ellipse(31, 40, 44, 34);
	bushPic.ellipse(81, 40, 48, 36);
	bushPic.ellipse(55, 30, 54, 48);
	//front
	bushPic.fill(34,139,34);
	bushPic.ellipse(29, 37, 34, 24);
	bushPic.ellipse(77, 36, 36, 26);
	bushPic.ellipse(51, 24, 38, 32);
}

function drawBushes() // Function to draw bushes on the ground.
{
	for(var i=0; i<bushes_x.length; i++)
	{
		image(bushPic, bushes_x[i]-55, floorPos_y-48);
	}
}

function drawDecorations(inFront) // things on the grass, in front of or behind the player.
{
	for(var i=0; i<decorations.length; i++)
	{
		var d = decorations[i];
		if(d.x_pos + scrollPos < -300 || d.x_pos + scrollPos > width + 300)
		{
			continue; // not on the screen.
		}
		var away_x = abs(gameChar_world_x - d.x_pos);
		var away_depth = abs(gameChar_depth - d.y_pos);
		var isOnTop = d.solid && away_x < d.solid[0]*d.size && away_depth < d.solid[1];
		if(inFront != (d.y_pos > gameChar_depth && !isOnTop && !d.isPond)) // the pond is flat, so always behind.
		{
			continue;
		}
		var isWalking = isLeft || isRight || keyIsDown(UP_ARROW) || keyIsDown(DOWN_ARROW);
		d.isTouched = !isFlying && isWalking && away_x < 40 && away_depth < 18
			&& gameChar_y > floorPos_y + gameChar_depth - 40;
		d.isNear = away_x < 90 && away_depth < 60;
		push();
		noStroke();
		translate(d.x_pos, floorPos_y + d.y_pos); // y_pos = how far below the path it stands.
		scale(d.size);
		d.draw(d);
		pop();
	}
}

// Every function below draws one thing standing at 0,0.
function drawBush(d)
{
	for(var i=0; i<collectables.length; i++) // a coin peeking out of the bush.
	{
		if(collectables[i].inBush && collectables[i].x_pos == d.x_pos && !collectables[i].isFound)
		{
			fill(235,195,0);
			ellipse(8, -46, 27);
			fill(255,215,0);
			ellipse(8, -46, 17);
		}
	}
	image(bushPic, -55 + (d.isTouched ? 3*sin(frameCount*0.9) : 0), -48); // shakes when touched.
}

function drawBoulder()
{
	fill(0,120,0);//shadow
	ellipse(8, -2, 84, 16);
	fill(125,130,135);
	quad(-36, 0, -26, -30, 8, -42, 38, 0);
	fill(155,160,165);//light side
	quad(-36, 0, -26, -30, 8, -42, 0, 0);
	fill(125,130,135);
	triangle(-52, 0, -40, -16, -26, 0);
}

function drawTallGrass(d)
{
	if(d.isTouched)
	{
		rotate(0.15*sin(frameCount*0.5)); // sways when walked through.
	}
	fill(0,110,0);
	triangle(-14, 0, -8, 0, -20, -26);
	triangle(-6, 0, 0, 0, -6, -38);
	triangle(2, 0, 8, 0, 8, -34);
	triangle(8, 0, 14, 0, 22, -24);
	fill(60,185,60);
	triangle(-10, 0, -4, 0, -13, -30);
	triangle(-2, 0, 4, 0, 2, -28);
	triangle(6, 0, 11, 0, 15, -28);
}

function drawMushroom(d)
{
	if(d.squash > 0) // pressed down after a bounce.
	{
		d.squash -= 1;
		scale(1.2, 0.7);
	}
	fill(240,230,210);//stem
	rect(-5, -20, 10, 20, 3);
	fill(200,60,60);//cap
	arc(0, -18, 40, 34, PI, TWO_PI);
	fill(250);//dots
	ellipse(-9, -25, 6, 6);
	ellipse(2, -30, 6, 6);
	ellipse(11, -23, 5, 5);
}

function drawStump()
{
	fill(100,60,20);
	rect(-24, -30, 48, 30);
	triangle(-24, -10, -36, 0, -24, 0);//roots
	triangle(24, -10, 36, 0, 24, 0);
	fill(75,45,15);
	rect(8, -30, 16, 30);
	fill(215,175,120);//cut top with rings
	ellipse(0, -30, 48, 16);
	fill(185,140,90);
	ellipse(0, -30, 30, 9);
	fill(215,175,120);
	ellipse(0, -30, 14, 4);
}

function drawLog()
{
	fill(75,45,15);
	rect(-60, -14, 116, 14, 6);
	fill(100,60,20);
	rect(-60, -28, 116, 20, 8);
	fill(215,175,120);
	ellipse(56, -14, 18, 28);
	fill(185,140,90);
	ellipse(56, -14, 9, 15);
}

function drawPond()
{
	fill(0,120,0);//bank
	ellipse(0, 0, 250, 62);
	fill(70,130,180);
	ellipse(0, 0, 234, 50);
	fill(110,165,210);//shine
	ellipse(-52, -11, 60, 6);
	ellipse(48, 13, 40, 5);
	fill(60,170,80);//lily pads
	arc(-14, 7, 40, 15, 0.4, TWO_PI);
	arc(66, -7, 32, 12, 0.4, TWO_PI);
	arc(-76, 5, 26, 10, 0.4, TWO_PI);
	fill(255,190,215);//water lily
	triangle(-24, 5, -16, -9, -10, 5);
	triangle(-18, 5, -6, -8, -4, 5);
}

function drawReeds(d)
{
	if(d.isTouched)
	{
		rotate(0.08*sin(frameCount*0.5));
	}
	fill(0,100,0);
	rect(-13, -44, 3, 44);
	rect(-1, -58, 3, 58);
	rect(11, -38, 3, 38);
	triangle(-8, 0, -3, 0, -20, -30);
	triangle(4, 0, 9, 0, 22, -30);
	fill(102,51,0);
	rect(-15, -56, 7, 18, 3);
	rect(-3, -70, 7, 18, 3);
	rect(9, -50, 7, 18, 3);
}

function drawFence()
{
	fill(110,70,30);
	rect(-112, -34, 224, 6);
	rect(-112, -17, 224, 6);
	for(var x=-104; x<=104; x+=52)
	{
		fill(140,92,45);
		rect(x-5, -42, 10, 42);
		triangle(x-5, -42, x+5, -42, x, -50);
	}
}

function drawHay()
{
	fill(0,120,0);//shadow
	ellipse(6, -1, 72, 12);
	fill(190,150,80);
	rect(-32, -44, 50, 44, 8);
	fill(215,180,110);
	ellipse(18, -22, 30, 44);
	fill(180,140,75);
	ellipse(18, -22, 18, 27);
	fill(215,180,110);
	ellipse(18, -22, 8, 12);
}

function drawPathStone()
{
	fill(0,120,0);
	ellipse(2, 2, 46, 16);
	fill(170,170,165);
	ellipse(0, 0, 44, 14);
	fill(195,195,190);
	ellipse(-4, -2, 28, 7);
}

function drawLantern(d)
{
	if(d.isNear) // lights up when the player is close.
	{
		fill(255,240,150,70);
		ellipse(18, -46, 90, 90);
		fill(255,240,150,110);
		ellipse(18, -46, 50, 50);
	}
	fill(75,45,15);//post
	rect(-3, -62, 6, 62);
	rect(-3, -62, 24, 4);
	fill(255,235,160);//light
	rect(12, -54, 12, 15, 2);
	fill(60,60,65);
	triangle(9, -54, 27, -54, 18, -62);
	rect(10, -40, 16, 3);
}

function createBoat() // a platform that sails back and forth across the pit by itself.
{
	var b = createPlatforms(pit.x_pos + 40, floorPos_y, 120);
	b.start_x = b.x;
	b.end_x = pit.x_pos + pit.width - 40 - b.length; // the other side.
	b.facing = 1;       // 1 sails right, -1 sails left.
	b.wait = 60;        // short stop at each side, to get on and off.
	b.hasPlayer = false;
	b.isSafe = false;   // robots can't hurt you on the boat, or while jumping from it.
	
	b.update = function() // returns how far the boat moved.
	{
		if(this.wait > 0)
		{
			this.wait -= 1;
			return 0;
		}
		var oldX = this.x;
		this.x = constrain(this.x + 2*this.facing, this.start_x, this.end_x);
		if(this.x == this.start_x || this.x == this.end_x)
		{
			this.facing = -this.facing; // turn around.
			this.wait = 60;
		}
		return this.x - oldX;
	}
	
	b.draw = function()
	{
		push();
		translate(this.x + this.length/2, this.y);
		scale(this.facing, 1);
		noStroke();
		fill(102,51,0);//mast
		rect(-3, -130, 6, 130);
		fill(250);//big sail
		triangle(6, -126, 6, -22, 62, -22);
		fill(225,232,240);//small sail
		triangle(-6, -108, -6, -22, -48, -22);
		fill(150,60,50);//hull
		quad(-64, 0, 74, 0, 50, 66, -46, 66);
		fill(250);//stripe
		quad(-61, 12, 71, 12, 68, 20, -58, 20);
		fill(125,75,30);//deck
		rect(-66, 0, 142, 7, 3);
		pop();
	}
	return b;
}

function drawOneFish(body, fins) // draws a fish at 0,0 facing right.
{
	noStroke();
	//tail
	fill(fins[0], fins[1], fins[2]);
	triangle(-13, 0, -26, -9, -26, 9);
	//fin
	triangle(-5, -6, 6, -7, -4, -14);
	//body
	fill(body[0], body[1], body[2]);
	ellipse(0, 0, 34, 17);
	//eye
	fill(20);
	ellipse(10, -2, 4, 4);
}

function drawSwimmers() // Function to draw fish swimming under the water in the pit.
{
	for(var i=0; i<swimmers.length; i++)
	{
		var f = swimmers[i];
		var trip = (frameCount*f.speed + f.wait) % (f.range*2);
		var goingBack = trip > f.range;
		push();
		translate(f.x_pos + (goingBack ? f.range*2 - trip : trip),
				  f.y_pos + 4*sin(frameCount*0.05 + i));
		scale(goingBack ? -f.size : f.size, f.size);
		if(i%3 == 0){
			drawOneFish([150,190,225], [90,125,180]);
		}
		else if(i%3 == 1){
			drawOneFish([175,165,220], [120,110,180]);
		}
		else{
			drawOneFish([140,205,205], [70,140,150]);
		}
		pop();
	}
}

function drawFish() // Function to draw fish jumping out of the water.
{
	var water_y = floorPos_y + 50;
	for(var i=0; i<fish.length; i++)
	{
		// every fish jumps for 60 frames, then waits under the water.
		var t = ((frameCount + fish[i].wait) % 240) / 60;
		if(t > 1)
		{
			continue;
		}
		var x = fish[i].x_pos + (t-0.5)*80;
		var y = water_y + 25 - 4*fish[i].jump*t*(1-t);
		
		push();
		noStroke();
		//splash
		if(t < 0.25 || t > 0.75)
		{
			fill(225,240,250);
			var splash_x = fish[i].x_pos + (t < 0.5 ? -30 : 30);
			ellipse(splash_x-12, water_y-6, 6, 9);
			ellipse(splash_x, water_y-12, 7, 11);
			ellipse(splash_x+12, water_y-6, 6, 9);
		}
		translate(x, y);
		rotate(atan2(-4*fish[i].jump*(1-2*t), 80));
		drawOneFish([205,220,235], [90,110,170]);
		pop();
	}
}

function drawClouds() // Function to draw cloud objects.
{
    for(var i = 0; i < clouds.length; i++)
    {
        //black 1st 
        fill(245, 245, 245);
        ellipse(clouds[i].x_pos + 65, clouds[i].y_pos - 5,
                clouds[i].size + 60 * cloudScale, clouds[i].size2 - 10 * cloudScale);
        //yellow 2nd
        fill(245, 245, 245);
        ellipse(clouds[i].x_pos + 136, clouds[i].y_pos - 10,
                clouds[i].size + 90 * cloudScale, clouds[i].size2 + 20 * cloudScale);
        //green 3rd
        fill(245, 245, 245);
        ellipse(clouds[i].x_pos + 60, clouds[i].y_pos + 35,
                clouds[i].size + 190 * cloudScale, clouds[i].size2 + 30 * cloudScale);
        //blue 4th
        fill(245, 245, 245);
        ellipse(clouds[i].x_pos + 140, clouds[i].y_pos + 43,
                clouds[i].size + 58 * cloudScale, clouds[i].size2 + 20 * cloudScale);
        //purple 5th
        fill(245, 245, 245);
        ellipse(clouds[i].x_pos + 190, clouds[i].y_pos + 25,
                clouds[i].size + 110 * cloudScale, clouds[i].size2 + 20 * cloudScale);
  	}
}

function drawMountains() // Function to draw mountains objects.
{
    for(var i = 0 ; i < mountains.length; i++)
    {
        //Second mountain
        fill(190,200,200);           
        triangle(mountains[i].x_pos + 80, mountains[i].y_pos - 200, //top
                 mountains[i].x_pos - 70, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 250, mountains[i].y_pos + 142); //right 
        //shadow
        fill(160,170,170);
        triangle(mountains[i].x_pos + 80, mountains[i].y_pos - 200, //top
                 mountains[i].x_pos + 210, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 250, mountains[i].y_pos + 142); //right
        //First mountains
        fill(200,215,215);
        triangle(mountains[i].x_pos - 50, mountains[i].y_pos - 75, //top
                 mountains[i].x_pos - 150, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 40, mountains[i].y_pos + 142); //right 
        //shadow
        fill(180,190,190);
        triangle(mountains[i].x_pos - 50, mountains[i].y_pos - 75, //top
                 mountains[i].x_pos + 15, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 40, mountains[i].y_pos + 142); //right
        //Third mountains
        fill(180,190,190);
        triangle(mountains[i].x_pos + 210, mountains[i].y_pos - 155, //top
                 mountains[i].x_pos + 55, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 365, mountains[i].y_pos + 142); //right 
        //shadow
        fill(150,160,160);
        triangle(mountains[i].x_pos + 210, mountains[i].y_pos - 155, //top
                 mountains[i].x_pos + 339, mountains[i].y_pos + 142, //left
                 mountains[i].x_pos + 365, mountains[i].y_pos + 142); //right
    }
}

function drawTrees() // Function to draw trees objects.
{
     for(var i = 0; i < trees_x.length; i++)
    {
        //trunk
        fill(100,60,20);
        rect(trees_x[i] + 238, floorPos_y - 40, 30, 53);   
        //trunk shadow
        fill(10,120,10);
        quad(trees_x[i] + 238, floorPos_y + 13, //left top
             trees_x[i] + 268, floorPos_y + 13, //right top
             trees_x[i] + 398, floorPos_y + 55, //right bottom
             trees_x[i] + 368, floorPos_y + 55); //left bottom
        // 1st branch shadow
        fill(10,120,10);
        triangle(trees_x[i] + 373, floorPos_y + 24, //top   
                 trees_x[i] + 320, floorPos_y + 66, //left   
                 trees_x[i] + 413, floorPos_y + 75); //right
        // 2nd branch shadow
        fill(10,120,10);
        triangle(trees_x[i] + 358, floorPos_y + 18, //top   
                 trees_x[i] + 306, floorPos_y + 56, //left   
                 trees_x[i] + 389, floorPos_y + 59); //right
        // 3rd branch shadow
        fill(10,120,10);
        triangle(trees_x[i] + 343, floorPos_y + 9, //top   
                 trees_x[i] + 290, floorPos_y + 47, //left   
                 trees_x[i] + 370, floorPos_y + 48); //right
        //three branches   
        //3rd layer
        fill(34, 159, 34);
        triangle(trees_x[i] + 253, floorPos_y - 100, //top 
                 trees_x[i] + 213, floorPos_y - 20, //left
                 trees_x[i] + 297, floorPos_y - 20); //right
        // 3rd layer shadow
        fill(0, 100, 0);
        triangle(trees_x[i] + 253, floorPos_y - 100, //top 
                 trees_x[i] + 278, floorPos_y - 20, //left
                 trees_x[i] + 297, floorPos_y - 20); //right
        //2nd layer
        fill(34, 159, 34);
        triangle(trees_x[i] + 253, floorPos_y - 120, //top 
                 trees_x[i] + 215, floorPos_y - 45, //left
                 trees_x[i] + 295, floorPos_y - 45); //right
        //2nd layer shadow
        fill(0, 100, 0);
        triangle(trees_x[i] + 253, floorPos_y - 120, //top 
                 trees_x[i] + 278, floorPos_y - 45, //left
                 trees_x[i] + 295, floorPos_y - 45); //right
        //1st layer
        fill(34, 159, 34);
        triangle(trees_x[i] + 253, floorPos_y - 140, //top 
                 trees_x[i] + 217, floorPos_y - 70, //left
                 trees_x[i] + 292, floorPos_y - 70); //right
        //1st layer shadow
        fill(0,100,0,250);
        triangle(trees_x[i] + 253, floorPos_y - 140, //top 
                 trees_x[i] + 276, floorPos_y - 70, //left
                 trees_x[i] + 292, floorPos_y - 70); //right
    }
}
// ---------------------------------
// Canyon render and check functions
// ---------------------------------
function drawCanyon(t_canyon)// Function to draw canyon objects.
{	
	//brown 
    fill(102,51,0);
    quad(t_canyon.x_pos + 220, t_canyon.width + 332, //left top
         t_canyon.x_pos + 275, t_canyon.width + 389, //right top
         t_canyon.x_pos + 370, t_canyon.width + 500, //right bottom
         t_canyon.x_pos + 220, t_canyon.width + 500); //left bottom
    //green
    fill(0,155,0);
    //quad(40,432, 83,489, 160,590, 40,600);
     quad(t_canyon.x_pos + 0, t_canyon.width + 332, //left top
          t_canyon.x_pos + 38, t_canyon.width + 332, //right top
          t_canyon.x_pos + 160, t_canyon.width + 500, //right bottom
          t_canyon.x_pos + 0, t_canyon.width + 500); //left bottom
 
	//blue(water)
    fill(70,130,180, 235);
    //quad(78,482, 219,482, 336,616, 150,576);
     quad(t_canyon.x_pos + 74, t_canyon.width + 382, //left top
          t_canyon.x_pos + 219, t_canyon.width + 382, //right top
          t_canyon.x_pos + 336, t_canyon.width + 514, //right bottom
          t_canyon.x_pos + 170, t_canyon.width + 514); //left bottom
}

function playFallSounds()
{
	if(level == 3 || (level == 2 && isOnLake()))
	{
		return; // burning and freezing have their own sounds.
	}
	fallSound.play();
	playSound('splash', 0.4);
}

function checkCanyon(t_canyon)// Function to check character is over a canyon.
{
	if(!t_canyon.isFound)
	{
		fallSound.play();
		playSound('splash', 0.4);
	}
	t_canyon.isFound = true;
}

// --------------------------------------------
// Collectable items render and check functions
// --------------------------------------------
function drawCollectable(t_collectable)// Function to draw collectable objects.
{
    noStroke();
    //outer circle
    fill(235,195,0);
    //ellipse(320, 460, 50, 50);
    ellipse(t_collectable.x_pos,
			t_collectable.y_pos,
			t_collectable.size);

    //inner circle
    fill(255,215,0);
    //ellipse(320, 460, 43, 43);
    ellipse(t_collectable.x_pos,
			t_collectable.y_pos,
			t_collectable.size-10);
}

function checkCollectable(t_collectable)// Function to check character has collected an item.
{
	var isTouching;
	if(t_collectable.inBush) // the player has to walk into the bush.
	{
		isTouching = abs(gameChar_world_x - t_collectable.x_pos) < 32
			&& abs(gameChar_depth - t_collectable.depth) < 16
			&& gameChar_y > floorPos_y + gameChar_depth - 50;
	}
	else
	{
		isTouching = dist(gameChar_world_x, gameChar_y, t_collectable.x_pos, t_collectable.y_pos) <t_collectable.size2;
	}
   	if(isTouching)
	{
		t_collectable.isFound = true;
		console.log('yay');
		game_score += 1;
		coinSound.play();
	}	
}

function drawMessages()// the words on the screen after a game over or a finished level.
{
	drawAimHelp();
	drawMuted();
//// Displays "Game over, press retry
//// to continue.",when lives finish. 
	if(gameState == 'gameover')
	{	
		noStroke();
		fill(255);
/*4*/	push();
		textAlign(CENTER);
		textSize(45);
		textFont("Tahoma");
		text("Game over, Press R or Click to Retry.", width/2, height/2);
/*4*/	pop();
		return;
	}
	
///// Level complete, Press retry,
//// to continue when flagpole.isReached is true.	
	if(gameState == 'complete')
	{
		noStroke();
		fill(16,28,62,215); // panel behind the words
		rect(width/2 - 270, height/2 - 64, 540, 130, 14);
		fill(245,255,250);
/*5*/	push();
		textAlign(CENTER);
		textSize(30);
		textFont("Tahoma");
		if(level == 1)
		{
			text('LEVEL 1 COMPLETE', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 2: Snowy Night', width/2, height/2 + 16);
			text('Press R to play Level 1 again', width/2, height/2 + 46);
		}
		else if(level == 2)
		{
			text('LEVEL 2 COMPLETE', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 3: Volcano World', width/2, height/2 + 16);
			text('Press R to play Level 2 again', width/2, height/2 + 46);
		}
		else if(level == 3)
		{
			text('YOU FROZE THE VOLCANO!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 4: Underwater', width/2, height/2 + 16);
			text('Press R to play Level 3 again', width/2, height/2 + 46);
		}
		else if(level == 4)
		{
			text('YOU SAVED THE SEA PALACE!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 5: Haunted Castle', width/2, height/2 + 16);
			text('Press R to play Level 4 again', width/2, height/2 + 46);
		}
		else if(level == 5)
		{
			text('YOU BEAT THE VAMPIRE!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 6: Wild West Train', width/2, height/2 + 16);
			text('Press R to play Level 5 again', width/2, height/2 + 46);
		}
		else if(level == 6)
		{
			text('YOU STOPPED THE TRAIN!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 7: Time Machine', width/2, height/2 + 16);
			text('Press R to play Level 6 again', width/2, height/2 + 46);
		}
		else if(level == 7)
		{
			text('YOU SAVED TIME ITSELF!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 8: Robot City', width/2, height/2 + 16);
			text('Press R to play Level 7 again', width/2, height/2 + 46);
		}
		else if(level == 8)
		{
			text('THE ROBOTS ARE FREE!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 9: Space', width/2, height/2 + 16);
			text('Press R to play Level 8 again', width/2, height/2 + 46);
		}
		else if(level == 9)
		{
			text('YOU ARE FLYING HOME!', width/2, height/2 - 20);
			textSize(20);
			text('Press Enter or click the game for Level 10: Inside a video game', width/2, height/2 + 16);
			text('Press R to play Level 9 again', width/2, height/2 + 46);
		}
		else
		{
			text('YOU SAVED THE GAME!', width/2, height/2 - 20);
			textSize(20);
			text('You finished the game with ' + game_score + ' coins', width/2, height/2 + 16);
			text('Press R or click to play again from Level 1', width/2, height/2 + 46);
		}
/*5*/	pop();
		return;
	}
}
function renderFlagpole()// funtion to draw the flagpole.
{
/*7*/push();
	strokeWeight(5);
	stroke(240,230,140);
	line(flagpole.x_pos, floorPos_y, flagpole.x_pos, floorPos_y -250);
	fill(250, 100, 100);
	noStroke();
	
	if(flagpole.isReached)
	{
		rect(flagpole.x_pos,
			 floorPos_y -250, 70, 50);
	}
	else
	{
		rect(flagpole.x_pos,
			 floorPos_y -50, 70, 50);
	}
/*7*/pop();
}

function checkFlagpole()// function to check is flagpole has been reached.
{
	if(gameChar_world_x > flagpole.x_pos - 15) // nobody gets past the flag without finishing.
	{
		flagpole.isReached = true;
		gameState = 'complete';
		levelcompleteSound.play();
	}
}

function renderCheckpoint()// small version of the finish flag, goes up once reached.
{
	push();
	strokeWeight(5);
	stroke(240,230,140);
	line(checkpoint.x_pos, floorPos_y, checkpoint.x_pos, floorPos_y -100);
	fill(250, 100, 100);
	noStroke();
	if(checkpoint.isReached)
	{
		rect(checkpoint.x_pos, floorPos_y -100, 35, 25);
	}
	else
	{
		rect(checkpoint.x_pos, floorPos_y -25, 35, 25);
	}
	pop();
}

function cantReach()
{
/*8*/push();
	stroke(180);
	fill(234,70,185,100);
	rect(outOfReach.x_pos, 0, 300, floorPos_y+200);
	fill(250, 100, 100);
	noStroke();
/*8*/pop();
}

function checkCantReach()
{
	var d = abs(gameChar_world_x - outOfReach.x_pos);
	if(d<15)
	{
		outOfReach.isReached = true;
	}
}

function checkPlayerDie()// function to reduce lives when,
{						 // game character falls into the canyon.
	if(gameChar_y > height)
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
	for(var i=0; i<lives; i++)//draw Life Tokens
	{
		lifeTokens_x = 960 - (lives-1)*90; // fits an extra life too.
		lifeTokens_y = 92;
		fill(255,222,173);
		ellipse(lifeTokens_x + i*90,
				lifeTokens_y - 64, 25);
/*9*/   push(); 
		//life body
		fill(255,127,80);
		rect(lifeTokens_x + i*90-7,
			 lifeTokens_y - 52, 15, 20, 2);
/*9*/	pop();
	}
}

function createPlatforms(x,y,length)//function to create Platforms
{
	var p = {
		x:x,
		y:y,
		length:length,
		draw: function() // draw platforms
		{
			fill(85,107,47);
			rect(this.x, this.y, this.length, 20,10);
	    },
	checkContact: function(gc_x, oldY, newY) // true when the feet pass down through the top.
	{
		return gc_x > this.x && gc_x < this.x + this.length
			&& oldY <= this.y && newY >= this.y;
	}
 }
	return p;
}

function createElevated(x, y, length)// raised piece of ground standing in the water.
{
	var p = createPlatforms(x, y, length);
	p.draw = function()
	{
		var side = this.length*0.18;
		noStroke();
		fill(102,51,0);//brown, same as the canyon side
		rect(this.x + side, this.y+20, this.length - side*2, height-this.y);
		fill(75,36,0);//shaded side
		rect(this.x + this.length - side*2, this.y+20, side, height-this.y);
		fill(0,155,0);//green, same as the ground
		rect(this.x, this.y, this.length, 30, 10);
	};
	return p;
}

function drawPit()// a wide canyon, same shapes and colours as drawCanyon().
{
	var left = pit.x_pos;
	var right = pit.x_pos + pit.width;
	noStroke();
	//brown
	fill(102,51,0);
	quad(right, floorPos_y,
		 right + 55, floorPos_y + 57,
		 right + 150, floorPos_y + 168,
		 right, floorPos_y + 168);
	//green
	fill(0,155,0);
	triangle(left, floorPos_y,
			 left + 122, floorPos_y + 168,
			 left, floorPos_y + 168);
	//blue(water)
	fill(70,130,180, 235);
	quad(left + 36, floorPos_y + 50,
		 right - 1, floorPos_y + 50,
		 right + 116, floorPos_y + 182,
		 left + 132, floorPos_y + 182);
}

// The sides of the water slope, so the edges move when the player is lower on the grass.
function isOverPit(gc_x, depth)
{
	if(level == 2)
	{
		return isOverHole(gc_x, depth);
	}
	if(level == 3)
	{
		return isOverLava(gc_x, depth);
	}
	return gc_x > pit.x_pos + depth*0.72 && gc_x < pit.x_pos + pit.width + depth*0.9;
}

function isInCanyon(t_canyon, gc_x, depth)
{
	return gc_x > t_canyon.x_pos + 41 + depth*0.72
		&& gc_x < t_canyon.x_pos + t_canyon.width + 120 + depth*0.9;
}

// ------------------------------
// Walking around on the grass
// ------------------------------
function heightAt(x, depth) // height of the solid thing standing there, 0 for flat grass.
{
	for(var i=0; i<decorations.length; i++)
	{
		var d = decorations[i];
		if(d.solid && abs(x - d.x_pos) < d.solid[0]*d.size && abs(depth - d.y_pos) < d.solid[1])
		{
			return d.solid[2]*d.size;
		}
	}
	return 0;
}

function canWalk(moveX, moveDepth) // solid things block the way, unless the player is above them.
{
	var height_now = floorPos_y + gameChar_depth - gameChar_y;
	return heightAt(gameChar_x - scrollPos + moveX, gameChar_depth + moveDepth) <= height_now + 6;
}

function isInPond()
{
	for(var i=0; i<decorations.length; i++)
	{
		var d = decorations[i];
		if(d.isPond && isGrounded && !isFlying && gameChar_y > floorPos_y
		   && sq((gameChar_world_x - d.x_pos)/112) + sq((gameChar_depth - d.y_pos)/22) < 1)
		{
			return true;
		}
	}
	return false;
}

function walkOnGrass() // up and down arrows walk away from and closer to the screen.
{
	if(!keyIsDown(UP_ARROW))
	{
		upWalked = false;
	}
	var onPlatform = gameChar_y < floorPos_y && gameChar_depth == 0;
	if(!isGrounded || onPlatform || boat.hasPlayer || (level == 2 && snow.sled.isRiding))
	{
		return;
	}
	var step = isInPond() ? 1.5 : 3;
	if(keyIsDown(DOWN_ARROW) && gameChar_depth < MAX_DEPTH && canWalk(0, step))
	{
		step = min(step, MAX_DEPTH - gameChar_depth);
		gameChar_depth += step;
		gameChar_y += step;
	}
	else if(keyIsDown(UP_ARROW) && gameChar_depth > 0)
	{
		upWalked = true;
		if(canWalk(0, -step))
		{
			step = min(step, gameChar_depth);
			gameChar_depth -= step;
			gameChar_y -= step;
		}
	}
}

function bounceOnMushroom() // true when the player lands on a mushroom.
{
	for(var i=0; i<decorations.length; i++)
	{
		var d = decorations[i];
		if(d.bouncy && abs(gameChar_world_x - d.x_pos) < 26*d.size && abs(gameChar_depth - d.y_pos) < 14)
		{
			d.squash = 12;
			velocityY = -15;
			isBouncing = true;
			playSound('boing', 0.35);
			return true;
		}
	}
	return false;
}

function drawPlayer() // the game character, with its shadow or half in the pond.
{
	var inPond = isInPond();
	if(inPond && !wasInPond)
	{
		splashTime = 30;
		playSound('splash', 0.25);
	}
	wasInPond = inPond;
	
	if(level == 2 && snow.cold > 0)
	{
		drawFreezingPlayer();
		return;
	}
	if(level == 3 && fire.burn > 0)
	{
		drawBurningPlayer();
		return;
	}
	
	if(isPlummeting && (level == 3 || (level == 2 && gameChar_world_x > LAKE_LEFT && gameChar_world_x < LAKE_RIGHT)))
	{
		drawingContext.save(); // sinks through the hole in the ice.
		drawingContext.beginPath();
		drawingContext.rect(0, 0, width, level == 3 ? fire.sinkY : snow.sinkY);
		drawingContext.clip();
		stroke(50);
		drawGameChar();
		drawingContext.restore();
	}
	else if(inPond)
	{
		var water_y = gameChar_y;
		noFill(); // ripples
		stroke(170,210,240);
		strokeWeight(2);
		var ripple = (frameCount % 40) / 40;
		ellipse(gameChar_x, water_y, 30 + ripple*34, 8 + ripple*9);
		strokeWeight(1);
		
		drawingContext.save(); // only the part above the water is drawn.
		drawingContext.beginPath();
		drawingContext.rect(0, 0, width, water_y);
		drawingContext.clip();
		gameChar_y += 26;
		stroke(50);
		drawGameChar();
		gameChar_y -= 26;
		drawingContext.restore();
	}
	else
	{
		if(gameChar_depth > 0 && !isPlummeting && !isFlying)
		{
			noStroke();
			fill([color(0,90,0,130), color(130,150,190,150), color(24,12,18,130)][level - 1]);
			ellipse(gameChar_x, floorPos_y + gameChar_depth - heightAt(gameChar_world_x, gameChar_depth), 34, 9);
		}
		if(level == 2 && snow.safe > 0 && snow.safe % 10 < 4) // blinks after a hit.
		{
			return;
		}
		stroke(50);
		drawGameChar();
		if(level == 2)
		{
			drawWounds();
			drawPlayerSword();
		}
		else if(level == 3)
		{
			drawPlayerStaff();
			if(fire.hasHelmet)
			{
				drawDivingHelmet(gameChar_x + 2, gameChar_y - 64);
			}
		}
	}
	
	if(splashTime > 0) // water drops flying up and falling back.
	{
		splashTime -= 1;
		noStroke();
		fill(200,228,248);
		var t = (30 - splashTime) / 30;
		for(var i=-3; i<=3; i++)
		{
			ellipse(gameChar_x + i*(8 + t*14), gameChar_y - (50 - abs(i)*9)*4*t*(1-t), 6, 8);
		}
	}
}

// ------------------------------
// The treasure on the left end
// ------------------------------
function createTreasure()
{
	return {key_x:-1570, key_y:floorPos_y-385, chest_x:-1400, chest_depth:112,
			hasKey:false, isOpen:false, showText:0};
}

function drawTreasureKey()
{
	if(!treasure.hasKey && !treasure.isOpen)
	{
		push();
		translate(treasure.key_x, treasure.key_y + 4*sin(frameCount*0.08));
		drawKey();
		pop();
	}
}

function drawKey()
{
	noStroke();
	fill(255,140,40);
	ellipse(-10, 0, 20, 20);
	rect(-2, -3, 26, 6);
	rect(12, 2, 4, 8);
	rect(19, 2, 4, 6);
	fill(255,235,200);
	ellipse(-10, 0, 8, 8);
}

function checkTreasure()
{
	if(!treasure.hasKey && !treasure.isOpen
	   && dist(gameChar_world_x, gameChar_y, treasure.key_x, treasure.key_y) < 45)
	{
		treasure.hasKey = true;
		coinSound.play();
	}
	if(treasure.hasKey && !treasure.isOpen
	   && abs(gameChar_world_x - treasure.chest_x) < 45 && abs(gameChar_depth - treasure.chest_depth) < 20)
	{
		treasure.isOpen = true;
		treasure.hasKey = false;
		treasure.showText = 180;
		game_score += 5;
		lives += 1;
		playSound('chest', 0.5);
		levelcompleteSound.play();
	}
}

function drawTreasureText()
{
	push();
	if(treasure.hasKey || treasure.isOpen) // small key next to the coins, it's kept for level 2.
	{
		push();
		translate(36, 78);
		drawKey();
		pop();
	}
	var chest_screen_x = treasure.chest_x + scrollPos;
	var message = "";
	if(treasure.showText > 0)
	{
		treasure.showText -= 1;
		message = "+5 coins and an extra life! Keep the key for Level 2";
	}
	else if(!treasure.isOpen && abs(gameChar_world_x - treasure.chest_x) < 130 && gameChar_y > floorPos_y - 40)
	{
		message = treasure.hasKey ? "Open it!" : "Locked. The key is at the top!";
	}
	if(message != "")
	{
		textAlign(CENTER);
		textFont("Tahoma");
		textSize(20);
		chest_screen_x = max(chest_screen_x, textWidth(message)/2 + 24); // stays on the screen.
		noStroke();
		fill(255);
		rect(chest_screen_x - textWidth(message)/2 - 12, floorPos_y + 18, textWidth(message) + 24, 32, 8);
		fill(40);
		text(message, chest_screen_x, floorPos_y + 41);
	}
	pop();
}

function drawChest()
{
	fill(0,120,0);//shadow
	ellipse(5, -1, 78, 14);
	if(treasure.isOpen)
	{
		fill(75,45,15);//open lid
		rect(-32, -58, 64, 26, 6);
		fill(40,22,8);//empty inside
		rect(-28, -36, 56, 12, 3);
		var t = 180 - treasure.showText;
		if(t < 45) // the coins fly out once.
		{
			fill(255,215,0);
			for(var i=-2; i<=2; i++)
			{
				ellipse(i*(6 + t*0.6), -34 - t*1.9 + abs(i)*t*0.3, 16, 16);
			}
		}
	}
	else
	{
		fill(140,85,35);//closed lid
		rect(-32, -46, 64, 22, 8);
	}
	fill(120,70,28);//box
	rect(-32, -28, 64, 28, 3);
	fill(190,190,195);//metal
	rect(-24, -28, 5, 28);
	rect(19, -28, 5, 28);
	rect(-6, -30, 12, 13, 2);
	fill(40);
	ellipse(0, -24, 4, 4);
}

function drawSign()
{
	fill(100,60,20);
	rect(-3, -34, 6, 34);
	fill(165,115,65);
	rect(-62, -58, 124, 28, 4);
	fill(50,30,10);
	textFont("Tahoma");
	textSize(13);
	textAlign(CENTER);
	text("< Treasure   Flag >", 0, -39);
	textAlign(LEFT);
}

function updateFlying()// testing mode: arrow keys fly, only falling in water costs a life.
{
	boat.hasPlayer = false;
	boat.isSafe = false;
	if(isPlummeting)
	{
		return; // already in the water.
	}
	
	var speed = 10;
	if(isLeft && gameChar_world_x > outOfReach.x_pos + 20)
	{
		if(gameChar_x > width * 0.2){
			gameChar_x -= speed;
		}
		else{
			scrollPos += speed;
		}
	}
	if(isRight)
	{
		if(gameChar_x < width * 0.8){
			gameChar_x += speed;
		}
		else{
			scrollPos -= speed;
		}
	}
	var oldY = gameChar_y;
	if(keyIsDown(UP_ARROW))
	{
		gameChar_y -= 6;
	}
	if(keyIsDown(DOWN_ARROW))
	{
		gameChar_y += 6;
		for(var i=0; i<platforms.length; i++) // platforms stop you on the way down.
		{
			if(platforms[i].checkContact(gameChar_world_x, oldY, gameChar_y))
			{
				gameChar_y = platforms[i].y;
				break;
			}
		}
	}
	gameChar_y = max(gameChar_y, 90); // stay on screen.
	if(gameChar_world_x > boat.x && gameChar_world_x < boat.x + boat.length)
	{
		gameChar_y = min(gameChar_y, boat.y - 1); // the boat keeps you out of the water.
	}
	else if(isOverPit(gameChar_world_x, max(0, gameChar_y - floorPos_y)))
	{
		if(gameChar_y >= floorPos_y) // flew down into the water.
		{
			isPlummeting = true;
			playFallSounds();
		}
	}
	if(!keyIsDown(DOWN_ARROW) && gameChar_y > floorPos_y - 12 && gameChar_y <= floorPos_y)
	{
		gameChar_y = floorPos_y - 12; // hover over the path, so the water is only reached by flying down.
	}
	gameChar_y = min(gameChar_y, floorPos_y + MAX_DEPTH); // draw() handles falling into a canyon.
	gameChar_depth = max(0, gameChar_y - floorPos_y);
	isGrounded = false;
	isFalling = false;
	velocityY = 0;
}

function updateJump()// jumping, gravity and landing.
{
	if(isPlummeting)
	{
		return; // already falling into a canyon or the pit.
	}
	
	walkOnGrass();
	
	// space jumps anywhere, the up arrow jumps from the path and the platforms.
	var wantsJump = keyIsDown(32) || (keyIsDown(UP_ARROW) && gameChar_depth == 0 && !upWalked && !isAtDoor() && !isAtIgloo());
	if(isGrounded && wantsJump)
	{
		velocityY = -JUMP_SPEED;
		jumpSound.play();
	}
	else if(!isGrounded && !isBouncing && velocityY < -4 && !keyIsDown(UP_ARROW) && !keyIsDown(32))
	{
		velocityY = -4; // letting go of the up arrow early gives a shorter jump.
	}
	
	var wasInAir = !isGrounded;
	var oldY = gameChar_y;
	velocityY += GRAVITY;
	gameChar_y += velocityY;
	isGrounded = false;
	boat.hasPlayer = false;
	
	if(velocityY > 0) // only land on the way down.
	{
		for(var i=0; i<platforms.length; i++)
		{
			if(platforms[i].checkContact(gameChar_world_x, oldY, gameChar_y))
			{
				gameChar_y = platforms[i].y;
				gameChar_depth = 0; // platforms are above the path.
				isGrounded = true;
				boat.hasPlayer = platforms[i] == boat;
				boat.isSafe = boat.hasPlayer;
				if(platforms[i].onStand) // the crumbling ice in level 2.
				{
					platforms[i].onStand();
				}
				break;
			}
		}
		var ground_y = floorPos_y + gameChar_depth - heightAt(gameChar_world_x, gameChar_depth);
		if(!isGrounded && gameChar_y >= ground_y)
		{
			if(isOverPit(gameChar_world_x, gameChar_depth))
			{
				isPlummeting = true;
				playFallSounds();
			}
			else if(!wasInAir || !bounceOnMushroom())
			{
				gameChar_y = ground_y;
				isGrounded = true;
				boat.isSafe = false;
			}
		}
	}
	
	if(isGrounded)
	{
		velocityY = 0;
		isBouncing = false;
	}
	isFalling = !isGrounded; // picks the jumping poses.
}

function Enemy(x, y, range)
{
	this.x = x;
	this.y = y;
	this.range = range;
	
	this.currentX = x;
	this.inc = 1;
	
	this.update = function()
	{
		this.currentX += this.inc;
		
		if(this.currentX >= this.x + this.range )
		{
			this.inc = -1;
		}
		else if(this.currentX < this.x)
		{
			this.inc = 1;
		}}
	
	this.draw = function()
	{
		this.update();
		
		stroke(1);	
		fill(255,140,0);
		ellipse(this.currentX+0.3, this.y-20, 45, 45);

		fill(154,205,50);//inside head
		rect(this.currentX-16,this.y-30, 32,23, 5);

		//eyes
		fill(255);
		ellipse(this.currentX-7, this.y-22, 8,8); //left eye
		fill(255);
		ellipse(this.currentX+7, this.y-22, 8,8); //right eye
		fill(255);
		ellipse(this.currentX, this.y-30, 8,8); //third eye
		
		//mouth
		line(this.currentX+8,this.y-14,
			 this.currentX+8, this.y-12);
		line(this.currentX+4,this.y-14,
			 this.currentX+4, this.y-12);
		line(this.currentX,this.y-14,
			 this.currentX, this.y-12);
		line(this.currentX-4,this.y-14,
			 this.currentX-4, this.y-12);
		line(this.currentX-8,this.y-14,
			 this.currentX-8, this.y-12);	
	}
	
	this.checkContact = function(gc_x, gc_y)
	{
		var d = dist(gc_x, gc_y, this.currentX, this.y)
		console.log(d);
		if(d < 40)
		{
			return true;
		}
		return false;
	}
}

function createFlyingEnemy(x, y, range)// robot with wings, flies down and up by range.
{
	var e = new Enemy(x, y, 0);
	var drawRobot = e.draw;
	var speed = 3;
	e.topY = y;
	e.inc = speed;
	
	e.update = function()
	{
		this.y += this.inc;
		if(this.y >= this.topY + range)
		{
			this.inc = -speed;
		}
		else if(this.y <= this.topY)
		{
			this.inc = speed;
		}
	}
	
	e.draw = function()
	{
		var flap = sin(frameCount*0.3)*5;
		stroke(1);
		fill(245);
		triangle(this.x-18, this.y-24, this.x-44, this.y-38+flap, this.x-34, this.y-16);//left wing
		triangle(this.x+18, this.y-24, this.x+44, this.y-38+flap, this.x+34, this.y-16);//right wing
		drawRobot.call(this);
	}
	return e;
}

function retryGame() // resets lives and restarts the level from gameover or complete.
{
	lives = START_LIVES;
	gameState = 'playing';
	treasure = createTreasure();
	hasSword = false;
	resetFireProgress();
	resetSeaProgress();
	resetCastleProgress();
	resetWestProgress();
	resetTimeProgress();
	resetCityProgress();
	resetSpaceProgress();
	resetArcadeProgress();
	checkpoint.isReached = false; // a new game starts from the beginning.
	startGame();
}

function mousePressed() // click to retry when gameover or complete.
{
	if(level == 10 && gameState == 'playing')
	{
		if(!aim.isTouch && isMouseInGame())
		{
			flipGravity();
		}
	}
	else if(level >= 3 && gameState == 'playing')
	{
		startMouseAim(); // the ice staff, the blaster, the lantern, the lasso and the hook point at the mouse.
	}
	else if(gameState == 'complete')
	{
		goToLevel(level < 10 ? level + 1 : 1);
	}
	else if(gameState == 'gameover')
	{
		retryGame();
	}
}

function startGame()
{
	var oldCollectables = collectables;
	var oldScore = game_score;
	
	gameChar_x = width/2;
	gameChar_y = floorPos_y;
	
// Variable to control the background scrolling.
	scrollPos = 0;
	if(checkpoint.isReached)
	{
		scrollPos = gameChar_x - checkpoint.x_pos;
	}

// Variable to store the real position of the gameChar in the game
// world. Needed for collision detection.
	gameChar_world_x = gameChar_x - scrollPos;

// Boolean variables to control the movement of the game character.
	isLeft = false;
	isRight = false;
	isFalling = false;
	isPlummeting = false;
	isGrounded = true;
	velocityY = 0;
	gameChar_depth = 0;
	isBouncing = false;
	splashTime = 0;
	
	if(level == 2)
	{
		startLevel2(oldCollectables, oldScore);
		return;
	}
	if(level == 3)
	{
		startLevel3(oldCollectables, oldScore);
		return;
	}
	if(level == 4)
	{
		startLevel4(oldCollectables, oldScore);
		return;
	}
	if(level == 5)
	{
		startLevel5(oldCollectables, oldScore);
		return;
	}
	if(level == 6)
	{
		startLevel6(oldCollectables, oldScore);
		return;
	}
	if(level == 7)
	{
		startLevel7(oldCollectables, oldScore);
		return;
	}
	if(level == 8)
	{
		startLevel8(oldCollectables, oldScore);
		return;
	}
	if(level == 9)
	{
		startLevel9(oldCollectables, oldScore);
		return;
	}
	if(level == 10)
	{
		startLevel10(oldCollectables, oldScore);
		return;
	}
	
// Initialise arrays of scenery objects.
    trees_x = [-300, 200, 1350, 3420,
			   2007, 3037, 6367, 6647]; // second half of the level
    
    collectables = [{x_pos:-600, y_pos:floorPos_y, size:27, size2:35, isFound:false},
                    {x_pos:80, y_pos:floorPos_y, size:27, size2:35, isFound:false},
					{x_pos:680, y_pos:floorPos_y, size:27, size2:35, isFound:false},
                    {x_pos:3200, y_pos:floorPos_y, size:27, size2:35, isFound:false},
				    {x_pos:-1480, y_pos:floorPos_y-145, size:27, size2:35, isFound:false},
				    {x_pos:510, y_pos:floorPos_y-215, size:27, size2:27, isFound:false},
					{x_pos:510, y_pos:floorPos_y-255, size:27, size2:27, isFound:false},
					{x_pos:510, y_pos:floorPos_y-295, size:27, size2:27, isFound:false},
					{x_pos:550, y_pos:floorPos_y-215, size:27, size2:27, isFound:false},
					{x_pos:550, y_pos:floorPos_y-255, size:27, size2:27, isFound:false},
					{x_pos:550, y_pos:floorPos_y-295, size:27, size2:27, isFound:false},
					{x_pos:1980, y_pos:floorPos_y-63, size:27, size2:30, isFound:false},
					{x_pos:2280, y_pos:floorPos_y-118, size:27, size2:35, isFound:false},
					{x_pos:2480, y_pos:floorPos_y-164, size:27, size2:35, isFound:false},
					{x_pos:2780, y_pos:floorPos_y, size:27, size2:35, isFound:false},
					{x_pos:2980, y_pos:floorPos_y, size:27, size2:35, isFound:false},
					{x_pos:3400, y_pos:floorPos_y-86, size:27, size2:30, isFound:false},
					{x_pos:3640, y_pos:floorPos_y-164, size:27, size2:30, isFound:false},
					{x_pos:3120, y_pos:floorPos_y-256, size:27, size2:30, isFound:false},
					{x_pos:3350, y_pos:floorPos_y-195, size:27, size2:30, isFound:false},
					// coins over the pit
					{x_pos:4195, y_pos:floorPos_y-45, size:27, size2:35, isFound:false},
					{x_pos:4255, y_pos:floorPos_y-45, size:27, size2:35, isFound:false},
					{x_pos:4665, y_pos:floorPos_y-250, size:27, size2:35, isFound:false},
					{x_pos:4720, y_pos:floorPos_y-290, size:27, size2:35, isFound:false},
					{x_pos:5185, y_pos:floorPos_y-175, size:27, size2:35, isFound:false},
					{x_pos:5840, y_pos:floorPos_y-175, size:27, size2:35, isFound:false},
					{x_pos:4500, y_pos:floorPos_y-155, size:27, size2:35, isFound:false},
					{x_pos:4560, y_pos:floorPos_y-155, size:27, size2:35, isFound:false},
					{x_pos:4825, y_pos:floorPos_y-155, size:27, size2:35, isFound:false},
					{x_pos:4885, y_pos:floorPos_y-155, size:27, size2:35, isFound:false},
					{x_pos:5345, y_pos:floorPos_y-300, size:27, size2:35, isFound:false},
					{x_pos:5490, y_pos:floorPos_y-55, size:27, size2:35, isFound:false},
					{x_pos:5540, y_pos:floorPos_y-55, size:27, size2:35, isFound:false},
					{x_pos:5590, y_pos:floorPos_y-55, size:27, size2:35, isFound:false},
					{x_pos:5695, y_pos:floorPos_y-165, size:27, size2:35, isFound:false},
					{x_pos:6015, y_pos:floorPos_y-310, size:27, size2:35, isFound:false},
					{x_pos:6185, y_pos:floorPos_y-115, size:27, size2:35, isFound:false},
					{x_pos:6510, y_pos:floorPos_y, size:27, size2:35, isFound:false},
					{x_pos:6570, y_pos:floorPos_y, size:27, size2:35, isFound:false},
					// coins on the way up to the key
					{x_pos:-1250, y_pos:floorPos_y-135, size:27, size2:35, isFound:false},
					{x_pos:-1310, y_pos:floorPos_y-255, size:27, size2:35, isFound:false},
					{x_pos:-1210, y_pos:floorPos_y-335, size:27, size2:35, isFound:false},
					// coins in the bushes, depth = how far below the path
					{x_pos:585, depth:MAX_DEPTH, size:27, inBush:true, isFound:false},
					{x_pos:737, depth:76, size:27, inBush:true, isFound:false},
					{x_pos:889, depth:112, size:27, inBush:true, isFound:false},
					{x_pos:1118, depth:74, size:27, inBush:true, isFound:false},
					{x_pos:1205, depth:MAX_DEPTH, size:27, inBush:true, isFound:false},
				   ];
    
    canyons = [{x_pos:-900, width:100, isFound:false},
               {x_pos:+143, width:100, isFound:false},
               {x_pos:1290, width:100, isFound:false},
               {x_pos:2433, width:100, isFound:false}];
	    
    clouds = [{x_pos:-2500, y_pos:90, size:50, size2:50},
			  {x_pos:-1900, y_pos:50, size:40, size2:50},
			  {x_pos:-1400, y_pos:20, size:30, size2:60},
			  {x_pos:-900, y_pos:90, size:50, size2:50},
			  {x_pos:-400, y_pos:50, size:50, size2:50},
              {x_pos:120, y_pos:10, size:40, size2:50},
			  {x_pos:620, y_pos:80, size:50, size2:50},
              {x_pos:1150, y_pos:120, size:50, size2:50},
			  {x_pos:1650, y_pos:90, size:50, size2:50},
			  {x_pos:1800, y_pos:70, size:40, size2:50},
              {x_pos:2200, y_pos:110, size:35, size2:60},
			  {x_pos:2690, y_pos:20, size:50, size2:50},
			  {x_pos:3090, y_pos:90, size:40, size2:50},
			  {x_pos:3560, y_pos:50, size:50, size2:50},
			  {x_pos:3900, y_pos:30, size:50, size2:50},
			  {x_pos:4300, y_pos:80, size:35, size2:60},
			  {x_pos:4750, y_pos:50, size:50, size2:50},
			  {x_pos:5200, y_pos:40, size:40, size2:50},
			  {x_pos:5600, y_pos:50, size:50, size2:50},
			  {x_pos:6000, y_pos:90, size:35, size2:60},
			  {x_pos:6400, y_pos:50, size:50, size2:50},
			  {x_pos:6800, y_pos:90, size:35, size2:60},
			  // clouds above the pit
			  {x_pos:7250, y_pos:50, size:50, size2:50},
			  {x_pos:7680, y_pos:20, size:40, size2:50},
			  {x_pos:8110, y_pos:90, size:35, size2:60},
			  {x_pos:8540, y_pos:40, size:50, size2:50},
			  {x_pos:8970, y_pos:80, size:50, size2:50},
			  {x_pos:9400, y_pos:30, size:40, size2:50},
			  {x_pos:9830, y_pos:50, size:50, size2:50},
			  {x_pos:10260, y_pos:20, size:40, size2:50},
			  {x_pos:10690, y_pos:90, size:35, size2:60},
			  {x_pos:11120, y_pos:40, size:50, size2:50},
			  {x_pos:11550, y_pos:80, size:50, size2:50},
			  {x_pos:11980, y_pos:30, size:40, size2:50},
			  {x_pos:12410, y_pos:50, size:50, size2:50},
			  {x_pos:12840, y_pos:20, size:40, size2:50},
			  {x_pos:13270, y_pos:90, size:35, size2:60},
			  {x_pos:13700, y_pos:40, size:50, size2:50}];
    
    cloudScale = 0.6; 
    
    mountains = [{x_pos:width/2-999, y_pos:height/2+2},
                 {x_pos:width/2+400, y_pos:height/2+2},
                 {x_pos:width/2+1400, y_pos:height/2+2},
                 {x_pos:width/2+2343, y_pos:height/2+2},
                 {x_pos:3560, y_pos:height/2+2},
                 {x_pos:6930, y_pos:height/2+2}];
    
    // each flock: start position, height, how many birds, speed.
    birds = [{x_pos:150, y_pos:170, count:5, speed:0.7},
             {x_pos:800, y_pos:235, count:3, speed:0.5}];
    
    decorations = [
        // 1st ground: rocky
        {draw:drawBoulder, x_pos:-1770, y_pos:112, size:1.25, solid:[40,9,34]},
        {draw:drawTallGrass, x_pos:-1660, y_pos:132, size:1},
        {draw:drawTallGrass, x_pos:-1575, y_pos:84, size:0.8},
        {draw:drawBoulder, x_pos:-1470, y_pos:78, size:0.75, solid:[40,9,34]},
        {draw:drawTallGrass, x_pos:-1300, y_pos:124, size:1.1},
        {draw:drawChest, x_pos:-1400, y_pos:112, size:1},
        {draw:drawBoulder, x_pos:-1210, y_pos:128, size:1, solid:[40,9,34]},
        {draw:drawBoulder, x_pos:-1130, y_pos:136, size:0.5, solid:[40,9,34]},
        {draw:drawTallGrass, x_pos:-1040, y_pos:92, size:0.9},
        // 2nd ground: forest floor
        {draw:drawStump, x_pos:-385, y_pos:118, size:1, solid:[28,9,32]},
        {draw:drawMushroom, x_pos:-318, y_pos:130, size:1, bouncy:true},
        {draw:drawMushroom, x_pos:-288, y_pos:136, size:0.65, bouncy:true},
        {draw:drawMushroom, x_pos:-205, y_pos:80, size:0.8, bouncy:true},
        {draw:drawLog, x_pos:-85, y_pos:128, size:1, solid:[60,8,26]},
        {draw:drawMushroom, x_pos:48, y_pos:112, size:1.05, bouncy:true},
        {draw:drawMushroom, x_pos:76, y_pos:120, size:0.7, bouncy:true},
        // 3rd ground: bushes
        {draw:drawBush, x_pos:585, y_pos:136, size:1},
        {draw:drawBush, x_pos:737, y_pos:76, size:1},
        {draw:drawBush, x_pos:889, y_pos:112, size:1},
        {draw:drawBush, x_pos:1118, y_pos:74, size:1},
        {draw:drawBush, x_pos:1205, y_pos:138, size:1},
        // 4th ground: pond
        {draw:drawReeds, x_pos:1842, y_pos:96, size:0.9},
        {draw:drawPond, x_pos:1985, y_pos:110, size:1, isPond:true},
        {draw:drawReeds, x_pos:2116, y_pos:124, size:1},
        {draw:drawPathStone, x_pos:1760, y_pos:128, size:0.9},
        {draw:drawPathStone, x_pos:2215, y_pos:132, size:0.7},
        {draw:drawReeds, x_pos:2350, y_pos:132, size:0.75},
        // 5th ground: farm
        {draw:drawFence, x_pos:2960, y_pos:98, size:1, solid:[112,5,40]},
        {draw:drawHay, x_pos:3135, y_pos:132, size:1, solid:[34,9,42]},
        {draw:drawTallGrass, x_pos:3215, y_pos:96, size:0.8},
        {draw:drawHay, x_pos:3470, y_pos:120, size:1.1, solid:[34,9,42]},
        {draw:drawHay, x_pos:3545, y_pos:134, size:0.8, solid:[34,9,42]},
        {draw:drawFence, x_pos:3760, y_pos:134, size:1, solid:[112,5,40]},
        {draw:drawTallGrass, x_pos:3925, y_pos:90, size:0.9},
        // 6th ground: stone path to the flag
        {draw:drawPathStone, x_pos:6668, y_pos:134, size:1},
        {draw:drawPathStone, x_pos:6716, y_pos:116, size:0.95},
        {draw:drawPathStone, x_pos:6758, y_pos:97, size:0.85},
        {draw:drawPathStone, x_pos:6792, y_pos:78, size:0.75},
        {draw:drawLantern, x_pos:6828, y_pos:122, size:1},
        {draw:drawPathStone, x_pos:6900, y_pos:132, size:1},
        {draw:drawPathStone, x_pos:6965, y_pos:120, size:0.95},
        {draw:drawLantern, x_pos:7040, y_pos:118, size:1},
        {draw:drawTallGrass, x_pos:7130, y_pos:130, size:1},
        // short grass on all the other grounds
        {draw:drawTallGrass, x_pos:-455, y_pos:96, size:0.8},
        {draw:drawTallGrass, x_pos:-240, y_pos:133, size:1},
        {draw:drawTallGrass, x_pos:-140, y_pos:92, size:0.75},
        {draw:drawTallGrass, x_pos:10, y_pos:134, size:0.9},
        {draw:drawTallGrass, x_pos:655, y_pos:126, size:0.8},
        {draw:drawTallGrass, x_pos:815, y_pos:84, size:0.7},
        {draw:drawTallGrass, x_pos:1010, y_pos:134, size:1},
        {draw:drawTallGrass, x_pos:1045, y_pos:94, size:0.7},
        {draw:drawTallGrass, x_pos:1165, y_pos:104, size:0.75},
        {draw:drawTallGrass, x_pos:1725, y_pos:92, size:0.8},
        {draw:drawTallGrass, x_pos:1802, y_pos:134, size:0.9},
        {draw:drawTallGrass, x_pos:2170, y_pos:84, size:0.7},
        {draw:drawTallGrass, x_pos:2290, y_pos:112, size:1},
        {draw:drawTallGrass, x_pos:2395, y_pos:92, size:0.7},
        {draw:drawTallGrass, x_pos:2850, y_pos:134, size:0.9},
        {draw:drawTallGrass, x_pos:3062, y_pos:134, size:0.8},
        {draw:drawTallGrass, x_pos:3330, y_pos:134, size:1},
        {draw:drawTallGrass, x_pos:3405, y_pos:92, size:0.7},
        {draw:drawTallGrass, x_pos:3625, y_pos:94, size:0.75},
        {draw:drawTallGrass, x_pos:6745, y_pos:134, size:0.8},
        {draw:drawTallGrass, x_pos:6872, y_pos:88, size:0.7},
        {draw:drawTallGrass, x_pos:6995, y_pos:92, size:0.85},
        // sign near the start
        {draw:drawSign, x_pos:598, y_pos:56, size:1}];
    
    bushes_x = [-1700, -1000, -420, 40, 620, 1180, 1720, 2060, 2880, 3400, 3760, 6860, 7180];
    
    pit = {x_pos:4000, width:2460};
    
    // fish in the canyons, then in the pit. wait = delay, jump = how high.
    fish = [{x_pos:-750, wait:0, jump:90},
            {x_pos:293, wait:130, jump:90},
            {x_pos:1440, wait:60, jump:90},
            {x_pos:2583, wait:190, jump:90}];
    
    // a lot of fish in the long water: some jump out, some swim under it.
    for(var i=0; i<22; i++)
    {
        fish.push({x_pos:pit.x_pos+140+i*105, wait:(i*97)%240, jump:85+(i*37)%45});
    }
    swimmers = [];
    for(var i=0; i<26; i++)
    {
        var swim_x = pit.x_pos + 170 + (i*83)%1900;
        swimmers.push({x_pos:swim_x, y_pos:floorPos_y+74+(i*29)%58, range:200+(i*53)%180,
                       speed:0.6+(i%5)*0.2, wait:i*71, size:0.7+(i%4)*0.13});
    }
	
	game_score = treasure.isOpen ? 5 : 0; // the coins from the chest are never lost.
	if(checkpoint.isReached) // keep the coins already collected.
	{
		collectables = oldCollectables;
		game_score = oldScore;
	}
	flagpole = {isReached:false, x_pos:6780};
	outOfReach = {isReached:false, x_pos:-1920};
	
	platforms = [];
	platforms.push(createPlatforms(650,floorPos_y - 70,100));
	platforms.push(createPlatforms(800,floorPos_y - 150,70));
	platforms.push(createPlatforms(500,floorPos_y-200,200));
	platforms.push(createPlatforms(1800,floorPos_y-48,200));
	platforms.push(createPlatforms(2120,floorPos_y-100,200));
	platforms.push(createPlatforms(2420,floorPos_y-148,200));
	platforms.push(createPlatforms(3350,floorPos_y-70,150));
	platforms.push(createPlatforms(3550,floorPos_y-148,100));
	platforms.push(createPlatforms(3250,floorPos_y-178,150));
	platforms.push(createPlatforms(3050,floorPos_y-238,150));
	
	// stepping stones across the pit. A jump reaches about 175 high and 240 across.
	platforms.push(createElevated(4130,floorPos_y-20,190));
	platforms.push(createElevated(4450,floorPos_y-130,160));
	platforms.push(createElevated(4770,floorPos_y-130,170));
	platforms.push(createPlatforms(5110,floorPos_y-150,150));
	platforms.push(createElevated(5450,floorPos_y-30,180));
	platforms.push(createElevated(5760,floorPos_y-150,160));
	platforms.push(createPlatforms(6110,floorPos_y-90,150));
	
	boat = createBoat();
	platforms.push(boat);
    
//	platforms.push(createPlatforms(-1620,floorPos_y-350,100));
//	platforms.push(createPlatforms(-1560,floorPos_y-310,100));
//	platforms.push(createPlatforms(-1500,floorPos_y-270,100));
//	platforms.push(createPlatforms(-1460,floorPos_y-230,100));
//	platforms.push(createPlatforms(-1400,floorPos_y-190,100));
//	platforms.push(createPlatforms(-1360,floorPos_y-150,100));
//	platforms.push(createPlatforms(-1300,floorPos_y-110,100));
//	platforms.push(createPlatforms(-1260,floorPos_y-70,100));
//	platforms.push(createPlatforms(-1200,floorPos_y-30,100));
    
    platforms.push(createPlatforms(-1620,floorPos_y-350,100));
	platforms.push(createPlatforms(-1260,floorPos_y-310,100));
	platforms.push(createPlatforms(-1500,floorPos_y-270,100));
	platforms.push(createPlatforms(-1360,floorPos_y-230,100));
	platforms.push(createPlatforms(-1400,floorPos_y-190,100));
	platforms.push(createPlatforms(-1560,floorPos_y-150,100));
	platforms.push(createPlatforms(-1300,floorPos_y-110,100));
	platforms.push(createPlatforms(-1160,floorPos_y-70,100));
	platforms.push(createPlatforms(-1200,floorPos_y-30,100));
	
	
	enemies = [];
	enemies.push(new Enemy(900,floorPos_y-20,100));
	enemies.push(new Enemy(1820,floorPos_y-50,100));
	enemies.push(new Enemy(2120,floorPos_y-100,100));
	enemies.push(new Enemy(2420,floorPos_y-148,100));
	enemies.push(new Enemy(2920,floorPos_y,100));
	enemies.push(new Enemy(2720,floorPos_y,100));
	enemies.push(new Enemy(3120,floorPos_y,90));
	enemies.push(new Enemy(-300,floorPos_y,90));
	enemies.push(new Enemy(-1030,floorPos_y,120));
	
	// robots around the pit
	enemies.push(createFlyingEnemy(4690,floorPos_y-230,220)); // between the first two tall platforms
	enemies.push(new Enemy(5475,floorPos_y-30,85)); // guards the coins on the low platform
	enemies.push(createFlyingEnemy(6015,floorPos_y-275,265)); // before the last floating platform
	enemies.push(createFlyingEnemy(5025,floorPos_y-250,240)); // before the first floating platform
	enemies.push(createFlyingEnemy(6360,floorPos_y-225,215)); // over the last jump to the ground
	enemies.push(new Enemy(6640,floorPos_y,80)); // guards the finish flag
}

