// ------------------------------------------------------------
// THE PLAYER: a living shadow full of stars, with a glowing soul for a head.
// Every level draws the player with drawSoul(), only the pose is different.
// ------------------------------------------------------------
var soulFeet = [];  // where the feet are now, for the rocket boots
var soulStars = []; // {x, y, size, speed} the stars inside the body
for(var i=0; i<38; i++)
{
	soulStars.push({x:(i*37 + 11) % 76, y:(i*23 + 5) % 62, size:i % 5 == 0 ? 3.8 : 0.8 + (i % 3)*0.5, speed:0.03 + (i % 5)*0.013});
}

// x, y is between the feet. Angles of the arms and legs: 0 hangs down, + goes to the right.
// pose: {arms, legs, look, wind, head, light, face, faceSize, world, noFlame}
function drawSoul(x, y, pose)
{
	var c = drawingContext;
	var strength = c.globalAlpha;
	var light = pose.light || [205,200,255];        // the edge and the stars
	var head = pose.head || [255,255,255];
	var time = frameCount;
	c.save();
	c.translate(x, y);
	c.lineJoin = 'round';
	
	// a soft light around it, so it is easy to see in the dark
	var glow = c.createRadialGradient(0, -44, 6, 0, -44, 58);
	glow.addColorStop(0, 'rgba(' + light.join() + ',0.34)');
	glow.addColorStop(1, 'rgba(' + light.join() + ',0)');
	c.fillStyle = glow;
	c.fillRect(-60, -104, 120, 120);
	
	// the body, like it was scribbled with a black pen
	c.beginPath();
	addSoulLimb(-6, -28, pose.legs[0], 29, 5.4, 5.8, 1);
	addSoulLimb(6, -28, pose.legs[1], 29, 5.4, 5.8, 2);
	addSoulLimb(-8, -48, pose.arms[0], 29, 4.2, 4.6, 3);
	addSoulLimb(8, -48, pose.arms[1], 29, 4.2, 4.6, 4);
	c.moveTo(6, -55);
	c.lineTo(12, -49);
	c.lineTo(10, -38);
	c.lineTo(11, -23);
	c.lineTo(-11, -23);
	c.lineTo(-10, -38);
	c.lineTo(-12, -49);
	c.lineTo(-6, -55);
	c.closePath();
	c.strokeStyle = 'rgba(' + light.join() + ',0.2)';
	c.lineWidth = 8;
	c.stroke();
	c.strokeStyle = 'rgba(' + light.join() + ',0.85)';
	c.lineWidth = 2.6;
	c.stroke();
	c.fillStyle = 'rgb(9,7,20)';
	c.fill();
	
	// the sky inside. It stays behind when the player walks, like looking through a window
	c.clip();
	var cloud = c.createRadialGradient(-7 + 5*sin(time*0.012), -20, 1, -7 + 5*sin(time*0.012), -20, 24); // a faint nebula
	cloud.addColorStop(0, 'rgba(92,70,190,0.42)');
	cloud.addColorStop(1, 'rgba(92,70,190,0)');
	c.fillStyle = cloud;
	c.fillRect(-45, -90, 90, 110);
	c.fillStyle = pose.light ? 'rgb(' + light.map(function(v){ return floor(v*0.6 + 102); }).join() + ')' : 'rgb(255,255,255)';
	var moved = (pose.world || 0)*0.3 + time*0.03;
	for(var i=0; i<soulStars.length; i++)
	{
		var s = soulStars[i];
		var sx = ((s.x - moved) % 76 + 76) % 76 - 38;
		var sy = s.y - 60;
		c.globalAlpha = strength*(0.72 + 0.28*sin(time*s.speed*2 + i*2));
		if(s.size > 3)
		{
			drawSoulStar(sx, sy, s.size + 0.8*sin(time*0.08 + i));
		}
		else
		{
			c.beginPath();
			c.arc(sx, sy, s.size, 0, TWO_PI);
			c.fill();
		}
	}
	c.restore();
	
	c.save();
	c.translate(x, y);
	c.fillStyle = 'rgb(' + light.join() + ')'; // tiny lights float away from it
	for(var i=0; i<4; i++)
	{
		var t = (time*0.5 + i*21) % 84;
		c.globalAlpha = strength*0.8*sin(PI*t/84);
		c.beginPath();
		c.arc((i % 2 ? 17 : -17) + 5*sin(t*0.08 + i) - (pose.wind || 0)*t*0.3, -8 - t*0.9, 1.4, 0, TWO_PI);
		c.fill();
	}
	c.globalAlpha = strength;
	drawSoulHead(0, -61, pose.look || 0, pose.wind || 0, head, pose.face || [12,9,28], pose.faceSize || 1, pose.noFlame);
	c.restore();
}

function addSoulLimb(x, y, angle, long, from, to, seed) // an arm or a leg with a rough edge
{
	var c = drawingContext;
	var dx = sin(angle);
	var dy = cos(angle);
	function put(along, side)
	{
		c.lineTo(x + dx*along + dy*side, y + dy*along - dx*side);
	}
	c.moveTo(x + dy*from, y - dx*from);
	for(var i=1; i<4; i++)
	{
		put(long*i/4, from + (to - from)*i/4 + ((i + seed) % 2 ? 0.9 : -0.7));
	}
	put(long + 1.5, to*0.9); // the end is torn
	put(long - 3, to*0.5);
	put(long + 3 + (seed % 2), to*0.1);
	put(long - 2, -to*0.35);
	put(long + 1, -to);
	for(var i=3; i>0; i--)
	{
		put(long*i/4, -(from + (to - from)*i/4 + ((i + seed) % 2 ? -0.7 : 0.9)));
	}
	put(0, -from);
	c.closePath();
}

