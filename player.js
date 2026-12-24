// ------------------------------------------------------------
// THE PLAYER has two forms: a human, or a white glowing soul with stars inside.
// Every level draws the player with drawSoul(), only the pose is different.
// ------------------------------------------------------------
var isSoul = false;    // everybody starts as the human, the H key changes to the soul and back
var changeTime = 0;    // the flash after changing
var soulStars = []; // {x, y, size, speed} the stars inside the body
for(var i=0; i<38; i++)
{
	soulStars.push({x:(i*37 + 11) % 76, y:(i*23 + 5) % 62, size:i % 5 == 0 ? 4 : 1.4 + (i % 3)*0.5, speed:0.03 + (i % 5)*0.013});
}

// x, y is between the feet. Angles of the arms and legs: 0 hangs down, + goes to the right.
// pose: {arms, legs, wind, core, light, world, noFlame}. core is the colour inside, light is the glow
function drawSoul(x, y, pose)
{
	if(!isSoul)
	{
		drawHuman(x, y, pose);
		return;
	}
	var c = drawingContext;
	var strength = c.globalAlpha;
	var light = pose.light || [110,160,255];
	var core = pose.core || [255,255,255];
	var time = frameCount;
	var beat = 1 + 0.06*sin(time*0.06); // the light breathes
	c.save();
	c.translate(x, y);
	c.lineJoin = 'round';
	
	// the light around it
	c.save();
	c.translate(0, -40);
	c.scale(beat, beat);
	var glow = c.createRadialGradient(0, 0, 8, 0, 0, 66);
	glow.addColorStop(0, 'rgba(' + core.join() + ',0.6)');
	glow.addColorStop(0.45, 'rgba(' + light.join() + ',0.26)');
	glow.addColorStop(1, 'rgba(' + light.join() + ',0)');
	c.fillStyle = glow;
	c.fillRect(-66, -66, 132, 132);
	c.restore();
	
	// one shape: arms, legs, body and a flame for the head
	c.beginPath();
	addSoulLimb(-5, -28, pose.legs[0], 26, 5.6, 2.8);
	addSoulLimb(5, -28, pose.legs[1], 26, 5.6, 2.8);
	addSoulLimb(-7, -46, pose.arms[0], 26, 4.2, 2.4);
	addSoulLimb(7, -46, pose.arms[1], 26, 4.2, 2.4);
	c.moveTo(4, -54);
	c.quadraticCurveTo(12, -52, 10.5, -44);
	c.quadraticCurveTo(7, -36, 10.5, -26);
	c.quadraticCurveTo(0, -19, -10.5, -26);
	c.quadraticCurveTo(-7, -36, -10.5, -44);
	c.quadraticCurveTo(-12, -52, -4, -54);
	c.closePath();
	addSoulHead(0, -62, 11.5, pose.wind || 0, pose.noFlame);
	c.strokeStyle = 'rgba(' + light.join() + ',0.3)';
	c.lineWidth = 9;
	c.stroke();
	c.strokeStyle = 'rgba(' + light.join() + ',0.95)';
	c.lineWidth = 3;
	c.stroke();
	c.fillStyle = 'rgb(' + core.join() + ')';
	c.fill();
	
	// inside: softer colours to the ends, a bright heart and small stars
	c.clip();
	var soft = c.createRadialGradient(0, -48, 10, 0, -40, 50);
	soft.addColorStop(0, 'rgba(' + light.join() + ',0)');
	soft.addColorStop(1, 'rgba(' + light.join() + ',0.75)');
	c.fillStyle = soft;
	c.fillRect(-50, -100, 100, 112);
	c.fillStyle = 'rgb(' + light.join() + ')';
	var moved = (pose.world || 0)*0.3 + time*0.03;
	for(var i=0; i<soulStars.length; i++)
	{
		var s = soulStars[i];
		var sx = ((s.x - moved) % 76 + 76) % 76 - 38;
		c.globalAlpha = strength*(0.45 + 0.35*sin(time*s.speed*2 + i*2));
		drawSoulStar(sx, s.y - 56, s.size);
	}
	c.restore();
	
	c.save(); // small sparks float away from it
	c.translate(x, y);
	for(var i=0; i<5; i++)
	{
		var t = (time*0.5 + i*17) % 85;
		c.globalAlpha = strength*sin(PI*t/85);
		c.fillStyle = i % 2 ? 'rgb(' + core.join() + ')' : 'rgb(' + light.join() + ')';
		drawSoulStar((i % 2 ? 17 : -17) + 5*sin(t*0.08 + i) - (pose.wind || 0)*t*0.3, -10 - t*0.9, 3);
	}
	c.restore();
}

