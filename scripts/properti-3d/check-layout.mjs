// Run after baking the houses. Mirror the 16 cm clearance in viewer.js.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const base = new URL("../../public/tours/koleksi/", import.meta.url);
const radius = 0.16;
const perMeter = 20;

function checkFloor(label, { bounds, blocks }, rooms, door) {
  const [left, right, front, back] = bounds;
  function clear(x, z) {
    return x >= left + radius && x <= right - radius &&
      z >= front + radius && z <= back - radius &&
      !blocks.some(([x1, z1, x2, z2]) =>
        x > x1 - radius && x < x2 + radius && z > z1 - radius && z < z2 + radius);
  }

  // A facade shot is outside the walkable area. Start just outside the front door
  // instead. Upstairs the viewer changes levels via its floor selector.
  const start = door ? { x: (door.a + door.b) / 2, z: door.at - 0.45 } : rooms[0];
  assert(start, label + " tidak memiliki titik masuk");
  const stride = Math.ceil((right - left) * perMeter) + 2;
  const cell = ({ x, z }) =>
    Math.round((z - front) * perMeter) * stride + Math.round((x - left) * perMeter);
  const queue = [cell(start)];
  const visited = new Set();
  const reachable = new Set();
  while (queue.length) {
    const id = queue.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    const x = left + (id % stride) / perMeter;
    const z = front + Math.floor(id / stride) / perMeter;
    if (!clear(x, z)) continue;
    reachable.add(id);
    queue.push(id - 1, id + 1, id - stride, id + stride);
  }
  for (const room of rooms) {
    assert(clear(room.x, room.z), label + " terhalang di " + room.name);
    assert(reachable.has(cell(room)), label + " tidak terhubung ke " + room.name);
  }
}

for (const model of ["aksara"]) {
  const meta = JSON.parse(readFileSync(new URL("p" + model + ".json", base), "utf8"));
  const door = meta.portals.find(p => p.kind === "door" && p.axis === "z" &&
    Math.abs(p.at) < 0.2 && p.y0 === 0);
  assert(door, model + " tidak memiliki pintu depan");
  const points = meta.rooms.filter(r => r.id !== "fasad");
  for (const room of points) assert(meta.floors[room.floor], model + " lantai tidak valid");
  meta.floors.forEach((floor, i) => checkFloor(model + " lantai " + (i + 1),
    floor, points.filter(r => r.floor === i), i === 0 ? door : null));
  console.log(meta.name, points.length, "titik terhubung pada lantai masing-masing");
}
