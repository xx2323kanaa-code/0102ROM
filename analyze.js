/* ===== analyze.js : 12ROM ===== */

window.__ANALYZE_LOADED__ = true;
log("Analyze.js loaded (12ROM)");

/* ===== vector utils ===== */
function v(a,b){
  return { x:b.x-a.x, y:b.y-a.y, z:b.z-a.z };
}

function dot(u,v){
  return u.x*v.x + u.y*v.y + u.z*v.z;
}

function cross(u,v){
  return {
    x: u.y*v.z - u.z*v.y,
    y: u.z*v.x - u.x*v.z,
    z: u.x*v.y - u.y*v.x
  };
}

function norm(u){
  return Math.sqrt(dot(u,u));
}

function angle3D(u,v){
  const c = dot(u,v)/(norm(u)*norm(v));
  return Math.acos(Math.min(1,Math.max(-1,c))) * 180/Math.PI;
}

/* ===== signed joint angle ===== */
function signedJointAngle(p0,p1,p2, palmNormal){
  const u = v(p1,p0);
  const w = v(p1,p2);
  const ang = angle3D(u,w);

  const s = dot(cross(u,w), palmNormal);
  return s >= 0 ? ang : -ang;
}

/* ===== palm plane ===== */
function palmNormal(lm){
  const a = v(lm[0], lm[5]);   // wrist → index MCP
  const b = v(lm[0], lm[17]);  // wrist → pinky MCP
  return cross(a,b);
}

/* ===== analyze entry ===== */
function analyze(){
  log("analyze() start");

  // landmarks should be provided by MediaPipe result
  if (!window.lastLandmarks){
    log("No landmarks");
    return;
  }

  const lm = window.lastLandmarks;
  const pn = palmNormal(lm);

  function joint(i0,i1,i2){
    return signedJointAngle(lm[i0], lm[i1], lm[i2], pn);
  }

  // ring finger
  const ring = {
    MCP: joint(13,14,15),
    PIP: joint(14,15,16),
    DIP: joint(15,16,16) // DIPは伸展のみ参考値
  };

  // pinky
  const pinky = {
    MCP: joint(17,18,19),
    PIP: joint(18,19,20),
    DIP: joint(19,20,20)
  };

  log("Ring MCP/PIP/DIP: " + JSON.stringify(ring));
  log("Pinky MCP/PIP/DIP: " + JSON.stringify(pinky));
}