function addSoulLimb(x, y, angle, long, from, to) // an arm or a leg that gets thinner
{
	var c = drawingContext;
	var dx = sin(angle);
	var dy = cos(angle);
	c.moveTo(x + dy*from, y - dx*from);
	c.lineTo(x + dx*long + dy*to, y + dy*long - dx*to);
	c.quadraticCurveTo(x + dx*(long + to*2), y + dy*(long + to*2), x + dx*long - dy*to, y + dy*long + dx*to);
	c.lineTo(x - dy*from, y + dx*from);
	c.closePath();
}

function addSoulHead(x, y, size, wind, noFlame) // round below, a flame above. It has no face
{
	var c = drawingContext;
	c.moveTo(x + size, y);
	if(noFlame)
	{
		c.arc(x, y, size, 0, TWO_PI);
		c.closePath();
		return;
	}
	var tip_x = x - wind*11 + 2.5*sin(frameCount*0.1);
	var tip_y = y - size*2.15 - 2*sin(frameCount*0.13);
	c.bezierCurveTo(x + size, y + size*1.33, x - size, y + size*1.33, x - size, y);
	c.bezierCurveTo(x - size, y - size*0.9, x - size*0.35 - wind*3, y - size, tip_x, tip_y);
	c.bezierCurveTo(x + size*0.35 - wind*2, y - size*1.35, x + size, y - size*0.9, x + size, y);
	c.closePath();
}

function drawSoulStar(x, y, size) // a star with four points
{
	var c = drawingContext;
	c.beginPath();
	for(var i=0; i<8; i++)
	{
		var far = i % 2 ? size*0.35 : size;
		c.lineTo(x + far*sin(i*PI/4), y - far*cos(i*PI/4));
	}
	c.closePath();
	c.fill();
}

function getSoulPose(go, isInAir, world) // how the arms and legs move
{
	var step = sin(frameCount*0.3);
	if(isInAir)
	{
		return go == 0 ? {arms:[-2.35, 2.35], legs:[-0.3, 0.3], wind:0, world:world} :
			{arms:[-1.5 - go*0.4, 1.5 - go*0.4], legs:[-0.25 + go*0.15 - 0.3, 0.25 + go*0.15 + 0.3], wind:go, world:world};
	}
	if(go != 0)
	{
		return {arms:[-0.2 - 0.75*step*go, 0.2 + 0.75*step*go], legs:[0.62*step, -0.62*step], wind:go, world:world};
	}
	var breath = 0.05*sin(frameCount*0.05);
	return {arms:[-0.62 - breath, 0.62 + breath], legs:[-0.1, 0.1], wind:0, world:world};
}

function drawGameChar() // Function to draw the game character.
{
	if(!isSoul)
	{
		push();
		stroke(50);
		strokeWeight(1);
		drawHumanChar();
		pop();
		drawChange(gameChar_x, gameChar_y);
		return;
	}
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var pose = getSoulPose(go, isFalling || isPlummeting, gameChar_world_x);
	pose.noFlame = level == 8 || (level == 3 && fire.hasHelmet) || (level == 6 && westProgress.hasLasso);
	drawSoul(gameChar_x, gameChar_y, pose);
	drawChange(gameChar_x, gameChar_y);
}

