// ------------------------------------------------------------
// THE PLAYER: a white glowing soul with small stars inside and a flame for a head.
// Every level draws the player with drawSoul(), only the pose is different.
// ------------------------------------------------------------
var soulFeet = [];  // where the feet are now, for the rocket boots
var soulStars = []; // {x, y, size, speed} the stars inside the body
for(var i=0; i<38; i++)
{
	soulStars.push({x:(i*37 + 11) % 76, y:(i*23 + 5) % 62, size:i % 5 == 0 ? 4 : 1.4 + (i % 3)*0.5, speed:0.03 + (i % 5)*0.013});
}

// x, y is between the feet. Angles of the arms and legs: 0 hangs down, + goes to the right.
// pose: {arms, legs, wind, core, light, world, noFlame}. core is the colour inside, light is the glow
function drawSoul(x, y, pose)
{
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
	var go = (isRight ? 1 : 0) - (isLeft ? 1 : 0);
	var pose = getSoulPose(go, isFalling || isPlummeting, gameChar_world_x);
	pose.noFlame = level == 9 || (level == 3 && fire.hasHelmet) || (level == 6 && westProgress.hasLasso);
	soulFeet = [{x:gameChar_x - 6 + 26*sin(pose.legs[0]), y:gameChar_y - 28 + 26*cos(pose.legs[0])}, {x:gameChar_x + 6 + 26*sin(pose.legs[1]), y:gameChar_y - 28 + 26*cos(pose.legs[1])}];
	drawSoul(gameChar_x, gameChar_y, pose);
}

function drawLifeToken(x, y) // a small soul for every life
{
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