function drawSoulStar(x, y, size) // a star with four points
{
	var c = drawingContext;
	c.beginPath();
	for(var i=0; i<8; i++)
	{
		var far = i % 2 ? size*0.3 : size;
		c.lineTo(x + far*sin(i*PI/4), y - far*cos(i*PI/4));
	}
	c.closePath();
	c.fill();
}

// no face, only a dark star. It turns to where the player goes and it blinks
function drawSoulHead(x, y, look, wind, colour, face, faceSize, noFlame)
{
	var c = drawingContext;
	var time = frameCount;
	c.save();
	c.translate(x, y);
	if(!noFlame) // the soul burns quietly
	{
		for(var i=-1; i<=1; i++)
		{
			var high = 11 - abs(i)*4 + 2.5*sin(time*0.13 + i*2);
			var bend = -wind*7 + 2.5*sin(time*0.09 + i);
			c.fillStyle = 'rgba(' + colour.join() + ',' + (i == 0 ? 0.75 : 0.5) + ')';
			c.beginPath();
			c.moveTo(i*6 - 5, -9);
			c.quadraticCurveTo(i*6 - 3, -13 - high*0.5, i*6 + bend, -13 - high);
			c.quadraticCurveTo(i*6 + 5, -13 - high*0.4, i*6 + 5, -9);
			c.fill();
		}
	}
	var drip = 1.5*sin(time*0.05);
	c.beginPath();
	c.moveTo(-12, -2);
	c.bezierCurveTo(-12, -19, 12, -19, 12, -2);
	c.lineTo(13, 12);
	c.quadraticCurveTo(9, 6, 8, 16 + drip);
	c.quadraticCurveTo(5, 9, 3, 11);
	c.quadraticCurveTo(1.5, 14, 0.5, 24 - drip);
	c.quadraticCurveTo(-1.5, 13, -3, 11);
	c.quadraticCurveTo(-5, 10, -7, 18 - drip);
	c.quadraticCurveTo(-8, 7, -13, 12);
	c.closePath();
	var shade = c.createRadialGradient(look*3, -5, 2, 0, 0, 22);
	shade.addColorStop(0, 'rgb(' + colour.join() + ')');
	shade.addColorStop(1, 'rgb(' + colour.map(function(v, i){ return floor(v*[0.72,0.7,0.88][i]); }).join() + ')');
	c.fillStyle = shade;
	c.strokeStyle = 'rgba(20,14,44,0.75)';
	c.lineWidth = 1.2;
	c.stroke();
	c.fill();
	
	var blink = time % 170 < 9 ? abs((time % 170) - 4.5)/4.5 : 1;
	c.translate(look*4.5, -1);
	c.scale(1 - abs(look)*0.2, max(0.08, blink));
	c.fillStyle = 'rgb(' + face.join() + ')';
	drawSoulStar(0, 0, 8*faceSize);
	c.restore();
}

function getSoulPose(go, isInAir, world) // how the arms and legs move
{
	var step = sin(frameCount*0.3);
	if(isInAir)
	{
		return go == 0 ? {arms:[-2.35, 2.35], legs:[-0.3, 0.3], look:0, wind:0, world:world} :
			{arms:[-1.5 - go*0.4, 1.5 - go*0.4], legs:[-0.25 + go*0.15 - 0.3, 0.25 + go*0.15 + 0.3], look:go, wind:go, world:world};
	}
	if(go != 0)
	{
		return {arms:[-0.2 - 0.75*step*go, 0.2 + 0.75*step*go], legs:[0.62*step, -0.62*step], look:go, wind:go, world:world};
	}
	var breath = 0.05*sin(frameCount*0.05);
	return {arms:[-0.62 - breath, 0.62 + breath], legs:[-0.1, 0.1], look:0, wind:0, world:world};
}

function drawGameChar() // Function to draw the game character.
{
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var pose = getSoulPose(go, isFalling || isPlummeting, gameChar_world_x);
	pose.noFlame = level == 9 || (level == 3 && fire.hasHelmet) || (level == 6 && westProgress.hasLasso);
	soulFeet = [{x:gameChar_x - 6 + 26*sin(pose.legs[0]), y:gameChar_y - 28 + 26*cos(pose.legs[0])}, {x:gameChar_x + 6 + 26*sin(pose.legs[1]), y:gameChar_y - 28 + 26*cos(pose.legs[1])}];
	drawSoul(gameChar_x, gameChar_y, pose);
}

function drawLifeToken(x, y) // a small soul for every life
{
	push();
	drawingContext.save();
	drawingContext.translate(x, y);
	drawingContext.scale(0.92, 0.92);
	drawingContext.fillStyle = 'rgb(9,7,20)';
	drawingContext.strokeStyle = 'rgba(205,200,255,0.9)';
	drawingContext.lineWidth = 2.4;
	drawingContext.beginPath();
	drawingContext.moveTo(9, 6);
	drawingContext.lineTo(14, 14);
	drawingContext.lineTo(12, 31);
	drawingContext.lineTo(6, 27);
	drawingContext.lineTo(1, 32);
	drawingContext.lineTo(-5, 27);
	drawingContext.lineTo(-12, 31);
	drawingContext.lineTo(-14, 14);
	drawingContext.lineTo(-9, 6);
	drawingContext.closePath();
	drawingContext.stroke();
	drawingContext.fill();
	drawingContext.fillStyle = 'rgb(255,255,255)';
	drawSoulStar(8, 20, 3.2);
	drawSoulStar(-7, 23, 2.2);
	drawSoulHead(0, 0, 0, 0, [255,255,255], [12,9,28], 1, false);
	drawingContext.restore();
	pop();
}
