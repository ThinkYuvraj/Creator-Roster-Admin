import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// Load seed data
const seedPath = join(__dirname, 'seed.json');
let creators = [];
try {
  const seedData = JSON.parse(readFileSync(seedPath, 'utf8'));
  creators = Array.isArray(seedData)
    ? seedData.filter((creator) =>
        creator &&
        typeof creator.id === 'string' &&
        typeof creator.name === 'string' &&
        typeof creator.email === 'string' &&
        typeof creator.niche === 'string'
      )
    : [];
} catch (err) {
  console.error("Error reading seed data, starting with empty creators list:", err);
}

/**
 * Helper function to persist the creators array back to seed.json
 */
const persistCreators = () => {
  try {
    // The 'null, 2' arguments pretty-print the JSON to make it readable
    writeFileSync(seedPath, JSON.stringify(creators, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing to seed.json:", err);
  }
}

// Simple artificial delay middleware to show skeleton loaders (400ms)
app.use((req, res, next) => {
  setTimeout(next, 400);
});

// GET /creators - List with paging, sorting, filtering, and aggregate stats
// Also supports /api/creators to match the frontend.
app.get(['/creators', '/api/creators'], (req, res) => {
  const {
    page = 1,
    limit = 10,
    sortBy,
    order = 'desc',
    niche,
    minFollowers,
    maxFollowers,
    search
  } = req.query;

  let results = [...creators];

  // Apply filters
  if (niche && niche !== 'all') {
    results = results.filter(c => c.niche === niche);
  }
  if (minFollowers) {
    results = results.filter(c => c.followerCount >= Number(minFollowers));
  }
  if (maxFollowers) {
    results = results.filter(c => c.followerCount <= Number(maxFollowers));
  }
  if (search) {
    const query = search.toLowerCase();
    results = results.filter(c =>
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query)
    );
  }

  // Calculate dynamic stats based on filtered results
  const totalFollowers = results.reduce((acc, c) => acc + c.followerCount, 0);
  const avgEngagement = results.length
    ? Number((results.reduce((acc, c) => acc + c.engagementRate, 0) / results.length).toFixed(1))
    : 0.0;
  const activeCount = results.filter(c => c.status === 'active').length;

  const stats = {
    totalFollowers,
    avgEngagement,
    activeCount,
    totalCount: results.length
  };

  // Apply sorting
  if (sortBy) {
    results.sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      // Handle string comparisons (e.g. name, niche)
      if (typeof valA === 'string') {
        return order === 'desc'
          ? valB.localeCompare(valA)
          : valA.localeCompare(valB);
      }

      // Handle numeric comparisons (followers, engagement rate)
      return order === 'desc' ? valB - valA : valA - valB;
    });
  } else {
    // Default sort by newest created
    results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // Paginate results
  const total = results.length;
  const start = (Number(page) - 1) * Number(limit);
  const data = results.slice(start, start + Number(limit));

  res.json({
    data,
    total,
    page: Number(page),
    limit: Number(limit),
    stats
  });
});

// POST /creators - Create a creator
app.post(['/creators', '/api/creators'], (req, res) => {
  const { name, niche, followerCount, engagementRate, email, status } = req.body;

  // Validation
  if (!name || !niche || !email) {
    return res.status(400).json({ error: 'Name, niche, and email are required.' });
  }

  const creator = {
    id: String(Date.now()),
    name,
    niche,
    followerCount: Number(followerCount) || 0,
    engagementRate: Number(Number(engagementRate).toFixed(1)) || 0.0,
    email,
    status: status === 'inactive' ? 'inactive' : 'active',
    createdAt: new Date().toISOString()
  };
  creators.unshift(creator); // add to top
  persistCreators(); // <-- Save changes to file
  res.status(201).json(creator);
});

// PATCH /creators/:id - Edit a creator
app.patch(['/creators/:id', '/api/creators/:id'], (req, res) => {
  const { id } = req.params;
  const idx = creators.findIndex(c => c.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Creator not found.' });
  }

  const updatedBody = { ...req.body };

  // Format numbers if provided
  if (updatedBody.followerCount !== undefined) {
    updatedBody.followerCount = Number(updatedBody.followerCount);
  }
  if (updatedBody.engagementRate !== undefined) {
    updatedBody.engagementRate = Number(Number(updatedBody.engagementRate).toFixed(1));
  }
  creators[idx] = {
    ...creators[idx],
    ...updatedBody
  };

  persistCreators(); // <-- Save changes to file
  res.json(creators[idx]);
});

// DELETE /creators/:id - Delete a creator
app.delete(['/creators/:id', '/api/creators/:id'], (req, res) => {
  const { id } = req.params;
  const originalLength = creators.length;
  creators = creators.filter(c => c.id !== id);

  if (creators.length === originalLength) {
    return res.status(404).json({ error: 'Creator not found.' });
  }

  persistCreators(); // <-- Save changes to file
  res.status(204).send();
});

// Start server
const PORT = 4001;
app.listen(PORT, () => {
  console.log(`Mock API running at http://localhost:${PORT}`);
});
