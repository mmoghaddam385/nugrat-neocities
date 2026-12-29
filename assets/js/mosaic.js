function random_between(lower, upper) {
  delta = upper - lower
  return lower + Math.floor(Math.random() * delta);
}

function shuffled_index_array(n) {
  // return a shuffled array of numbers 0 - n (not including n)

  arr = Array.from({ length: n}, (_, i) => i)

  // Shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr
}

function generate_rectangles(canvas_width, canvas_height, min_side, padding) {
  // Calculate grid dimensions where 1 point on the grid represents the smallest possible rectangle
  grid_width = Math.floor((canvas_width - padding) / min_side)
  grid_height = Math.floor((canvas_height - padding) / min_side)
  
  // missing w/h is extra around the edges that we can't use due to our min side requirement.
  missing_width = canvas_width - (grid_width * min_side)
  missing_height = canvas_height - (grid_height * min_side)

  // height x width matrix of 0s
  grid = Array.from({ length: grid_height}, () => new Array(grid_width).fill(0))

  index = 1

  // Iterate over points in the grid randomly,
  // For each point, randomly consume neighbor grid points and expand the rectangle
  for (y of shuffled_index_array(grid_height)) {
    for (x of shuffled_index_array(grid_width)) {
      
      // Already a part of another rectangle, move on.
      if (grid[y][x] != 0) {
        continue
      }

      // First, figure out how far we can go in each dimension before we run into another rectangle.
      max_x = x
      for (i = x; i < grid_width; i++) {
        if (grid[y][i] != 0) break
        max_x = i
      }

      max_y = y
      for (i = y; i < grid_height; i++) {
        if (grid[i][x] != 0) break
        max_y = i
      }

      // Now generate a random point within the bounds and expand the rectangle into it.
      rand_x = random_between(x, max_x)
      rand_y = random_between(y, max_y)

      rect_id = index
      index++

      for (i = y; i <= rand_y; i++) {
        for (j = x; j <= rand_x; j++) {
          grid[i][j] = rect_id
        }
      }
    }
  }

  // Print for debugging
  // for (i = 0; i < grid_height; i++) {
  //   console.log(grid[i].join(" "))
  // }

  rects = []
  
  // Now collapse the grid into an array of actual rectangles.
  for (y = 0; y < grid_height; y++) {
    for (x = 0; x < grid_width; x++) {
      rect_id = grid[y][x]

      // Only add a new rectangle when we encounter the top left corner of a new rect
      is_top_left = (x == 0 || grid[y][x-1] != rect_id) && (y == 0 || grid[y-1][x] != rect_id)
      if (is_top_left) {
        rect_width = 0
        for (i = x; i < grid_width && grid[y][i] == rect_id; i++) { rect_width++ }

        rect_height = 0
        for (i = y; i < grid_height && grid[i][x] == rect_id; i++) { rect_height++ }

        x_px = (padding + missing_width / 2) + (x * min_side)
        y_px = (padding + missing_height / 2) + (y * min_side)
        w = (rect_width * min_side) - padding
        h = (rect_height * min_side) - padding

        rects.push([x_px, y_px, w, h])

        // console.log("Rect (" + rect_id + "): " + x + ", " + y + "; " + rect_width + ", " + rect_height + "-> " + x_px + ", " + y_px + "; " + w + ", " + h)
      }
    }
  }

  return rects
}

function draw_rect(ctx, rect) {
  [x, y, w, h] = rects[i]
  
  if (Math.random() < 0.5) {
    ctx.fillRect(x, y, w, h)
  } else {
    ctx.strokeRect(x, y, w, h)
  }
}

function draw_rounded_rect(ctx, rect, angle) {
  [x, y, w, h] = rects[i]
  
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, angle)

  if (Math.random() < 0.5) {
    ctx.fill()
  } else {
    ctx.stroke()
  }
}

(() => {
  const targetId = document.currentScript?.dataset.target;
  const canvas = document.getElementById(targetId);

  console.log("Drawing canvas:", targetId, canvas);
  
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = canvas.dataset.color || "#ff00000";
    ctx.strokeStyle = canvas.dataset.color || "#ff00000";
    
    // Get the actual rendered CSS size of the canvas
    const rect = canvas.getBoundingClientRect();
    
    // Account for high-DPI / Retina displays for sharp lines
    const dpr = window.devicePixelRatio || 1;
    
    // Set the internal drawing buffer to match
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    min_side = Math.floor(Math.min(canvas.height, canvas.width) / random_between(7, 20));
    rects = generate_rectangles(canvas.width, canvas.height, min_side, Math.floor(min_side / random_between(5, 12)))
    
    use_rounded_rects = Math.random() < 0.75 // 75% chance to draw rounded rects since the round angle might be very small anyways
    rounded_rect_angle = 5 + Math.random() * 100 // Let it go >90 so that 90+ (circles) is biased more often.

    for (i = 0; i < rects.length; i++) {
      if (use_rounded_rects) {
        draw_rounded_rect(ctx, rects[i], rounded_rect_angle)
      } else {
        draw_rect(ctx, rects[i])
      }
    }
  }
})();
