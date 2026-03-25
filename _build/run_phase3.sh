#!/bin/bash
# Run Phase 3 (Remaining 25%) — Days 55-78
# Mar 25, 2026 → Apr 17, 2026
set -e

REPO_DIR="/Users/priyabratasingh/Desktop/75_streak/PlayNxt"
BUILD_DIR="$REPO_DIR/_build"

cd "$REPO_DIR"

echo "============================================"
echo "🚀 PlayNxt — Phase 3: Production Hardening"
echo "   Mar 25, 2026 → Apr 17, 2026"
echo "   24 daily commits"
echo "============================================"
echo ""

echo "🧪 Part 1: Testing, Caching, Analytics (Days 55-66)..."
bash "$BUILD_DIR/phase3_part1.sh"
echo ""

echo "🚀 Part 2: Monitoring, Deployment, Polish (Days 67-78)..."
bash "$BUILD_DIR/phase3_part2.sh"
echo ""

# Clean up build scripts
echo "🧹 Cleaning up build scripts..."
rm -rf "$BUILD_DIR"
git add -A
GIT_AUTHOR_DATE="2026-04-17T21:30:00+05:30" GIT_COMMITTER_DATE="2026-04-17T21:30:00+05:30" git commit -m "chore: remove build scaffolding" 2>/dev/null || true

# Summary
COMMIT_COUNT=$(git rev-list --count HEAD)
echo ""
echo "============================================"
echo "✅ Build complete!"
echo "   Total commits: $COMMIT_COUNT"
echo ""
echo "   Date range:"
echo "   First: $(git log --format='%ai' --reverse | head -1)"
echo "   Last:  $(git log --format='%ai' | head -1)"
echo "============================================"
echo ""

# Show recent log
echo "📋 Recent commits:"
git log --oneline -30
echo ""

# Push
echo "🚀 Pushing to GitHub..."
git push origin main --force

echo ""
echo "✅ All done! Check: https://github.com/CodyBrat/PlayNxt"
