// ------------------------------------------------------------
// THE BUTTONS ON THE SCREEN of a phone. The page (index.html) fills in "guide".
// The round stick and the corner buttons only guide: they walk, swim, climb and use doors.
// They never jump or duck.
// ------------------------------------------------------------
var isPaused = false; // the settings are open
var guide = {up:false, down:false, hopTime:0, wasOnGround:false, groundY:0, hopFrom:null, wasSpace:false};

function isUpHeld() // walking away, swimming up, and using doors, levers and portals
{
	return keyIsDown(UP_ARROW) || guide.up;
}

function isDownHeld() // walking closer and swimming down. Ducking only listens to the down arrow
{
	return keyIsDown(DOWN_ARROW) || guide.down;
}

function hopOnce() // the Up button on the screen: one small hop, however long it is held
{
	guide.hopTime = 6;
}

function isHopping()
{
	return guide.hopTime > 0;
}

function updateGuide() // once every frame
{
	guide.hopTime = max(0, guide.hopTime - 1);
}

// Pressing Jump in the middle of a small hop boosts it, up to the height of a normal jump.
// Returns the new speed upwards, or 0. full is how high a normal jump goes
function boostHop(y, onGround, pull, full)
{
	var space = keyIsDown(32);
	var isNew = space && !guide.wasSpace;
	guide.wasSpace = space;
	if(onGround)
	{
		guide.hopFrom = null;
		guide.groundY = y;
		guide.wasOnGround = true;
		return 0;
	}
	if(guide.wasOnGround && isHopping() && !space)
	{
		guide.hopFrom = guide.groundY;
	}
	guide.wasOnGround = false;
	if(!isNew || guide.hopFrom === null)
	{
		return 0;
	}
	var left = full - (guide.hopFrom - y);
	guide.hopFrom = null;
	if(left <= 0)
	{
		return 0;
	}
	jumpSound.play();
	return sqrt(2*pull*left);
}
