// ------------------------------------------------------------
// AIMING in levels 3, 4, 5, 6, 8 and 10
// Mouse: point and click, or point and press S.
// Keys: the eight keys around S. W is up, D is right, E is up and right, and so on.
// ------------------------------------------------------------
var aim = {x:1, y:0, isOn:false, isMouse:false, // which way, and if it is used right now
		   isKeys:false, movedAt:-9999, from_x:512, from_y:288, shots:0, isTouch:false};
var AIM_KEYS = [[81,-1,-1,'Q'], [87,0,-1,'W'], [69,1,-1,'E'], [65,-1,0,'A'], [68,1,0,'D'], [90,-1,1,'Z'], [88,0,1,'X'], [67,1,1,'C']];

window.addEventListener('pointermove', function(e)
{
	if(e.pointerType == 'mouse' && window.frameCount) // after the game has loaded
	{
		aim.movedAt = frameCount;
		aim.isTouch = false;
	}
});
window.addEventListener('pointerdown', function(e)
{
	aim.isTouch = e.pointerType == 'touch';
});

function hasAimTool() // the ice staff, the bubble blaster, the lantern, the lasso, the laser or the boomerang
{
	return (level == 3 && fireProgress.hasStaff) || (level == 4 && seaProgress.hasBlaster) || (level == 5 && castleProgress.hasLantern) ||
		   (level == 6 && westProgress.hasLasso && !west.office) ||
		   (level == 8 && spaceProgress.hasBlaster) || (level == 10 && desertProgress.hasBoomerang);
}

function isMouseInGame()
{
	return mouseX > 0 && mouseX < width && mouseY > 0 && mouseY < height;
}

function isMouseFresh() // the mouse moved a moment ago, so the player is aiming with it
{
	return !aim.isTouch && frameCount - aim.movedAt < 240 && isMouseInGame();
}

function startMouseAim() // called from mousePressed()
{
	if(isMouseInGame())
	{
		aim.isMouse = true;
		aim.movedAt = frameCount;
	}
}

function pointAtMouse(from_x, from_y) // every frame: finds out which way the player aims.
{
	aim.from_x = from_x;
	aim.from_y = from_y;
	if(aim.isMouse) // while the mouse button is held
	{
		aim.isOn = mouseIsPressed;
		aim.isMouse = mouseIsPressed;
		aim.x = mouseX - from_x;
		aim.y = mouseY - from_y;
		aim.movedAt = frameCount;
		aim.shots += 1;
		return;
	}
	if(!hasAimTool())
	{
		return;
	}
	var go_x = 0;
	var go_y = 0;
	for(var i=0; i<AIM_KEYS.length; i++)
	{
		if(keyIsDown(AIM_KEYS[i][0]))
		{
			go_x += AIM_KEYS[i][1];
			go_y += AIM_KEYS[i][2];
		}
	}
	if(go_x != 0 || go_y != 0)
	{
		aim.x = go_x*100;
		aim.y = go_y*100;
		aim.isOn = true;
		aim.isKeys = true;
		aim.shots += 1;
	}
	else if(keyIsDown(83) && isMouseFresh())
	{
		aimSAtMouse();
	}
	else if(aim.isKeys) // the keys were let go
	{
		aim.isKeys = false;
		aim.isOn = false;
	}
}

function aimSAtMouse() // the S key uses the mouse too, when it is used
{
	if(hasAimTool() && isMouseFresh())
	{
		aim.x = mouseX - aim.from_x;
		aim.y = mouseY - aim.from_y;
		aim.isOn = true;
		aim.isKeys = true;
		aim.movedAt = frameCount;
		aim.shots += 1;
	}
}

function drawAimHelp() // the target at the mouse, and a small picture of the keys until they were used
{
	if(gameState != 'playing' || isFlying || !hasAimTool() || aim.isTouch)
	{
		return;
	}
	push();
	if(isMouseFresh())
	{
		noFill();
		stroke(20,20,50,150);
		strokeWeight(6);
		ellipse(mouseX, mouseY, 30, 30);
		stroke(255);
		strokeWeight(3);
		ellipse(mouseX, mouseY, 30, 30);
		line(mouseX - 22, mouseY, mouseX - 10, mouseY);
		line(mouseX + 10, mouseY, mouseX + 22, mouseY);
		line(mouseX, mouseY - 22, mouseX, mouseY - 10);
		line(mouseX, mouseY + 10, mouseX, mouseY + 22);
	}
	if(aim.shots < 60 && !window.matchMedia('(pointer:coarse)').matches)
	{
		noStroke();
		fill(20,20,50,215);
		rect(16, 410, 262, 150, 12);
		textFont("Tahoma");
		textAlign(CENTER);
		textSize(17);
		var all = AIM_KEYS.concat([[83,0,0,'S']]);
		for(var i=0; i<all.length; i++)
		{
			var x = 71 + all[i][1]*32;
			var y = 485 + all[i][2]*32;
			fill(all[i][0] == 83 ? color(255,215,0) : color(255));
			rect(x - 14, y - 14, 28, 28, 6);
			fill(20,20,50);
			text(all[i][3], x, y + 6);
		}
		fill(255);
		textAlign(LEFT);
		textSize(16);
		text("Aim and shoot:", 126, 450);
		text("keys around S,", 126, 476);
		text("or point with", 126, 502);
		text("the mouse + click", 126, 528);
	}
	pop();
}
