const express = require("express");
const cors = require("cors");

const app = express();

// ✅ Middleware
app.use(express.json());
app.use(cors());

const PORT = 3000;

app.post("/bfhl", (req, res) => {
  console.log("BODY:", req.body);

  const input = (req.body && req.body.data) ? req.body.data : [];

  const validEdges = [];
  const invalidEntries = [];
  const duplicateEdges = [];
  const seen = new Set();

  const regex = /^[A-Z]->[A-Z]$/;

  // ✅ Step 1: Validate + Remove duplicates
  input.forEach(item => {
    if (typeof item !== "string") {
      invalidEntries.push(item);
      return;
    }

    const trimmed = item.trim();

    if (!regex.test(trimmed) || trimmed[0] === trimmed[3]) {
      invalidEntries.push(item);
    } else if (seen.has(trimmed)) {
      if (!duplicateEdges.includes(trimmed)) {
        duplicateEdges.push(trimmed);
      }
    } else {
      seen.add(trimmed);
      validEdges.push(trimmed);
    }
  });

  // ✅ Step 2: Build graph
  const graph = {};
  const childSet = new Set();

  validEdges.forEach(edge => {
    const [parent, child] = edge.split("->");

    if (!graph[parent]) graph[parent] = {};

    // handle multi-parent (first wins)
    if (!childSet.has(child)) {
      graph[parent][child] = {};
      childSet.add(child);
    }
  });

  // ✅ Step 3: Find roots
  let nodes = new Set();
  validEdges.forEach(e => {
    const [p, c] = e.split("->");
    nodes.add(p);
    nodes.add(c);
  });

  let roots = [...nodes].filter(n => !childSet.has(n));

  // If no root → cycle case → pick smallest
  if (roots.length === 0 && nodes.size > 0) {
    roots = [ [...nodes].sort()[0] ];
  }

  const hierarchies = [];
  let totalTrees = 0;
  let totalCycles = 0;
  let maxDepth = 0;
  let largestTreeRoot = "";

  // ✅ DFS for depth & cycle
  function dfs(node, visited, path) {
    if (path.has(node)) return "cycle";

    path.add(node);

    let max = 1;

    for (let child in (graph[node] || {})) {
      const result = dfs(child, visited, new Set(path));

      if (result === "cycle") return "cycle";

      max = Math.max(max, 1 + result);
    }

    return max;
  }

  // ✅ Build tree structure
  function buildTree(node, visited = new Set()) {
    if (visited.has(node)) return {};

    visited.add(node);

    const children = graph[node];
    if (!children) return {};

    const obj = {};

    for (let child in children) {
      obj[child] = buildTree(child, visited);
    }

    return obj;
  }

  // ✅ Process each root
  roots.forEach(root => {
    const result = dfs(root, new Set(), new Set());

    if (result === "cycle") {
      totalCycles++;

      hierarchies.push({
        root,
        tree: {},
        has_cycle: true
      });
    } else {
      totalTrees++;

      if (
        result > maxDepth ||
        (result === maxDepth && root < largestTreeRoot)
      ) {
        maxDepth = result;
        largestTreeRoot = root;
      }

      hierarchies.push({
        root,
        tree: { [root]: buildTree(root) },
        depth: result
      });
    }
  });

  // ✅ Response
  res.json({
    user_id: "aaditya_01012000", // 🔁 change this
    email_id: "your_email@srmist.edu.in", // 🔁 change this
    college_roll_number: "your_roll_number", // 🔁 change this
    hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot
    }
  });
});
});

app.get("/bfhl", (req, res) => {
  res.send("This endpoint only accepts POST requests.");
});

// ✅ Start server
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
// ✅ Start server
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});