function drawLifeToken(x, y) // a small soul or person for every life
{
	if(!isSoul)
	{
		push();
		stroke(50);
		strokeWeight(1);
		fill(255,222,173);
		ellipse(x, y - 4, 25);
		fill(255,127,80);
		rect(x - 7, y + 8, 15, 20, 2);
		pop();
		return;
	}
	var c = drawingContext;
	push();
	c.save();
	c.translate(x, y);
	c.lineJoin = 'round';
	c.beginPath();
	addSoulHead(0, 12, 15, 0.25*sin(frameCount*0.05), false);
	c.strokeStyle = 'rgba(110,160,255,0.35)';
	c.lineWidth = 9;
	c.stroke();
	c.strokeStyle = 'rgb(90,140,250)';
	c.lineWidth = 3;
	c.stroke();
	c.fillStyle = 'rgb(255,255,255)';
	c.fill();
	c.fillStyle = 'rgb(110,160,255)';
	drawSoulStar(0, 13, 6);
	c.restore();
	pop();
}

// ------------------------------
// The human form, the first look of the game character
// ------------------------------
function drawHumanChar() // Function to draw the game character as a human.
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

function drawHuman(x, y, pose) // the human in any pose: swimming, freezing, burning or as an echo
{
	var core = pose.core || [255,255,255];
	function tint2(red, green, blue)
	{
		return color(red*core[0]/255, green*core[1]/255, blue*core[2]/255);
	}
	function limb(from_x, from_y, angle, long, wide, c)
	{
		push();
		translate(from_x, from_y);
		rotate(-angle);
		fill(c);
		rect(-wide/2, 0, wide, long, 3);
		pop();
	}
	push();
	translate(x, y);
	stroke(50);
	strokeWeight(1);
	if(pose.light)
	{
		stroke(pose.light[0], pose.light[1], pose.light[2]);
	}
	limb(-5, -24, pose.legs[0], 24, 7, tint2(64,64,64));
	limb(5, -24, pose.legs[1], 24, 7, tint2(64,64,64));
	fill(tint2(255,127,80));
	rect(-10, -49, 20, 28, 2);
	limb(-10, -46, pose.arms[0], 24, 7, tint2(255,222,173));
	limb(10, -46, pose.arms[1], 24, 7, tint2(255,222,173));
	fill(tint2(255,222,173));
	ellipse(0, -61, 25, 25);
	if(pose.isScared)
	{
		noStroke();
		fill(255);
		ellipse(-5, -63, 8, 9);
		ellipse(5, -63, 8, 9);
		fill(0);
		ellipse(-5, -63, 3, 3);
		ellipse(5, -63, 3, 3);
		fill(90,10,10);
		ellipse(0, -54, 7, 5 + sin(frameCount*0.9));
	}
	pop();
}

// ------------------------------
// Changing the form
// ------------------------------
function changeForm()
{
	isSoul = !isSoul;
	changeTime = 26;
	playSound('powerup', 0.25);
	try
	{
		localStorage.setItem('platformer-player', isSoul ? 'soul' : 'human'); // remembered for the next time
	}
	catch(e) {}
}

function loadForm()
{
	try
	{
		isSoul = localStorage.getItem('platformer-player') == 'soul';
	}
	catch(e) {}
}

function drawChange(x, y) // a ring of stars
{
	if(changeTime <= 0)
	{
		return;
	}
	changeTime -= 1;
	var t = 1 - changeTime/26;
	var c = drawingContext;
	c.save();
	c.globalAlpha = 1 - t;
	c.fillStyle = 'rgb(255,255,255)';
	c.beginPath();
	c.arc(x, y - 38, 46*(1 - t), 0, TWO_PI);
	c.fill();
	for(var i=0; i<10; i++)
	{
		c.fillStyle = i % 2 ? 'rgb(255,230,120)' : 'rgb(150,200,255)';
		drawSoulStar(x + (18 + t*58)*cos(i*0.628 + t), y - 38 + (18 + t*58)*sin(i*0.628 + t), 8*(1 - t) + 2);
	}
	c.restore();
}
